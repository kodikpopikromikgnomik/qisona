"""Serve the Pages subtree only. Do not expose Git metadata or workspace siblings."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote,urlsplit
from functools import partial

root=Path(__file__).resolve().parents[1]
class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path=unquote(urlsplit(self.path).path)
        if path in ('/','/qisona'):
            self.send_response(302)
            self.send_header('Location','/qisona/')
            self.end_headers()
            return
        file=(root/path.removeprefix('/qisona/')).resolve()
        if (not path.startswith('/qisona/') or not file.is_relative_to(root)
            or any(part.startswith('.') for part in path.split('/'))
            or not (file/'index.html' if file.is_dir() else file).is_file()):
            data=(root/'404.html').read_bytes()
            self.send_response(404)
            self.send_header('Content-type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            if self.command!='HEAD':
                self.wfile.write(data)
            return
        self.path=self.path[len('/qisona'):]
        return super().send_head()

if __name__=='__main__':
    ThreadingHTTPServer(('0.0.0.0',3000),partial(Preview,directory=root)).serve_forever()
