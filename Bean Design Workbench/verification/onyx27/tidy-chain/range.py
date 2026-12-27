"""Calculate the smooth-pitch allowance at the slot limit. Inch units."""
from math import asin,atan2,sin,cos,radians,pi,hypot,sqrt,degrees
R=.125/sin(pi/16)
for name,c,u in [('low',15.25,4.20),('high',13.25,3.70)]:
    # An idler on the reverse bend sees the outside of the side plates.
    r=R+.625+.115
    for d in (.125,.250,.420):
        h=r-d
        a=[asin(r/hypot(x,h))-atan2(h,x) for x in (u,c-u)]
        gain=sum(sqrt(x*x+h*h-r*r) for x in (u,c-u)) + r*sum(a)-c
        F=2*140*4.44822*sin(sum(a)/2)
        print(name,d,round(gain,5),round(100*gain/(2*c+4),4), 'angle',round(degrees(sum(a)),2), 'R N', round(F,2))
        assert gain>0 and sum(a)<.18 and F<110
print('pitch load ratio',43.004/(48/18)/(2*R*.0254))
