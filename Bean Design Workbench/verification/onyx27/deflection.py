"""Backwards-compatible CLI for the current reinforced carriage analysis.

Run after loads.cjs. The previous two-hole plate solver is in revision
64fba74. The current analysis writes impact.json to the supplied directory.
"""
from pathlib import Path
import runpy

if __name__ == '__main__':
    runpy.run_path(str(Path(__file__).parent/'impact-load'/'impact_load.py'), run_name='__main__')
