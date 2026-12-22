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

    click("Storage →")
    contains("Will the model get the same examples back?")
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for tab in ["Python", "Experiment", "Challenge", "Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, tab)
        if width in [390, 820, 1440]:
            page.screenshot(path=f"evidence/storage-{width}.png", full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    size = page.get_by_label('Table size', exact=True)
    for i in range(3):
        size.select_option(str(i))
        click("Check both files")
        contains("0 cells differ")
    page.get_by_label("Read CSV IDs as").select_option("number")
    page.get_by_role("button", name="Check both files").evaluate("""el=>{
      el.click()
      queueMicrotask(()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Cancel check')?.click())
    }""")
    contains("Check cancelled.")
    click("Check both files")
    contains("20,000 cells differ")
    click("Save trial")
    click("Reset trial")
    expect(size).to_have_value("0")
    click("Challenge")
    page.get_by_label("Storage mode").select_option("Independent")
    click("No")
    contains("Correct.")
    page.reload()
    click("Storage →")
    page.get_by_text("Storage history (1)").click()
    page.get_by_text("Restore 20,000 rows", exact=False).click()
    contains("20,000 cells differ")
    with page.expect_download() as pending:
        click("Export storage results")
    assert json.loads(pending.value.path().read_text())["history"][0]["live"]["changes"] == 20000
    page.get_by_text("Download the two sample files").click()
    with page.expect_download() as pending:
        page.get_by_text("Download Parquet").click()
    assert pending.value.path().stat().st_size == 198225
    click("Navigation")
    click("Learning Progress")
    contains("Storage integrity · 1 Recognition")
    assert not errors, errors
    print("Storage passed offline")
