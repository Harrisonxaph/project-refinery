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

    click("Training →")
    contains("6.232")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/training-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Mean")
    page.locator(".prediction summary").click()
    contains("Training mean")
    click("Linear")
    contains("Intercept")
    click("Tree 3")
    contains("Leaf")
    click("Tree 10")
    page.get_by_label("Validation delivery").select_option("399")
    click("Save trial")
    click("Reset to mean")
    contains("Mean · validation errors")
    click("Challenge")
    assert "6.407" not in page.locator("body").inner_text()
    page.get_by_label("Practice mode").select_option("Independent")
    click("Rises")
    contains("6.407")
    page.reload()
    click("Training →")
    page.get_by_text("Training history (1)").click()
    page.get_by_text("Restore Tree 10", exact=False).click()
    contains("Tree 10 · validation errors")
    with page.expect_download() as pending:
        click("Export trials")
    saved = json.loads(pending.value.path().read_text())[0]
    assert saved["delivery"]["id"] == "PX-2800" and saved["steps"][-1].startswith("Leaf")
    click("Navigation")
    click("Learning Progress")
    contains("Model generalisation · 1 Recognition")
    assert not errors, errors
    print("Training passed offline")
