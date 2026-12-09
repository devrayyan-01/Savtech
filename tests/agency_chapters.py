"""Verify alternating panels, anchor destinations and the inquiry flow."""
import sys
from playwright.sync_api import sync_playwright


def verify(base, browser):
    page = browser.new_page(viewport={"width":1440,"height":850})
    page.goto(base + "/#agency")
    book = page.locator("[data-split]")
    book.wait_for()
    intro = book.locator("[data-intro]:not([inert])")
    detail = book.locator("[data-detail]:not([inert])")
    deliverable = book.locator("[data-deliverable]:not([inert])")
    page.wait_for_function("Math.abs(document.querySelector('#agency').getBoundingClientRect().top - 80) < 3")
    page.wait_for_function("!document.documentElement.dataset.intro")
    assert book.locator("section").count() == 0
    assert book.locator("nav").count() == 1
    assert intro.locator("h2").inner_text().replace("\n", "") == "One team from first sketch to launch."
    assert deliverable.count() == 1
    assert deliverable.locator("h3").inner_text() == "Brand direction"
    assert book.locator("[data-deliverable-rule]").evaluate("""el =>
        parseFloat(getComputedStyle(el, '::before').width) <= 28""")
    assert detail.evaluate("""el => {
        const bounds = selector => el.querySelector(selector).getBoundingClientRect();
        return bounds('[data-deliverable-label]').top - bounds('small').bottom >= 16 &&
            bounds('[data-deliverable]:not([inert]) h3').top - bounds('[data-deliverable-label]').bottom >= 16 &&
            bounds('.agency-actions').top - bounds('[data-deliverable]:not([inert]) p').bottom >= 16;
    }""")
    if len(sys.argv) > 2:
        page.screenshot(path=sys.argv[2])
    page.mouse.move(860,410)
    for name in ("Working build", "Launch handoff"):
        page.mouse.wheel(0,24)
        page.wait_for_function("name => document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent === name",arg=name)
        assert deliverable.count() == 1
        active = book.locator('[data-deliverable-label][aria-current="step"]')
        assert active.inner_text() == name
        page.wait_for_function("""() => Math.abs(document.querySelector('[data-deliverable-label][aria-current="step"]').getBoundingClientRect().x -
            document.querySelector('[data-deliverable-rule]').getBoundingClientRect().x) < 2""")
    for direction,i,j,stationary in [(1,0,1,intro),(1,1,1,detail),(1,1,2,intro),(1,2,2,detail),(-1,1,2,detail),(-1,1,1,intro)]:
        before = stationary.bounding_box()
        page.mouse.wheel(0, direction * 24)
        page.wait_for_function("""([i,j]) => {
            const node = document.querySelector('section[data-split]');
            return node && !node.querySelectorAll('[data-intro]')[i].inert && !node.querySelectorAll('[data-detail]')[j].inert;
        }""",arg=[i,j])
        assert stationary.evaluate("e => !e.getAnimations().length")
        for key in ("x","y"):
            assert abs(before[key] - stationary.bounding_box()[key]) < 2
        page.wait_for_function("""([i,j]) => [...document.querySelectorAll('[data-track]')].every((rail,k) =>
            Math.abs(new DOMMatrix(getComputedStyle(rail).transform).m42 + [i,j][k]*rail.getBoundingClientRect().height) < .1)""",arg=[i,j])
        assert abs(before["y"] - stationary.bounding_box()["y"]) < 2
    page.locator('#primary-links a[href="/#pricing"]').click()
    page.get_by_role("button",name="Build my quote brief").click()
    assert page.get_by_role("dialog").is_visible()
    page.keyboard.press("Escape")
    # A second gesture during the first slide must wait for the other track.
    page.mouse.move(860,410)
    page.mouse.wheel(0,30)
    page.wait_for_timeout(200)
    page.mouse.wheel(0,30)
    page.wait_for_function("""() => {
        const [left,right] = document.querySelectorAll('[data-track]');
        const y = node => new DOMMatrix(getComputedStyle(node).transform).m42 / node.getBoundingClientRect().height;
        if (y(right)>-1.998 && y(left)<-1.01) throw Error('Columns moved together');
        return Math.abs(y(left)+2)<.002 && Math.abs(y(right)+2)<.002;
    }""")
    # Reach Contact using a keyboard-activated link in the chapter index.
    book.get_by_role("link",name="03 Contact us").focus()
    page.keyboard.press("Enter")
    page.get_by_role("button",name="Send an inquiry").click()
    assert page.get_by_role("dialog").locator('input[name="email"]').is_visible()
    page.keyboard.press("Escape")
    page.emulate_media(reduced_motion="reduce")
    book.wait_for(state="detached")
    assert page.locator("[data-detail]:visible").count() == 3
    assert page.locator("[data-deliverable]:visible").count() == 3
    page.close()
    mobile = browser.new_page(viewport={"width":390,"height":844})
    mobile.goto(base + "/#contact")
    mobile.locator("section[data-split]").wait_for()
    for fragment in ("agency","pricing","contact"):
        mobile.locator(f'[data-split] nav a[href="#{fragment}"]').click()
        mobile.wait_for_function("""id => {
            const title = document.getElementById(id+'-title');
            const box = title.getBoundingClientRect();
            return !title.parentElement.inert && Math.abs(box.top-title.closest('[data-track]').parentElement.getBoundingClientRect().top)<1;
        }""",arg=fragment)
        for panel in mobile.locator('[data-split] [tabindex="-1"]:not([inert])').all():
            assert panel.evaluate("e => e.scrollHeight <= e.clientHeight + 1"), fragment
    mobile.get_by_role("button",name="Send an inquiry").click()
    assert mobile.get_by_role("dialog").is_visible()
    mobile.keyboard.press("Escape")
    for width,height in ((390,600),(320,568),(740,390),(768,600),(1366,550)):
        mobile.set_viewport_size({"width":width,"height":height})
        for fragment in ("agency","pricing","contact"):
            mobile.locator(f'[data-split] nav a[href="#{fragment}"]').click()
            mobile.wait_for_function("""id => {
                const panel = document.getElementById(id+'-title').parentElement;
                return !panel.inert && Math.abs(panel.getBoundingClientRect().top -
                    panel.closest('[data-track]').parentElement.getBoundingClientRect().top)<1;
            }""",arg=fragment)
            for panel in mobile.locator('[data-split] [tabindex="-1"]:not([inert])').all():
                assert panel.evaluate("e => e.scrollHeight <= e.clientHeight + 1"), (width,height,fragment,panel.get_attribute("class"),panel.evaluate("e => [e.scrollHeight,e.clientHeight]"))
        mobile.locator('[data-split] nav a[href="#agency"]').click()
        mobile.wait_for_function("document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent === 'Brand direction'")
        box = mobile.locator('[data-track="right"]').locator('..').bounding_box()
        mobile.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
        for name in ("Working build","Launch handoff"):
            mobile.mouse.wheel(0,24)
            try:
                mobile.wait_for_function("name => document.querySelector('[data-deliverable]:not([inert]) h3')?.textContent === name",arg=name,timeout=5000)
            except Exception as error:
                raise AssertionError((width,height,name)) from error
            mobile.wait_for_function("""() => Math.abs(document.querySelector('[data-deliverable-label][aria-current="step"]').getBoundingClientRect().x -
                document.querySelector('[data-deliverable-rule]').getBoundingClientRect().x) < 2""")
            assert mobile.locator('[data-deliverable]:not([inert])').evaluate("e => e.scrollHeight <= e.clientHeight + 1"), (width,height,name)
    mobile.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    verify(sys.argv[1].rstrip("/"),browser)
    browser.close()
print("Alternating panels, stable columns, reverse scroll, quote and inquiry actions, mobile and reduced motion passed.")
