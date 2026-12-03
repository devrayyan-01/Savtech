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
    page.wait_for_function("Math.abs(document.querySelector('#agency').getBoundingClientRect().top - 80) < 3")
    if len(sys.argv) > 2:
        page.screenshot(path=sys.argv[2])
    page.mouse.move(860,410)
    for direction,i,j,stationary in [(1,0,1,intro),(1,1,1,detail),(1,1,2,intro),(1,2,2,detail),(-1,1,2,detail),(-1,1,1,intro)]:
        before = stationary.bounding_box()
        page.mouse.wheel(0, direction * 24)
        page.wait_for_function("""([i,j]) => {
            const chapters = [...document.querySelectorAll('[data-split] section')];
            return !chapters[i].querySelector('[data-intro]').inert && !chapters[j].querySelector('[data-detail]').inert;
        }""",arg=[i,j])
        assert stationary.evaluate("e => !e.getAnimations().length")
        for key in ("x","y"):
            assert abs(before[key] - stationary.bounding_box()[key]) < 2
        page.wait_for_function("!document.querySelector('[data-split]').getAnimations({subtree:true}).length",timeout=3000)
    page.locator('#primary-links a[href="/#pricing"]').click()
    page.get_by_role("button",name="Build my quote brief").click()
    assert page.get_by_role("dialog").is_visible()
    page.keyboard.press("Escape")
    # Reach Contact using a keyboard-activated link in the chapter index.
    intro.get_by_role("link",name="03 Contact us").focus()
    page.keyboard.press("Enter")
    page.get_by_role("button",name="Send an inquiry").click()
    assert page.get_by_role("dialog").locator('input[name="email"]').is_visible()
    page.keyboard.press("Escape")
    page.emulate_media(reduced_motion="reduce")
    book.wait_for(state="detached")
    assert page.locator("[data-detail]:visible").count() == 3
    page.close()
    mobile = browser.new_page(viewport={"width":390,"height":844})
    mobile.goto(base + "/#contact")
    assert mobile.locator("[data-split]").count() == 0
    mobile.get_by_role("button",name="Send an inquiry").click()
    assert mobile.get_by_role("dialog").is_visible()
    mobile.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    verify(sys.argv[1].rstrip("/"),browser)
    browser.close()
print("Alternating panels, stable columns, reverse scroll, quote and inquiry actions, mobile and reduced motion passed.")
