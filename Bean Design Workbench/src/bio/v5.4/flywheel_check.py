"""Wheel-only energy screen, symmetric coasting pair. Inputs are design assumptions."""
from state import items, mass, cq, np, pi
from OCP.GProp import GProp_GProps
from OCP.BRepGProp import BRepGProp
w=[i for i in items if i[1]=='Launch flex wheel']
assert len(w)==6 and len({i[3] for i in w})==1
assert all(abs(i[8][1,2])>.99999 for i in w)
solid=cq.Shape.importBrep('brep/%s.brep'%w[0][3])
p=GProp_GProps()
BRepGProp.VolumeProperties_s(solid.wrapped,p)
J=sum(map(mass,w))*p.MatrixOfInertia().Value(3,3)/p.Mass()*1e-6
rpm=2300
E=.5*J*(rpm*pi/30)**2
print('Uniform effective density, wheel set %.4f kg, inertia %.6f kg m², %.2f J at %d rpm'%(sum(map(mass,w)),J,E,rpm))
print('Assume 8.027 m/s exit, 60% energy transfer, no motor input, shaft inertia, or recovery.')
for m in (.12,.17,.25):
 cost=.5*m*8.027**2/.6
 for n in (6,18):
  print('%d wheels, %.2f kg Seed, %.2f J draw, %.2f%% speed loss'%(n,m,cost,100*(1-(1-cost/(E*n/6))**.5)))
print('Measure actual wheel slip, contact, inertia and spin recovery before selecting shot cadence.')
