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
    page.context.set_offline(True)
    page.reload()
    page.add_script_tag(path="node_modules/axe-core/axe.min.js")

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def contains(text):
        expect(page.locator("body")).to_contain_text(text)

    click("Final report →")
    contains("Off by 5.12 minutes")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/final-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    page.get_by_text("Inspect the frozen model",exact=False).click()
    with page.expect_download() as download:
        click("Export final report")
    report=json.loads(download.value.path().read_text())
    assert report['access']['freeze']==report['report']['freeze']
    assert set(report['report'])=={'freeze','scores'}
    click("Experiment")
    page.get_by_role("slider").press("End")
    contains("MAE 11.00")
    click("Reset practice")
    contains("RMSE 4.47")
    click("Challenge")
    click("Fresh untouched deliveries")
    contains("Correct.")
    click("Navigation")
    click("Learning Progress")
    contains("Final evaluation · 1 Recognition")
    click("Navigation")
    click("Settings")
    click("Check offline files")
    contains("All offline files are present")
    assert page.evaluate("""async()=>{
      const c=await caches.open((await caches.keys()).find(k=>k.startsWith('refinery-v13-')))
      return c.delete((await c.keys()).find(r=>r.url.includes('micropython-')&&r.url.endsWith('.wasm')))
    }""")
    click("Check offline files")
    contains("Missing files · 1")
    page.context.set_offline(False)
    click("Repair missing files")
    contains("All offline files are present")
    page.context.set_offline(True)
    page.reload()
    click("Navigation")
    click("Learning Progress")
    contains("Final evaluation · 1 Recognition")
    assert not errors, errors
    print("Final report and offline repair passed")
