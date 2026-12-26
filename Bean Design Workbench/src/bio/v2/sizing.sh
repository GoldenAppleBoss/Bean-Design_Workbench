#!/bin/sh
set -eu
# Pass the local path to the BEAN mechanism calculator as the first argument
echo "Intake 160 deg travel, X44, 75% efficiency"
python "$1" arm --motor X44 --ratio 40 45 60 --weight 5.095 --cg-distance 8.61 --inertia 539.5 --start -60 --end 100 --stator 45 --efficiency .75
echo "Launcher 33 deg travel with nominal loaded Seed and 72% efficiency"
python "$1" arm --motor X60 --ratio 90 120 150 --weight 23.735 --cg-distance 8.36 --inertia 2433 --start -28 --end 5 --stator 45 --efficiency .72
echo "Stowed tip and pitch-up tip respectively"
python "$1" tip --edge-distance 9.68 --cg-height 7.66
python "$1" tip --edge-distance 9.59 --cg-height 8.58
echo "Illustrative swerve ratio, no carpet test"
python "$1" slip --motor X60FOC --ratio 7.03 --weight 121.1 --grip 1.05
