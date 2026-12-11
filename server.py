"""Local-only HTTP server. Never cache app assets across Trainwreck releases."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import sys

class TrainwreckHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()

    def send_head(self):
        # SimpleHTTPRequestHandler supports If-Modified-Since; force fresh assets.
        if 'If-Modified-Since' in self.headers:
            del self.headers['If-Modified-Since']
        return super().send_head()

if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), TrainwreckHandler).serve_forever()
