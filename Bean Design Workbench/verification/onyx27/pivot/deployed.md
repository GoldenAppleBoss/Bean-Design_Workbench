# Deployed intake loads

[Reproduce the comparison](deployed.py) from the Workbench directory with `python verification/onyx27/pivot/deployed.py`. The older model is read from commit b074d61. Two positional paths can override the new and old CAD files, in that order.

This is a static sensitivity calculation. It asks what a known horizontal reaction would demand of the left connection at full extension (−2.445 rad). It does not predict impact force. The independent front and side cases each apply 100 lbf at the leading roller axis, projected to the left arm midplane. That force is a normalization for comparisons. Multiply by 0.25 for 25 lbf or 2 for 200 lbf while the geometry and restraints stay fixed.

| Single-corner load, held deployed | b074d61 | Revised |
| --- | ---: | ---: |
| Front, highest nominal plate normal stress | 5.94 ksi | 2.32 ksi |
| Side, highest nominal plate normal stress | 40.20 ksi | 30.41 ksi |
| Front, peak screw shear force, all holes bearing | 358 lbf | 45 lbf |
| Front, only the three #10 screws bearing | — | 200 lbf |
| Side, moment left for contact or other restraints | 183 lbf·in | ≈0 lbf·in |
| Front, fully blocked hex spindle torsion | 86.6 ksi | 86.6 ksi |

The initial rib design with deep pockets increased side bending stress to 44.4 ksi. Reducing the depth of the first three pockets to 0.15 in and shortening their internal spans leaves more material between the spindle and the first bolt. The revised side peak occurs near z = 13.25 in. The corresponding torque about the section axis is about 332 lbf·in. That torque is excluded from the reported bending stress.

- **Plate.** Apply the entire load to one side with the pivot restrained. Resolve the force in part coordinates. Cut 61 sections on 0.05 in centers between the hub and first clamped pad. Integrate the actual remaining material, including the floors of the pockets, for centroid and both bending directions. Assume plane sections. Report axial plus bending stress and the separate torque about the beam axis. Omitted effects include torsional shear, notch stresses, local buckling and joint compliance.
- **Cheek screws.** In a separate model, pass the entire axle load through a rigid cheek to the fastener group. Assume fully seated holes, shear and axial stiffness proportional to root area, no friction and no prying. Root diameter estimates are 0.196 in for 1/4-28 and 0.149 in for 10-32. Divide shear by projected material overlap for nominal bearing pressure. The overlap is a geometric envelope. It does not establish thread pullout strength. A line of bolts alone leaves a component of the side moment unresolved, requiring contact or another load path. The #10-only case illustrates early shear transfer if the larger holes have more play. Unequal grip lengths, hole tolerances, preload and laminate compliance can change which screw carries the most load.
- **Drive.** If the spindle alone restrains the front hit, the 8.19 in vertical offset demands 819 lbf·in. A round shaft inscribed in the 3/8 in hex with its 0.190 in screw bore gives 86.6 ksi nominal torsional stress at this load. This demand is unchanged by revising the plates. The gear train, shaft, floor reaction, backdrive and cross-tube load sharing can alter the response. A stow stop offers no credit in this deployed position.

These separate models do not add together. They exclude gravity and inertia. Before claiming a rating, measure actual contact, force over time, deployment compliance and reaction sharing. Check shaft and gear condition, tip deflection, fastener slip, thread engagement and permanent set on a restrained mechanism.
