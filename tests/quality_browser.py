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

    click("Quality →")
    contains("8.26295")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Leakage sandbox", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/quality-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Save trial")
    click("Distribution shift")
    contains("110 rain")
    contains("5.99959")
    click("Irrelevant feature")
    contains("5.53876")
    click("Reset to reference")
    contains("5.52753")
    click("Inspect leakage")
    contains("0 of 4 checks failed")
    for i, name in enumerate(["Shared ID", "Shared route", "Future field", "Leaked statistic"]):
        click(name)
        contains(f"{i+1} of 4 checks failed")
    contains("40 km")
    page.screenshot(path="evidence/leakage.png", full_page=True)
    issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
    assert not issues, issues
    click("Repair all")
    contains("0 of 4 checks failed")
    contains("15 km")
    click("Challenge")
    assert "8.26295" not in page.locator("body").inner_text()
    page.get_by_label("Challenge mode").select_option("Independent")
    assert not page.get_by_role("button",name="Hint").count()
    click("Rises")
    contains("8.26295")
    page.reload()
    click("Quality →")
    click("Distribution shift")
    page.get_by_text("Quality history (1)").click()
    page.get_by_text("Restore Sampling bias").click()
    contains("8.26295")
    with page.expect_download() as pending:
        click("Export results")
    saved = json.loads(pending.value.path().read_text())
    assert saved["results"][0]["scenario"] == "Bias" and "sandbox" not in saved
    click("Navigation")
    click("Learning Progress")
    contains("Sampling bias · 1 Recognition")
    assert not errors, errors
    print("Quality checks passed offline")
