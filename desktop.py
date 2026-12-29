"""Launch the same JARVIS web app inside a desktop window."""
import threading
import time
from werkzeug.serving import make_server
import webview
from app import app

server = make_server("127.0.0.1", 5000, app)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
time.sleep(0.5)

try:
    webview.create_window(
        "JARVIS AI",
        "http://127.0.0.1:5000",
        width=1280,
        height=820,
        min_size=(850, 600),
    )
    webview.start()
finally:
    server.shutdown()
