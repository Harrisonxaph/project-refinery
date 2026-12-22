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

    click("Monitoring →")
    contains("Can we repeat a result")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/monitor-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("One negative distance")
    contains("Blocked · impossible distance")
    click("Add 20 km to all")
    contains("Drift alert")
    contains("24.87")
    contains("7.2 km → 27.2 km")
    page.screenshot(path="evidence/monitor-drift.png", full_page=True)
    click("Save run")
    with page.expect_download() as pending:
        click("Export run")
    file = pending.value.path()
    click("Roll back")
    contains("Rollback verified")
    contains("Checks passed")
    page.reload()
    click("Monitoring →")
    page.get_by_text("Run history (1) and import").click()
    click("Restore Offset · 1")
    contains("24.87")
    click("Roll back")
    field = page.locator('input[type=file]')
    field.set_input_files(dict(name="broken.json",mimeType="application/json",buffer=b"{}"))
    contains("Invalid or changed run")
    field.set_input_files(dict(name="run.json",mimeType="application/json",buffer=file.read_bytes()))
    contains("Imported and verified")
    contains("24.87")
    click("Challenge")
    page.get_by_label("Practice mode").select_option("Independent")
    click("Flag drift")
    contains("Correct.")
    click("Navigation")
    click("Learning Progress")
    contains("Monitoring · 1 Recognition")
    assert not errors, errors
    print("Monitoring passed offline")
