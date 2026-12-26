# Supplier SDS MK5n A/B. Vendor file axes: Y up, X inboard negative, Z +/-.
# The exposed gearbox underside is the common face for both Kraken shafts.
# Installed mass specified by SDS is ~5.9 lb. The split is estimated.
# SDS assembly guide v20260103, Step 26: remove the shaft-side port screw.
# Keep the unmodified Kraken X60 variant for mechanisms outside the drive.
a=2
def prepare_sds_drive():
 base=Path('cache/0940H.brep')
 path=Path('cache/0940P.brep')
 if not path.exists() or path.stat().st_mtime < base.stat().st_mtime:
  from driveport import portfree
  part=portfree(loadpart('0940H'))
  tmp=path.with_suffix('.brep.tmp')
  part.exportBrep(str(tmp))
  tmp.replace(path)
  path.with_suffix('.pkl').unlink(missing_ok=True)
prepare_sds_drive()
for u,v in [(1,1),(1,-1),(-1,-1),(-1,1)]:
 code='MK5n'+('A' if u==v else 'B')
 ident=('Front' if u>0 else 'Rear')+(' L' if v>0 else ' R')
 origin=(u*355.6,v*355.6,0)
 orient=(90,0,0 if u>0 else 180)
 spin=J(ident+' wheel',(u*288.925,v*288.925,50.8),'y','wheel',1)
 for tag,name,tint,mass,rot in [('', 'gearbox, plates and mounts',gray,1.102,None),('F','steering fork',steel,.389,None),('W','wheel and tread',black,.278,spin)]:
  ref=code+tag
  reg(purch(ident+' • '+code+' '+name,ref,origin,tint,r=orient,kg=mass,spin=rot),ref,'Supplier Parasolid','SDS supplier external geometry, converted and repaired')
 # Clock the three SDS 10-32 threads to existing holes on each Kraken face.
 # The absent -90 degree port on each bolt circle must face clear of the studs.
 drive_clock=(-130 if u==v else -50)+(180 if u<0 else 0)
 steer_clock=(-67 if u==v else -113)+(180 if u<0 else 0)
 drive=purch(ident+' • Kraken X60 drive','0940P',(u*195.1482,v*300.1518,116.68125-31.241),dark,r=(0,0,drive_clock),kg=.54431)
 reg(drive,'0940H','Repaired STEP','SDS MK5n assembly guide step 26. Remove the shaft-side cooling port screw and tape over the port. Tape omitted in CAD.')
 purch(ident+' • Kraken X44 steer','0941',(u*211.074098034786,v*250.599999942,116.68125),dark,r=(0,0,steer_clock))
