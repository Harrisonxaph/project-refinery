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

    click("Cleaning station →")
    contains("Missing input")
    click("Median")
    contains("Training median 26.1")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/cleaning-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Save trial")
    click("Undo repair")
    contains("cannot fit")
    for i in range(6):
        page.get_by_label("Training fault").select_option(str(i))
        page.get_by_label("Affected delivery").select_option("69")
        click("Drop")
        contains("70 removed")
    click("Convert")
    contains("0.00000 min")
    click("Reset to clean")
    contains("No changes")
    click("Challenge")
    assert "5.58996" not in page.locator("body").inner_text()
    click("1,400")
    click("Unmarked training only")
    contains("Both correct")
    page.reload()
    click("Cleaning station →")
    page.get_by_text("Cleaning history (1)").click()
    page.get_by_text("Restore Missing", exact=False).click()
    contains("Training median 26.1")
    with page.expect_download() as pending:
        click("Export results and IDs")
    assert len(json.loads(pending.value.path().read_text())[0]["log"]) == 70
    click("Navigation")
    click("Learning Progress")
    contains("Cleaning · 1 Recognition")
    assert not errors, errors
    print("Cleaning station passed offline")
