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

    click("Navigation")
    click("Challenges")
    contains("Parcel weights")
    def submit(code, count="2", cause="1"):
        page.get_by_label("How many values").select_option(count)
        page.get_by_label("What goes wrong").select_option(cause)
        page.locator("textarea").fill(code)
        click("Submit Python")

    page.on("console",lambda msg: print(msg.text[:150]) if msg.type=="error" else None)
    expect(page.get_by_role("button",name="Submit Python")).to_be_disabled()
    page.locator("textarea").press("Control+End")
    click("Insert four spaces")
    expect(page.locator("textarea")).to_have_value("def prepare(rows):\n        ")
    click("Get a hint")
    click("Show worked Python")
    submit(open("src/academy/practice.py").read())
    contains("Passed the sample")
    click("Library loans")
    submit("def prepare(rows):\n    return [30,0,5]", "3", "2")
    contains("A new batch failed")
    click("Retry with this code")
    submit("def prepare(rows):\n    return [r['days'] for r in rows if r['days'] != None and 0 <= r['days'] <= 30]", "3", "2")
    contains("Passed the sample")
    click("Solar output")
    for width in [375,390,430,768,820,1024,1440]:
        page.set_viewport_size(dict(width=width,height=900))
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
        if width in [390,820,1440]:
            page.screenshot(path=f"evidence/academy-{width}.png",full_page=True)
            issues=page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])")
            assert not issues, issues
    submit("while True: pass")
    click("Cancel run")
    contains("Cancelled.")
    submit("def prepare(rows):\n    rows.clear()\n    return []")
    contains("The input changed")
    click("Retry with this code")
    submit("""def prepare(rows):
    used = []
    out = []
    for row in rows:
        v = row['watts']
        if v != None and v >= 0 and row['id'] not in used:
            used.append(row['id'])
            out.append(v)
    return out""")
    contains("Passed the sample")
    page.reload()
    click("Navigation")
    click("Learning Progress")
    contains("Solar output · 2 attempts")
    with page.expect_download() as pending:
        click("Export learning")
    data = pending.value.path().read_bytes()
    assert [r["correct"] for r in json.loads(data)] == [True,False,True,False,True]
    field = page.locator("input[type=file]")
    field.set_input_files(dict(name="clear.json", mimeType="application/json", buffer=b"[]"))
    contains("Solar output · 0 attempts")
    field.set_input_files(dict(name="restore.json", mimeType="application/json", buffer=data))
    contains("Library loans · 2 attempts")
    page.get_by_text("Solar output · 2 attempts").click()
    contains("Transfer · 1 passed")
    click("Navigation")
    click("Challenges")
    submit("def prepare(rows)")
    contains("SyntaxError")
    click("Retry with this code")
    submit("while True: pass")
    expect(page.locator("body")).to_contain_text("Time limit reached",timeout=10000)
    assert not errors, errors
    print("Academy passed offline")
