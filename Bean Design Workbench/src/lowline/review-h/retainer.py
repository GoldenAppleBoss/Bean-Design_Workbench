"""Independent drill, material takeoff, and six fastening stack measurements."""
from math import dist, pi, prod
import re
from physical import U, axis_box, center, challenge, nearest, props, size, vertical

STACKS = {f'H-{i}{hand}-': (x*U, sign*7.575*U, f'H-cross{i}', rail)
          for i, x in enumerate([-1.20, 3.525, 8.25])
          for hand, sign, rail in [('L', 1, 'Q64'), ('R', -1, 'Q1')]}
HARDWARE = ('riser', 'screw', 'head', 'washer', 'nut', 'sleeve')
ROOF = 'H-roof'
NAMES = {ROOF, 'Q1', 'Q64', 'H-cross0', 'H-cross1', 'H-cross2'} | {
    k+name for k in STACKS for name in HARDWARE}


def inspect(shapes, parts, report, check):
    boxes = {k: axis_box(shapes[k]) for k in NAMES}
    holes = {k: vertical(shapes[k]) for k in NAMES}
    lid = boxes[ROOF]
    dims = size(lid)
    openings = holes[ROOF]
    volume = props(shapes[ROOF]).Mass()
    gross = prod(dims)
    expected = gross - dims[2] * pi * sum((d/2)**2 for x, y, d in openings)
    check(dist(dims, [11.5*U, 15.75*U, U/8]) < .001, 'Keeper stock size')
    check(len(openings) == 6 and abs(expected-volume) < .01, 'Drilled panel volume')
    check(abs(parts[ROOF]['kg']-volume*1200e-9) < .00001, 'Polycarbonate mass')
    stale = [k for k, p in parts.items() if k == 'B-tie' or
             (re.fullmatch(r'J\d+', k) and 5 <= int(k[1:]) <= 101) or
             'woven' in str(p.get('material', '')).lower()]
    check(not stale, 'Old hopper parts '+str(stale))
    panel = report['keeper'] = {
        'bounds': lid, 'size': dims, 'volume_mm3': volume, 'predicted_volume_mm3': expected,
        'estimated_kg_at_1200_kg_m3': volume*1200e-9, 'through_holes_xy_diameter': openings,
        'stations': {}, 'replaced_items_still_present': stale}
    for k, (x, y, tube, base) in STACKS.items():
        pos = (x, y)
        shank = boxes[k+'screw']
        diameter = .19*U
        check(dist(size(shank), [diameter, diameter, 2.50*U]) < .002, k+'grip')
        check(dist(center(shank)[:2], pos) < .001, k+'shank position')
        intended = {base: 13/64, k+'riser': 13/64, k+'sleeve': 13/64, k+'washer': 13/64,
                    k+'nut': .19, tube: 21/64, ROOF: 7/32 if k[2] == '1' else .25}
        errors = {i: nearest(holes[i], pos, d*U)[0] for i, d in intended.items()}
        check(max(errors.values()) < .002, k+'registration')
        stack = [k+'head', base, k+'riser', ROOF, tube, k+'washer', k+'nut']
        gaps = [boxes[top][2]-boxes[bottom][5] for bottom, top in zip(stack, stack[1:])]
        sleeve = boxes[k+'sleeve']
        gaps.extend(sleeve[i]-boxes[tube][i] for i in [2, 5])
        check(max(map(abs, gaps)) < .002, k+'stack height')
        allowance = (21/64*U-size(sleeve)[0])*.5
        check(allowance > .1, k+'sleeve outside diameter')
        check(abs(shank[2]-boxes[k+'head'][5]) < .001, k+'head seating')
        spare = shank[5]-boxes[k+'nut'][5]
        check(spare > 0, k+'shank engagement')
        check(abs(size(boxes[k+'riser'])[2]-1.25*U) < .001, k+'standoff')
        outer, width, height = size(boxes[tube])
        wall = U/16
        # Rib rectangular tube, two bored stations through top and bottom walls.
        nominal = (outer*height - (outer-2*wall)*(height-2*wall))*width - 4*wall*pi*(21*U/128)**2
        check(abs(nominal-props(shapes[tube]).Mass()) < .05, k+'rib section and bores')
        panel['stations'][k[:-1]] = dict(xy=pos, max_offset=max(errors.values()),
              max_stack_gap=max(map(abs, gaps)), sleeve_radial_gap=allowance,
              thread_past_locknut=spare, rib_kg_at_2700=nominal*2700e-9)
    # Predict a 3.00 mm longitudinal edit will prevent all six fasteners
    # from reaching their bores. A 19.05 mm drop should pinch the stored balls.
    shifted = challenge(shapes[ROOF], [3, 0, 0])
    moved = vertical(shifted)
    blocked = sum(min(dist((x, y), (a, b))-(d-.19*U)/2 for a, b, d in moved) > 0
                  for x, y, _, _ in STACKS.values())
    check(blocked == 6, 'Roof misregistration sensitivity')
    control = axis_box(challenge(shapes[ROOF], [0, 0, 0]))
    lowered = axis_box(challenge(shapes[ROOF], [0, 0, -19.05]))
    check(dist(lid, control) < .001, 'Keeper STEP control')
    check(abs(control[2]-lowered[2]-19.05) < .001, 'Keeper lowered STEP')
    panel.update(blocked_after_3mm_shift=blocked, control_bounds=control, lowered_bounds=lowered)
