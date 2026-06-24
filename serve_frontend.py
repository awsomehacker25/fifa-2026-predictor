from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import webbrowser
from pathlib import Path


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()


def main():
    root = Path(__file__).resolve().parent
    server = ThreadingHTTPServer(("localhost", 8000), NoCacheHandler)
    webbrowser.open("http://localhost:8000")
    print("Serving frontend at http://localhost:8000")
    print(f"Root: {root}")
    server.serve_forever()


if __name__ == "__main__":
    main()