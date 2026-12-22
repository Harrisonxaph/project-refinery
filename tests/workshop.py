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

    click("Features →")
    contains("4.42999")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/features-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Hour cycle · Off")
    contains("4.43380")
    contains("raises MAE")
    page.get_by_label("Training delivery").select_option("1399")
    click("Try actual speed")
    contains("Blocked")
    contains("4.43380")
    click("Save trial")
    click("Distance × traffic · On")
    expect(page.locator(".workshop thead th").nth(1)).to_contain_text("Active")
    contains("5.54827")
    click("Reset trial")
    contains("5.55003")
    click("Experiment")
    page.get_by_role("slider").press("Home")
    contains("Departure hour 0:00")
    click("Challenge")
    assert "4.42999" not in page.locator("body").inner_text()
    page.get_by_label("Challenge mode").select_option("Independent")
    assert not page.get_by_role("button", name="Hint").count()
    click("Falls")
    contains("4.42999")
    page.reload()
    click("Features →")
    page.get_by_text("Feature history (1)").click()
    page.get_by_text("Restore PX-2400", exact=False).click()
    contains("4.43380")
    with page.expect_download() as pending:
        click("Export trials")
    trial = json.loads(pending.value.path().read_text())[0]
    assert trial["record"]["id"] == "PX-2400" and "minutes" not in trial["record"]
    assert trial["off"]["groups"] == ["interaction"]
    click("Navigation")
    click("Learning Progress")
    contains("Feature engineering · 1 Recognition")
    assert not errors, errors
    print("Workshop passed offline")
