exec(open("intake.py").read().split("for (i,j),f")[0])
rows = json.load(open("base.json"))
axis = json.load(open("axes0.json"))
X, Z = -12.36, 10.94
axis["Tray"] = [X, 0, Z]


def tube(x, z, y, r, b, l):
    return rod(x, z, y, r, l).cut(rod(x, z, y, b, l + 0.1))


def belt(x, z, a, b, y, r, w):
    d = math.hypot(a - x, b - z)

    def envelope(radius):
        return block(d / 2, 0, 0, d, 2 * radius, w).fuse(
            rod(0, 0, 0, radius, w), rod(d, 0, 0, radius, w)
        )

    return (
        envelope(r + 0.028)
        .cut(envelope(r - 0.028))
        .clean()
        .rotate((0, 0, 0), (0, 0, 1), math.degrees(math.atan2(b - z, a - x)))
        .translate((x * U, z * U, -y * U))
    )


A = np.array([-12.446770090912576, 8.45474215203])
B = np.array([X, Z])
d = np.linalg.norm(B - A)
e = (B - A) / d
L = 20 / 24
mid = A + e * L
end = (B + mid) / 2 + np.array([e[1], -e[0]]) * math.sqrt(
    L**2 - np.linalg.norm(B - mid) ** 2 / 4
)


def gear(x, z, a, bore):
    poly = []
    for j in range(20):
        for t, r in [
            (-0.50, 0.365),
            (-0.295, 0.365),
            (-0.215, L / 2),
            (-0.071, 0.451),
            (0.071, 0.451),
            (0.215, L / 2),
            (0.295, 0.365),
        ]:
            k = math.pi * (j + t) / 10 + a
            poly.append((U * (x + r * math.cos(k)), U * (z + r * math.sin(k))))
    return (
        cq.Workplane("XY", origin=(0, 0, -10.36 * U))
        .polyline(poly)
        .close()
        .extrude(0.16 * U)
        .val()
        .cut(rod(x, z, 10.28, bore, 0.22))
    )


prev = A
phase = math.pi / 20
for k, (x, z) in enumerate([mid, end, B]):
    phase = 2 * math.atan2(z - prev[1], x - prev[0]) - phase + math.pi / 20
    prev = (x, z)
    key = ["GearA", "GearB", "Tray"][k]
    if k < 2:
        axis[key] = [x, 0, z]
        put("PIN" + str(k), "Idler journal", rod(x, z, 10.35, 0.092, 0.39), st, "Frame")
    put(
        "GEAR" + str(k),
        "Deployment 20T 24DP",
        gear(x, z, phase + (2.43 if k == 2 else 0), 0.094 if k < 2 else 0.186),
        st,
        key,
    )
for sign, tag in [(1, "L"), (-1, "R")]:
    # Gear plate is welded to the saddle extension. Sleeved transverse pivot.
    y = 10.455 * sign
    plate = block(-12.35, 9.19, y, 1.12, 5.32, 0.18).fuse(
        block(-12.41, 6.5, y, 0.5, 0.3, 0.18)
    )
    plate = plate.cut(rod(X, Z, y, 0.25, 0.3))
    if sign == 1:
        for x, z in [mid, end]:
            plate = plate.cut(rod(x, z, y, 0.093, 0.3))
        for x, z in [A, [-12.13427, 7.68222]]:
            plate = plate.cut(rod(x, z, y, 0.19, 0.3))
    put("MOUNT" + tag, "Inboard gear and hinge support", plate.clean(), al, "Frame")
    put(
        "FOOT" + tag,
        "Saddle welded tie",
        block(-12.41, 6.43, sign * 10.78, 0.5, 0.18, 0.47),
        al,
        "Frame",
    )
    # Outside straps meet the cheek at its unused quarter inch hole.
    u, w = -14.9, 8.0989
    arm = (
        block(0, 0, 0, math.hypot(X - u, Z - w) + 0.72, 0.78, 0.19)
        .rotate((0, 0, 0), (0, 0, 1), math.degrees(math.atan2(Z - w, X - u)))
        .translate(((X + u) * U / 2, (Z + w) * U / 2, -sign * 13.2062 * U))
    )
    arm = arm.cut(rod(X, Z, sign * 13.2062, 0.186, 0.25)).cut(
        rod(u, w, sign * 13.2062, 0.125, 0.25)
    )
    put("LINK" + tag, "Pivot extension strap", arm, al, "Tray")
    put(
        "DOWEL" + tag,
        "Flush welded locating pin",
        rod(u, w, sign * 13.088, 0.125, 0.426),
        st,
        "Tray",
    )
    put(
        "BUSH" + tag,
        "Pivot bronze sleeve",
        tube(X, Z, y, 0.25, 0.188, 0.18),
        "Bronze",
        "Frame",
    )
    put("PIN" + tag, "Pivot spindle", rod(X, Z, sign * 11.735, 0.186, 3.14), st, "Tray")
    put(
        "LUG" + tag,
        "Welded spindle boss",
        tube(X, Z, sign * 12.94, 0.357, 0.186, 0.3424),
        al,
        "Tray",
    )
    put(
        "COLLAR" + tag,
        "Pivot retention",
        tube(X, Z, sign * 10.61, 0.27, 0.186, 0.13),
        st,
        "Tray",
    )
    if sign < 0:
        put(
            "CAP" + tag,
            "Pivot inner retention",
            tube(X, Z, -10.29, 0.27, 0.186, 0.15),
            st,
            "Tray",
        )
# Join the original Return journals at the belt rollers. The two old shaft
# ends meet the extension at +/-3.10. Retain the inboard bearing supports.
X, Z = -11.500787401574804, 9.07
axis["Bridge2"] = [X, 0, Z]
put(
    "SHAFT",
    "Return shaft coaxial extension - welded at both journals",
    tube(X, Z, 0, 0.1875, 0.12, 6.2),
    st,
    "Bridge2",
)
for i, y in enumerate([-5.66, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 5.66]):
    outer = abs(y) > 3
    length = 1.18 if outer else 0.96
    wheel = tube(X, Z, y, 0.69, 0.255, length)
    for j in range(10):
        wheel = wheel.cut(
            rod(
                X + 0.468 * math.cos(j * math.pi / 5),
                Z + 0.468 * math.sin(j * math.pi / 5),
                y,
                0.105,
                length + 0.1,
            )
        )
    put(
        "ROOT-" + str(i), "Compliant transfer wheel", wheel, "Green urethane", "Bridge2"
    )
    put(
        "INSERT" + str(i),
        "Bonded wheel insert",
        tube(X, Z, y, 0.254, 0.138 if outer else 0.188, length),
        al,
        "Bridge2",
    )
for row in rows:
    if row[0] in ["SKIN", "UPPER", "MID", "KICK"]:
        row[2] = "Polycarbonate"
    if row[0] in ["SKIN", "UPPER"]:
        row[1] = "Continuous drum " + row[1]
Path("new.json").write_text(json.dumps(rows))
Path("axes.json").write_text(json.dumps(axis))
