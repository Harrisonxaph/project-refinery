"""Pass the previous production dist directory as the sole argument."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import sys
from threading import Thread
from playwright.sync_api import sync_playwright, expect

root = Path(sys.argv[1]).resolve()
assert (root / "sw.js").exists()


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Chromium may have opened a spare socket before the build changed.
        # Select the live directory when the request arrives.
        self.directory = str(root)
        super().do_GET()

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    context = browser.new_context()
    page = context.new_page()
    page.goto(url)
    page.evaluate("navigator.serviceWorker.ready")
    page.reload()
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.get_by_role("button", name="Save experiment").click()
    page.get_by_role("button", name="Monitoring →").click()
    page.get_by_role("button", name="Challenge", exact=True).click()
    page.get_by_role("button", name="Flag drift").click()
    saved = page.evaluate("JSON.stringify([localStorage.learning1,localStorage.runs1])")
    assert 'Flag drift' in saved
    root = Path("dist").resolve()
    page.evaluate("async()=>{window.reg=await navigator.serviceWorker.ready;await window.reg.update()}")
    # Chromium can coalesce a manual update with M12's own reload check.
    if page.evaluate("!reg.installing && !reg.waiting"):
        page.evaluate("reg.update()")
    page.wait_for_function("window.reg.waiting?.state === 'installed'")
    page.close()
    page = context.new_page()
    page.goto(url)
    page.evaluate("async()=>{window.reg=await navigator.serviceWorker.ready}")
    page.wait_for_function("!window.reg.waiting && window.reg.active?.state === 'activated'")
    assert page.evaluate("async()=> (await caches.keys()).some(k=>k.startsWith('refinery-v13-'))")
    context.set_offline(True)
    page.reload()
    expect(page.get_by_role("button",name="Final report →")).to_be_visible()
    expect(page.get_by_role("button",name="Saved (1)")).to_be_visible()
    page.get_by_role("button",name="Navigation").click()
    page.get_by_role("button",name="Learning Progress").click()
    expect(page.locator("body")).to_contain_text("Monitoring · 1 Recognition")
    assert saved == page.evaluate("JSON.stringify([localStorage.learning1,localStorage.runs1])")
    assert page.evaluate("async()=> (await caches.keys()).filter(k=>k.startsWith('refinery-')).length===1")
    print("M12 to M13 offline upgrade preserved progress and history")
server.shutdown()
