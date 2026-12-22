import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"))
    page = browser.new_page(reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto('http://localhost:4173')
    page.wait_for_selector('h1',timeout=5000)
    page.evaluate('navigator.serviceWorker.ready')
    page.add_script_tag(path="node_modules/axe-core/axe.min.js")
    for width in [375,390,430,768,820,1024,1440]:
        page.set_viewport_size(dict(width=width,height=900))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        if width in [390,820,1440]:
            page.screenshot(path=f'evidence/{width}.png',full_page=True)
            assert not (page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])"))
    page.set_default_timeout(4000)
    def button(name):
        return page.get_by_role("button",name=name,exact=True)
    def click(name):
        button(name).click()
    def contains(text):
        assert text in page.locator('body').inner_text(),text
    for width in [375,390,430,768,820,1024,1440]:
        page.set_viewport_size(dict(width=width,height=740))
        click("↺ Reset")
        click("Inspect original")
        click("Inspect copy")
        page.get_by_role('switch').click()
        contains("This copy stops here")
        contains("5.55003")
        for name in ['Python','Experiment','Mathematics','Explain','Technology','Challenge']:
            click(name)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,name)
        assert '5.55003' not in page.locator('body').inner_text()
        click('Rise')
        contains('5.55003')
        click('Parcel ID')
        contains('Correct.')
    page.screenshot(path='evidence/assessment.png',full_page=True)
    click('Save experiment')
    click('↺ Reset')
    assert page.get_by_role('switch').get_attribute('aria-checked')=='false'
    page.context.set_offline(True)
    page.reload()
    click('Saved (1)')
    page.get_by_text('Restore ·',exact=False).click()
    contains('5.55003')
    button('Navigation').focus()
    page.keyboard.press('Enter')
    click('Learning Progress')
    contains('1 Recognition')
    page.locator('input').set_input_files(dict(name='bad.json',mimeType='application/json',buffer=b'[{}]'))
    page.get_by_text('Invalid learning file.',exact=False).wait_for()
    contains('1 Recognition')
    with page.expect_download() as download:
        click('Export learning')
    page.locator('input').set_input_files(download.value.path())
    page.get_by_text('Learning imported').wait_for()
    click('← Factory')
    page.get_by_label("Dataset",exact=True).select_option("1")
    contains('6.25391')
    page.set_viewport_size(dict(width=390,height=844))
    click('− Collapse inspector')
    click('+ Expand inspector')
    for station in ["Data intake","Model training","Evaluation"]:
        page.locator(".stations button").filter(has_text=station).click()
        click("Python")
        contains("def benchmark")
        if station=="Data intake":
            contains("def split")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    click("Challenge")
    page.get_by_label("Learning mode").select_option("Independent")
    click("Fall")
    click("No, check boundaries too")
    contains("Correct.")
    assert not button("Hint").count()
    assert page.evaluate("Array.from(document.querySelectorAll(\"button,select\")).filter(e=>e.offsetWidth).every(e=>e.offsetHeight>=44)")
    assert not errors,errors
    print("Browser checks passed")
