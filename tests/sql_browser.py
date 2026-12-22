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

    def settled():
        expect(page.locator(".sql [role=status]").filter(has_text="Matches recorded Pandas")).to_be_visible(timeout=12000)

    def select(label, value):
        page.get_by_role("combobox",name=label).select_option(str(value))
        settled()

    click("SQL Lab →")
    settled()
    click("Join")
    settled()
    select("Route lookup", "Duplicate key")
    contains("4 repeated IDs")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/sql-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Save query")
    for task in ["Filter", "Group", "Join"]:
        click(task)
        settled()
        for minimum in [0, 20, 35]:
            select("Minimum km", minimum)
            if task == "Join":
                for fault in ["Clean", "Duplicate key", "Null keys", "Other partition"]:
                    select("Route lookup", fault)
                    for kind in ["left", "inner"]:
                        select("Join type", kind)
                        assert "Blocked" not in page.get_by_role("table", name="DuckDB result").inner_text()
                        if fault == "Null keys" and minimum == 0 and kind == "inner":
                            contains("1 delivery lost")
    click("Reset query")
    settled()
    contains("12 rows")
    click("Challenge")
    assert "Recorded Pandas result" not in page.locator("body").inner_text()
    click("16")
    contains("Correct.")
    page.reload()
    click("SQL Lab →")
    settled()
    page.get_by_text("Query history (1)").click()
    page.get_by_text("Restore Join", exact=False).click()
    settled()
    contains("4 repeated IDs")
    with page.expect_download() as pending:
        click("Export SQL and results")
    saved = json.loads(pending.value.path().read_text())[0]
    assert saved["matches"] and len(saved["actual"]) == 16 and saved["actual"] == saved["expected"]
    click("Navigation")
    click("Learning Progress")
    contains("SQL joins · 1 Recognition")
    assert not errors, errors
    print("SQL checks passed offline")
