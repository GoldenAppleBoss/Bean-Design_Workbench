from pathlib import Path
for path in ['model','lower','flow','climb']:
 if Path(path+'.py').exists():exec(compile(Path(path+'.py').read_text(),path+'.py','exec'))
finish()
