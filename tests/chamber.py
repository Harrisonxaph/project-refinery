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

    page.set_viewport_size(dict(width=390,height=844))
    page.get_by_text("Start here · Train your first model").click()
    contains("supervised learning")
    click("Reveal Job C")
    contains("missed by 2 minutes")
    click("Add a copy of Job A")
    contains("26.67")
    page.screenshot(path="evidence/first-model.png", full_page=True)
    click("Remove the copy")
    click("Navigation")
    click("Reference Library")
    page.get_by_text("How do we know a change helped?").click()
    click("Explore Experiment Lab →")
    contains("That is one result")
    click("10")
    contains("helped in 3 of 10")
    for width in [375,390,430,768,820,1024,1440]:
        page.set_viewport_size(dict(width=width,height=900))
        for tab in ["Python","Experiment","Challenge","Observe"]:
            click(tab)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width,tab)
        if width in [390,820,1440]:
            page.screenshot(path=f"evidence/chamber-{width}.png",full_page=True)
            issues = page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    click("Save comparison")
    with page.expect_download() as pending:
        click("Export comparison")
    saved=json.loads(pending.value.path().read_text())
    from experiments import verify
    verify(saved)
    page.get_by_label("Change one thing").select_option("1")
    contains("hurt in 10")
    page.get_by_text("Restore a comparison", exact=False).click()
    file=page.locator('.chamber input[type=file]')
    for field in ["model","split","data"]:
        bad={**saved,field:"different"}
        file.set_input_files(dict(name="changed.json",mimeType="application/json",buffer=json.dumps(bad).encode()))
        contains(f"Incompatible {field}")
        contains("hurt in 10")
    file.set_input_files(pending.value.path())
    contains("Verified and restored")
    contains("helped in 3 of 10")
    click("Challenge")
    assert "3 of 10" not in page.locator("body").inner_text()
    click("No")
    contains("Correct.")
    page.reload()
    click("Experiments →")
    page.get_by_text("Restore a comparison", exact=False).click()
    page.get_by_text("Replay Repeated examples", exact=False).click()
    contains("helped in 3 of 10")
    click("Navigation")
    click("Learning Progress")
    contains("Fair comparisons · 1 Recognition")
    assert not errors,errors
    print("Beginner introduction and M9 passed offline")
