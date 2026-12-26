# Barn hold without motor torque

The left and right four-bars each carry a steel ratchet sector keyed to the existing half-inch synchronizer. A spring-loaded dog in a guide block rides the ramp as each carrier extends. The dog bears against a near-radial shoulder if the load reverses. The sector also carries a 9 mm stop pin running through two slotted 9 mm cheeks. This bounds forward overtravel even if the normal reaction changes direction. Both cheeks bolt through the common tower. Gravity can still drive retraction after the links pass horizontal. The slot alone cannot prevent it.

Each moving carriage carries a second ratchet on the front upper traction shaft. The two equal 24T relay stages and the common 36T triangular drive couple the two upper tread shafts at 1:1. The front ratchet runs at |Y| = 263.0875 mm. Negative rotation about Y moves the upper tread toward negative X, uphill. The reverse flank reacts through the dog, guide dowels and extended front bearing plate into the truck. This path depends on belt integrity, tooth engagement and tread grip. A failure of either relay or the common belt can leave the rear roller unrestrained. See the [drive and guard checks](barn-drive.md).

## Operating conditions

- The mechanism is one-way throughout the climb. Extend with the pickup stowed and clearance confirmed. There is no under-load release or powered reverse through a seated dog.
- Slow the final approach. Keep the drive supporting the load while each dog settles onto its shoulder. A free-running tread stopped midway through a tooth may roll back by one pitch, 6.25 mm at the 150 mm pitch circumference, plus drivetrain compliance. The lift pitch is 16.76°. Midstroke power loss can produce appreciable settling before the next shoulder catches.
- At full extension all six working lift ramps have passed. The two stops permit about 0.76° forward clearance. Fully seated dogs first intercept reversal within 0.57° in the geometric check. The springs engage the dogs. Holding force passes through the tooth flanks and guide blocks. The motor current model assumes zero commanded torque only after the mechanical handoff.
- Recovery requires independent support with every crawler unloaded, power isolated and stored motion restrained. The side access holes align with the plunger after 5.1 mm lift travel or 3.5 mm tread travel. A removable 3.2 mm service pin holds each dog off its wheel for unloaded reset. No service pins are fitted in the driving model. Remove pins and verify spring return before recommissioning.

## Construction assumptions

Machine the positive-drive components from hardened alloy steel with verified heat treatment. The broad steel dog runs in a U-shaped guide captured between side cheeks. The spring is a nominal 1 mm wire, 6 mm mean diameter, six active turns, 19 mm free length and 18 mm installed height. The CAD shows the active helix. Ground ends, exact spring specification and wear treatment need supplier confirmation. The nominal fit model omits thread forms, pin staking, root fillets and fits for heat treatment. Retain the guide dowels by staking or an engineered interference fit and positively retain the moving stop pin in the sector. The CAD's nominal clearance diameters alone do not retain a slip-fit pin.

## Checks and limitations

After generating the assembly and metrics, run `python lock_check.py` for the sampled profile sweep and stress estimates. Run `python loads.py` and the adverse case described in its header for the current and traction estimates. The forward sweep uses the same profiles and stroke as the CAD. The working ramps have a small running clearance. The displayed spring return is idealized, with a discrete drop at each shoulder. The reverse test intentionally moves a seated dog into interference to establish engagement.

The strength screen uses the current stowed mass plus 6 kg, 65% on the heavily loaded side and 1.5 times static forces. Listed material limits are screening targets. The nominal tooth bending check assumes effective roots 5.5 mm wide for lift and 3.6 mm for traction. Direct shear estimates for grouped pins and screws assume sharing. Their calculated ratios exclude local stress concentration, shaft windup, prying, combined bending, shock, cyclic wear, belt skip and loss of one side.

A locked tread can still slide on the ramp. The static friction threshold on the 36.87° slope is 0.75. The dynamic requirement is higher. Before field use, validate under an independent restraint with progressively applied loads. Verify dog seating, lateral load sharing, restoring time, ramp grip, asymmetric rollback, belt tracking, disabled hold and unloaded recovery. No physical test or safety certification is represented.
