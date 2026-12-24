"""Local dev server: serves web/ at http://127.0.0.1:8888 and routes /callback to the app."""
import http.server
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
PORT = 8888


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        path, _, query = self.path.partition("?")
        if path.rstrip("/") == "/callback":
            self.path = "/index.html" + ("?" + query if query else "")
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    print(f"Jukebox Bingo caller: http://127.0.0.1:{PORT}")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
