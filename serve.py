#!/usr/bin/env python3
"""Start the Zero to Market Maker course: run `python serve.py` and your browser opens it.

Why a server? Browsers refuse to run WebAssembly (which Python-in-the-browser needs) from a
file opened by double-clicking. This tiny server uses only Python's standard library.
Press Ctrl+C in this window to stop it.
"""
import argparse
import functools
import http.server
import socketserver
import sys
import threading
import webbrowser
from pathlib import Path

PORT = 8765  # fixed on purpose: your saved progress belongs to this exact address
SITE = Path(__file__).resolve().parent / "site"


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".wasm": "application/wasm",
        ".mjs": "text/javascript",
        ".js": "text/javascript",
        ".json": "application/json",
        ".py": "text/plain; charset=utf-8",
        ".whl": "application/zip",
        ".zip": "application/zip",
        ".woff2": "font/woff2",
    }

    def end_headers(self):
        # Cross-origin isolation enables SharedArrayBuffer: a real Stop button and input().
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        if "/vendor/" in self.path:
            self.send_header("Cache-Control", "public, max-age=604800")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # keep the terminal quiet


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--port", type=int, default=PORT,
                        help="port (default 8765; changing it means a separate, empty progress store)")
    parser.add_argument("--no-browser", action="store_true", help="don't open a browser tab")
    args = parser.parse_args()

    if not (SITE / "index.html").exists():
        sys.exit(f"Can't find {SITE / 'index.html'}. Run this script from the course folder.")

    handler = functools.partial(Handler, directory=str(SITE))
    try:
        httpd = Server(("127.0.0.1", args.port), handler)
    except OSError:
        sys.exit(f"Port {args.port} is busy. Is the course already running in another window?")

    url = f"http://localhost:{args.port}/"
    print(f"Zero to Market Maker is running at {url}")
    print("Leave this window open while you study. Press Ctrl+C to stop.")
    if not args.no_browser:
        threading.Timer(0.5, webbrowser.open, args=(url,)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped. See you next session!")


if __name__ == "__main__":
    main()
