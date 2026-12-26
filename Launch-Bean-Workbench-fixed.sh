#!/bin/sh
# Run with sh Launch-Bean-Workbench-fixed.sh, or chmod +x and run directly.
set -eu
# Only the package manager runs with elevated privileges.
online=yes
for arg do
    case "$arg" in
        --offline|--check|-h|--help) online=no ;;
        *) echo "Usage: $0 [--offline] [--no-browser] [--check]" >&2; exit 2 ;;
    esac
done

has() { command -v "$1" >/dev/null 2>&1; }
python_ready() {
    has python3 && python3 -I -c 'import sys, http.server; sys.exit(sys.version_info < (3, 8))' >/dev/null 2>&1
}
as_root() {
    if [ "$(id -u)" = 0 ]; then "$@"
    elif has sudo; then sudo "$@"
    elif has doas; then doas "$@"
    else echo "No sudo or doas available. Ask an administrator to install the missing packages." >&2; return 1
    fi
}
install_missing() {
    # Function arguments are local to this function. Keep launcher flags intact.
    set --
    python_pkg=python3
    if has apt-get; then manager=apt
    elif has dnf; then manager=dnf
    elif has yum; then manager=yum
    elif has pacman; then manager=pacman; python_pkg=python
    elif has zypper; then manager=zypper
    elif has apk; then manager=apk
    else echo "Unsupported package manager. Install Python 3.8+ and Git manually." >&2; return 1
    fi
    if ! python_ready; then set -- "$@" "$python_pkg"; fi
    if ! has git; then set -- "$@" git; fi
    echo "Installing missing Workbench dependencies via $manager: $*"
    case "$manager" in
        apt) as_root apt-get update && as_root apt-get install -y --no-install-recommends "$@" ;;
        dnf|yum) as_root "$manager" install -y "$@" ;;
        pacman) as_root pacman -S --needed --noconfirm "$@" ;;
        zypper) as_root zypper --non-interactive install "$@" ;;
        apk) as_root apk add --no-cache "$@" ;;
    esac
}

if [ "$online" = yes ] && { ! python_ready || ! has git; }; then
    install_missing || echo "Automatic installation failed. Checking for a usable local copy." >&2
    hash -r
fi
if ! python_ready; then
    echo "Python 3.8+ is required. Run the launcher online or install python3 manually." >&2
    exit 1
fi
exec python3 -I - "$0" "$@" <<'BEAN_LAUNCHER'
import argparse
import gzip
import http.client
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

REPO = "https://github.com/GoldenAppleBoss/Bean-Design_Workbench"
NAME = "Bean-Design_Workbench"
HOME = Path.home()
LOCAL = Path(os.environ.get("XDG_DATA_HOME") or HOME / ".local/share")
APP = "Bean Design Workbench"
HOST = "127.0.0.1"
PORT = 8183

def say(message):
    print(message, flush=True)


def git(exe, folder, *args, timeout=35, show=False):
    if not exe:
        raise RuntimeError("Git is unavailable.")
    cmd = [exe, "-C", str(folder), *args]
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GCM_INTERACTIVE="Never")
    try:
        result = subprocess.run(cmd, env=env, timeout=timeout, stdin=subprocess.DEVNULL,
            stdout=None if show else subprocess.PIPE, stderr=subprocess.PIPE,
            encoding="utf-8", errors="replace")
    except subprocess.TimeoutExpired:
        raise RuntimeError("Git timed out during " + args[0] + ". Check the network connection.") from None
    if result.returncode:
        raise RuntimeError((result.stderr or "Git failed during " + args[0]).strip()[-1000:])
    return (result.stdout or "").strip()

def is_bean(remote):
    address = remote.strip().rstrip("/").lower()
    if address.endswith(".git"):
        address = address[:-4]
    return address in (REPO.lower(), "git@github.com:goldenappleboss/bean-design_workbench",
                       "ssh://git@github.com/goldenappleboss/bean-design_workbench")

def build_at(folder):
    for path in (folder / APP / "dist", folder / "dist"):
        if (path / "index.html").is_file():
            return path
    return None

def clone(exe, target):
    say("First launch. Downloading the repository. The CAD files can take several minutes.")
    target.parent.mkdir(parents=True, exist_ok=True)
    # A partial download never replaces a working checkout.
    with tempfile.TemporaryDirectory(dir=target.parent, prefix="Bean-download-") as temp:
        git(exe, temp, "clone", "--branch", "main", "--depth", "1", "--single-branch",
            "--config", "core.autocrlf=false", REPO + ".git", "checkout", timeout=1800, show=True)
        candidate = Path(temp) / "checkout"
        if not build_at(candidate):
            raise RuntimeError("The downloaded repository has no built Workbench index.")
        candidate.rename(target)

def prepare(exe, here, offline):
    # Preserve ZIP folders and unrelated checkouts. Prefer an existing managed copy.
    normal = HOME / NAME
    separate = LOCAL / "BEAN" / "Workbench" / NAME
    for folder in dict.fromkeys((here, normal, separate)):
        if offline and build_at(folder):
            return build_at(folder)
        if folder == here and build_at(folder) and not (folder / ".git").exists():
            return build_at(folder)
        if not (folder / ".git").exists():
            continue
        if not exe:
            if build_at(folder):
                say("Git unavailable. Opening the last managed copy.")
                return build_at(folder)
            continue
        try:
            remote = git(exe, folder, "remote", "get-url", "origin")
        except RuntimeError as error:
            say("Unable to check this Git folder. " + str(error))
            continue
        if not is_bean(remote):
            say("Leaving an unrelated checkout untouched.")
            continue
        if not build_at(folder):
            say("Existing checkout has no build. Leaving it untouched.")
            continue
        try:
            branch = git(exe, folder, "rev-parse", "--abbrev-ref", "HEAD")
            dirty = git(exe, folder, "status", "--porcelain", "--untracked-files=no")
            if branch != "main" or dirty:
                say("Local edits or a different branch detected. Keeping your files unchanged.")
            else:
                say("Checking GitHub for updates...")
                git(exe, folder, "-c", "merge.autoStash=false", "pull", "--ff-only",
                    "--no-rebase", "origin", "main", timeout=90)
        except (OSError, RuntimeError) as error:
            say("Update failed. Using the local build. " + str(error))
        path = build_at(folder)
        if path:
            return path
    if offline:
        raise RuntimeError("No local build found. Run once online or put the launcher beside the Workbench folder.")
    if not exe:
        raise RuntimeError("Install Git with your Linux package manager and retry.")
    target = normal if not normal.exists() else separate
    if target.exists():
        raise RuntimeError("Could not use either checkout. No files were overwritten. Check " + str(target))
    clone(exe, target)
    return build_at(target)

def verify_build(root):
    index = (root / "index.html").read_bytes()
    text = index.decode("utf-8-sig")
    if "bean design workbench" not in text.lower():
        raise RuntimeError("The page is not the BEAN Design Workbench.")
    refs = set(re.findall(r'(?:src|href)\s*=\s*["\']([^"\']+\.(?:js|css|mjs))(?:\?[^"\']*)?["\']', text))
    database = re.search(r'"database"\s*:\s*"([^"]+)"', text)
    if database:
        refs.add(database[1])
    files = {"/index.html": index}
    for ref in sorted(refs):
        parts = urlsplit(ref)
        if parts.scheme or parts.netloc:
            continue
        name = parts.path.lstrip("/")
        path = (root / name).resolve()
        if root.resolve() not in path.parents or not path.is_file():
            raise RuntimeError("Build asset missing: " + name)
        data = path.read_bytes()
        if not data or data.startswith(b"version https://git-lfs.github.com/spec/"):
            raise RuntimeError("Incomplete build asset: " + name)
        if database and ref == database[1]:
            json.loads(gzip.decompress(data))
        files["/" + name] = data
    return files

class Handler(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{
        ".mjs":"text/javascript", ".js":"text/javascript", ".css":"text/css",
        ".wasm":"application/wasm", ".bin":"application/octet-stream", ".json":"application/json"})
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(self.server_root), **kwargs)
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, must-revalidate")
        super().end_headers()
    def log_message(self, fmt, *args):
        pass
    def log_error(self, fmt, *args):
        print(fmt % args, file=sys.stderr, flush=True)
    def do_GET(self):
        if urlsplit(self.path).path == "/":
            self.server.visited.set()
        super().do_GET()

class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = os.name != "nt"

def check_http(port, files):
    for name, expected in files.items():
        conn = http.client.HTTPConnection(HOST, port, timeout=5)
        try:
            conn.request("GET", name)
            res = conn.getresponse()
            if res.status != 200 or res.read(len(expected)+1) != expected:
                raise RuntimeError("HTTP check failed for " + name)
        finally:
            conn.close()

def start_server(root):
    files = verify_build(root)
    class WorkbenchHandler(Handler):
        server_root = root
    for port in [PORT, 8184, 8185, 0]:
        try:
            server = LocalServer((HOST, port), WorkbenchHandler)
            break
        except OSError:
            if port == 0:
                raise
            say("Port " + str(port) + " is busy. Trying another local port.")
    server.visited = threading.Event()
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        check_http(server.server_port, files)
    except Exception:
        server.shutdown()
        server.server_close()
        raise
    say("Verified the Workbench page and " + str(len(files)-1) + " startup files over HTTP.")
    return server


def main():
    if sys.version_info < (3, 8):
        raise RuntimeError("Python 3.8 or later is required.")
    script = Path(sys.argv[1]).resolve()
    parser = argparse.ArgumentParser(prog=script.name, description="Launch BEAN Design Workbench on localhost.")
    parser.add_argument("--offline", action="store_true", help="Use the local build without contacting GitHub")
    parser.add_argument("--no-browser", action="store_true", help="Print the URL without opening a browser")
    parser.add_argument("--check", action="store_true", help="Check the local build over HTTP and exit without updating")
    args = parser.parse_args(sys.argv[2:])
    root = prepare(shutil.which("git"), script.parent, args.offline or args.check)
    say("Build folder: " + str(root))
    server = start_server(root)
    try:
        if args.check:
            return
        url = "http://" + HOST + ":" + str(server.server_port) + "/#projects"
        say("Workbench: " + url)
        say("Keep this terminal open. Press Ctrl+C to stop.")
        if not args.no_browser and (os.getenv("DISPLAY") or os.getenv("WAYLAND_DISPLAY")):
            def launch():
                try:
                    if shutil.which("xdg-open"):
                        subprocess.run(["xdg-open", url], check=True)
                    else:
                        webbrowser.open(url)
                except (OSError, subprocess.SubprocessError):
                    say("Open the link above manually.")
            threading.Thread(target=launch, daemon=True).start()
        threading.Event().wait()
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except Exception as error:
        sys.exit("Workbench could not start. " + str(error))
BEAN_LAUNCHER
