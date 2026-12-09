"""Local-only HTTP server. Never cache app assets across Forge releases."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import sys
from pathlib import Path
from urllib.parse import urlsplit
from io import BytesIO

class ForgeHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()

    def send_head(self):
        # Optional local preset bundle: normal script order is preserved without
        # a missing-file error on clean public installs. Never create a file.
        if urlsplit(self.path).path == '/personal-library.js' and not Path(self.translate_path(self.path)).exists():
            data = b'/* No optional local preset library installed. */\n'
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            return BytesIO(data)
        # SimpleHTTPRequestHandler supports If-Modified-Since; force fresh assets.
        if 'If-Modified-Since' in self.headers:
            del self.headers['If-Modified-Since']
        return super().send_head()

if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), ForgeHandler).serve_forever()
