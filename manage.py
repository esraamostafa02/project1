"""Entry point for platform build tools that look for manage.py at the root."""
import os
import runpy
import sys
from pathlib import Path

backend = Path(__file__).resolve().parent / "backend"
sys.path.insert(0, str(backend))
os.chdir(backend)
runpy.run_path(str(backend / "manage.py"), run_name="__main__")
