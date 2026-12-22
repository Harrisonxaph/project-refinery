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

    click("Transformations →")
    contains("6.40461")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/transform-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Min–max")
    assert page.get_by_label("Compare").input_value() == "Distance scale"
    assert page.locator(".vect-grid tbody tr").first.locator("td").all_text_contents() == ["6.40461","6.40461"]
    click("Try unseen bike")
    contains("Bike was absent")
    contains("1.20877")
    click("Save trial")
    click("Constant 8 km · Off")
    contains("No spread")
    click("Reset trial")
    contains("Excluded")
    click("Challenge")
    assert "1.20877" not in page.locator("body").inner_text()
    click("Above 1")
    contains("Correct.")
    page.reload()
    click("Transformations →")
    page.get_by_text("Transformation history (1)").click()
    page.get_by_text("Restore Min–max", exact=False).click()
    contains("Bike was absent")
    with page.expect_download() as pending:
        click("Export trials")
    assert json.loads(pending.value.path().read_text())[0]["flags"] == [0, 0]
    click("Navigation")
    click("Learning Progress")
    contains("Transformations · 1 Recognition")
    assert not errors, errors
    print("Transformations passed offline")
