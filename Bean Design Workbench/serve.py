"""Serve the built site at http://127.0.0.1:8183."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Windows can list .mjs and .js as plain text, and browsers refuse to run those as modules.
SimpleHTTPRequestHandler.extensions_map.update({".mjs": "text/javascript", ".js": "text/javascript"})
handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).parent / "dist")
print("Open http://127.0.0.1:8183", flush=True)
ThreadingHTTPServer(("127.0.0.1", 8183), handler).serve_forever()
