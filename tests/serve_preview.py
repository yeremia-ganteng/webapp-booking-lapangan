from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parent.parent

class PreviewHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        relative = path.split("?", 1)[0].split("#", 1)[0].lstrip("/")
        candidate = (ROOT / relative).resolve()
        if candidate.is_relative_to(ROOT) and candidate.exists():
            return str(candidate)
        return super().translate_path(path)

    def log_message(self, format, *args):
        pass

def main():
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", 4173), PreviewHandler)
    print("Preview server: http://127.0.0.1:4173/preview/")
    server.serve_forever()

if __name__ == "__main__":
    main()
