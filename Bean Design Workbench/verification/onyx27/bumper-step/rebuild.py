"""Rebuild the mast and locks from the pinned Onyx CAD using a new output directory."""
import argparse
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
V = HERE.parent
ORIGINAL = ('S0615 S0850 S0686 S0921 S0757 S0992 S0826 S1061 '
            'S1137 S1200 S0977 S1048 S0742 S0813').split()


def run(script, *args, cwd):
    cmd=[sys.executable, str(script), *map(str,args)]
    print(subprocess.list2cmdline(cmd), flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('scratch', type=Path, help='A new or empty scratch directory outside the checkout')
    cli.add_argument('--repo', type=Path, default=V.parent.parent, help='Workbench root')
    cli.add_argument('--preview', action='store_true', help='Pack CAD and CSVs without rebuilding the full STEP')
    cli.add_argument('--check', action='store_true', help='Run nominal mesh checks after packing (requires python-fcl)')
    args=cli.parse_args()
    repo=args.repo.resolve()
    dest=args.scratch.resolve()
    if not (repo/'dist/step/reconstruct27.mjs').is_file():
        cli.error(f'Missing Workbench STEP reconstruction files in {repo}')
    if dest.exists() and (not dest.is_dir() or any(dest.iterdir())):
        cli.error(f'Refusing to overwrite existing content in {dest}')
    if not __debug__:
        cli.error('Please run without Python optimization to enable the verification assertions')
    seats=dest/'bumper-hold'
    mast=dest/'bumper-mast'
    out=dest/'out'
    seats.mkdir(parents=True)
    mast.mkdir()
    run(HERE/'fetch.py',repo,'cache',*ORIGINAL,cwd=seats)
    for script in ('rails.py','arm.py','build.py'):
        run(V/'bumper-hold'/script,cwd=seats)
    run(V/'bumper-mast'/'boxes.py',seats,mast,cwd=dest)
    flags = ['--preview'] if args.preview else []
    run(HERE/'impact.py',repo,out,mast/'manifest.json',seats/'manifest.json',*flags,cwd=dest)
    if not args.preview:
        run(HERE/'evidence.py',out,cwd=dest)
    run(V/'bumper'/'viewer.py',repo,out,cwd=dest)
    if args.check:
        run(V/'clearance.py',out/'onyx-r9.bin',cwd=dest)
        run(HERE/'rail_sample.py',out,cwd=dest)
        run(HERE/'engage.py',out,cwd=dest)
    print('Output directory',out)


if __name__ == '__main__':
    main()
