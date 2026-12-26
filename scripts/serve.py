"""Test server that can send part of a file, as GitHub Pages can. WebKit turns down some songs from `python -m http.server`, which cannot.

Usage: python scripts/serve.py [port], from the folder to serve.
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    left = None  # bytes still to send when only a part was asked for

    def send_head(self):
        self.left = None
        # Always the whole file, never "304 not changed": now and then Firefox drops a script answered that way (NS_ERROR_CORRUPTED_CONTENT), and a page goes missing.
        del self.headers['If-Modified-Since'], self.headers['If-None-Match']
        asked = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', '').strip())
        path = self.translate_path(self.path)
        if not asked or not any(asked.groups()) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        first, last = asked.groups()
        if first:
            start, end = int(first), min(int(last), size - 1) if last else size - 1
        else:
            start, end = max(0, size - int(last)), size - 1
        if start >= size or start > end:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        file = open(path, 'rb')
        file.seek(start)
        self.left = end - start + 1
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(self.left))
        self.end_headers()
        return file

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def copyfile(self, source, outputfile):
        try:
            if self.left is None:
                return super().copyfile(source, outputfile)
            while self.left > 0:
                data = source.read(min(65536, self.left))
                if not data:
                    break
                outputfile.write(data)
                self.left -= len(data)
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True  # the browser had enough


# The usual queue holds five callers. Several pages opening together ask for hundreds of files; those turned away try again after 1, 2, 4 seconds and a page can time out.
ThreadingHTTPServer.request_queue_size = 128
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8765), Handler).serve_forever()
