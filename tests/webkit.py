import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory="dist")

    def log_message(self,*args):
        pass

from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.webkit.launch(executable_path=os.getenv("WEBKIT"))
    for width,height in [(390,844),(820,1180)]:
        page = browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True)
        page.set_default_timeout(12000)
        server = ThreadingHTTPServer(("127.0.0.1",0), Handler)
        Thread(target=server.serve_forever, daemon=True).start()
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.evaluate("navigator.serviceWorker.ready")
        page.reload()
        page.wait_for_function("!!navigator.serviceWorker.controller")
        server.shutdown()
        server.server_close()
        page.reload()
        page.get_by_role("button",name="Final report →").tap()
        expect(page.get_by_text("Off by 5.12",exact=False)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.screenshot(path=f"evidence/webkit-{width}.png",full_page=True)
        page.set_viewport_size(dict(width=height,height=width))
        page.get_by_role("button",name="Experiment",exact=True).tap()
        page.get_by_role("slider").press("ArrowRight")
        expect(page.locator("body")).to_contain_text("MAE 4.50")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.close()
        print("WebKit offline touch and keyboard passed",width)
