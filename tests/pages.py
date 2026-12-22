"""Exercise a static subdirectory mount without a fallback to the root."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright, expect


def check(browser, build, base):
    with TemporaryDirectory() as folder:
        if base != "/":
            (Path(folder) / base.strip("/")).symlink_to(Path(build).resolve())
        class Handler(SimpleHTTPRequestHandler):
            def __init__(self, *args):
                super().__init__(*args, directory=folder if base != "/" else build)

            def log_message(self, *args):
                pass

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        Thread(target=server.serve_forever, daemon=True).start()
        page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
        page.set_default_timeout(20000)
        url = f"http://127.0.0.1:{server.server_port}{base}"
        page.goto(url)
        page.wait_for_function("async()=>!!(await navigator.serviceWorker.getRegistration())")
        assert page.evaluate("async()=> (await navigator.serviceWorker.ready).scope") == url
        page.reload()
        page.wait_for_function("!!navigator.serviceWorker.controller")
        assert page.locator('link[rel=manifest]').get_attribute('href') == base+'manifest.webmanifest'
        server.shutdown()
        server.server_close()
        page.reload()
        assert page.evaluate("""async()=>{
          const manifest = await (await fetch('manifest.webmanifest')).json()
          return new URL(manifest.start_url, location.href).href === location.href &&
            (await Promise.all([...manifest.icons.map(i=>i.src),'apple-touch-icon.png'].map(async path=>(await fetch(path)).ok))).every(Boolean)
        }""")

        def click(name):
            page.get_by_role("button", name=name, exact=True).click()

        click("Academy →")
        page.get_by_label("How many values").select_option("2")
        page.get_by_label("What goes wrong").select_option("1")
        page.locator("textarea").fill(Path("src/academy/practice.py").read_text())
        click("Submit Python")
        expect(page.locator("body")).to_contain_text("Passed the sample", timeout=10000)
        click("← Factory")
        click("SQL Lab →")
        expect(page.locator("body")).to_contain_text("Matches recorded Pandas", timeout=20000)
        click("Navigation")
        click("Settings")
        click("Check offline files")
        expect(page.locator("body")).to_contain_text("All offline files are present")
        page.close()
        print(browser.browser_type.name, base, "passed offline", flush=True)


with sync_playwright() as pw:
    chromium = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    check(chromium, "dist-pages", "/project-refinery/")
    if os.getenv("WEBKIT"):
        check(pw.webkit.launch(executable_path=os.environ["WEBKIT"]), "dist-pages", "/project-refinery/")
    check(chromium, "dist", "/")
