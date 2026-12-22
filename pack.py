from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from subprocess import run
run(['python3','generate.py'], check=True)
run(['node','offline.mjs'], check=True)
dst=Path('media/kit-StudentPulse-Launch.zip')
with ZipFile(dst,'w',compression=ZIP_DEFLATED,compresslevel=9) as out:
 for f in sorted(Path('media').glob('kit-*')):
  if f!=dst:
   out.write(f,'StudentPulse-Launch/'+f.name.removeprefix('kit-'))
 out.write('NOTICE.md','StudentPulse-Launch/NOTICE.md')
print(dst,dst.stat().st_size)
