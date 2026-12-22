import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://localhost:4173")
    page.evaluate("navigator.serviceWorker.ready")
    page.context.set_offline(True)
    page.reload()
    page.add_script_tag(path="node_modules/axe-core/axe.min.js")
    page.set_default_timeout(5000)

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def click(name):
        button(name).click()

    def contains(value):
        expect(page.locator("body")).to_contain_text(value)

    def navigate(name):
        click("Navigation")
        click(name)

    navigate("Dataset Explorer")
    contains("Eligible for partitioning")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=844))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/intake-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues

    click("Next record")
    contains("002")
    click("Commit to Explorer")
    contains("Committed this session · CSV sample.csv")
    source = page.get_by_label("Practice source")
    for i in range(2, 6):
        source.select_option(str(i))
        expect(page.get_by_role("alert")).to_be_visible()
        if i == 2:
            page.get_by_text("Inspect source · Broken line.csv").click()
            expect(page.locator("pre").first).to_contain_text(",extra")
        contains("Committed this session · CSV sample.csv")
        click("Restore valid sample")
        expect(button("Cancel preview")).to_be_visible()
    source.select_option("6")
    contains("Shared route")
    expect(button("Commit to Explorer")).to_be_disabled()
    click("Cancel preview")
    contains("CSV sample.csv")
    raw = b"\xef\xbb\xbf" + Path("src/intake/reference.json").read_bytes()
    file = page.locator('input[type=file]')
    file.set_input_files(dict(name="demo.json", mimeType="application/json", buffer=raw))
    contains("JSON item [0]")
    with page.expect_download() as pending:
        click("Download original")
    assert pending.value.path().read_bytes() == raw
    click("Commit to Explorer")
    click("Challenge")
    assert "Number(" not in page.locator("body").inner_text()
    click("The zeros disappear")
    contains("Correct.")
    click("Experiment")
    click("Mixed types")
    contains("Parsing stopped")
    click("Reset to CSV")
    contains("10 parsed")
    click("← Factory")
    contains("5.53159")
    navigate("Dataset Explorer")
    click("Observe")
    contains("Committed this session · demo.json")
    navigate("Learning Progress")
    contains("File ingestion · 1 Recognition")
    assert not errors, errors
    print("Explorer checks passed offline")
