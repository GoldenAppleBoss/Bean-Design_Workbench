from PIL import Image
from pathlib import Path
def save_views():
 for pose,name in [('down','biobean'),('stow','biobean-stowed'),('barn','biobean-barn'),('launch','biobean-launch'),('cover','thumb')]:
  # Supersample VTK output for the project card and stills.
  im=Image.open(pose+'.png')
  out=im.resize((355,264) if pose=='cover' else (860,674),Image.Resampling.LANCZOS)
  out.save(name+'.png',optimize=True)
  print(name,out.getbbox(),out.mode)
if __name__=='__main__':save_views()
