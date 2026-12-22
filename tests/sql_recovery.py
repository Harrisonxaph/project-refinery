import os
import json
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto('http://localhost:4173')
    page.evaluate("navigator.serviceWorker.ready")
    removed = page.evaluate("""async () => {
      const db = await caches.open((await caches.keys()).find(k=>k.startsWith('refinery-')))
      const entry = (await db.keys()).find(r=>r.url.endsWith('.wasm'))
      return db.delete(entry)
    }""")
    assert removed
    page.context.set_offline(True)
    page.reload()
    expect(page.get_by_role("heading", name="Parcel delivery")).to_be_visible()
    page.get_by_role("button", name="SQL Lab →").click()
    expect(page.get_by_role("alert")).to_be_visible(timeout=12000)
    page.context.set_offline(False)
    page.get_by_role("button", name="Retry engine").click()
    expect(page.get_by_text("Matches recorded Pandas", exact=False)).to_be_visible(timeout=12000)
    page.context.set_offline(True)
    page.reload()
    page.get_by_role("button", name="SQL Lab →").click()
    expect(page.get_by_text("Matches recorded Pandas", exact=False)).to_be_visible(timeout=12000)
    print("SQL cache recovery passed")
