"""Focused portfolio scroll check. Pass a running site URL as the first argument."""

import sys
from playwright.sync_api import sync_playwright


url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4390"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(url, wait_until="load")
    gallery = page.locator("#work")
    gallery.locator('[data-morph-path]').wait_for(state="attached")
    page.wait_for_function("document.querySelector('#work').dataset.ready === 'true'")
    assert gallery.locator("[data-product]").count() == 4
    assert gallery.locator("[data-morph-path]").count() == 1
    assert gallery.evaluate("el => getComputedStyle(el.querySelector('[data-story-frame]')).position") == "sticky"
    top = gallery.evaluate("el => el.getBoundingClientRect().top + scrollY")
    height = gallery.evaluate("el => el.offsetHeight - innerHeight")
    assert gallery.locator('[data-morph-label]').text_content() == "Trivio"
    assert gallery.locator('[data-product="trivio"]').evaluate("el=>Number(getComputedStyle(el).opacity)") < .05
    assert gallery.locator('[data-morph-label]').evaluate("el=>Number(getComputedStyle(el).opacity)") > .95
    page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + 2)
    page.mouse.move(800, 450)
    page.mouse.wheel(0, 60)
    def wait_for_dashboard(slug):
        page.wait_for_function("""slug => {
          const chapter = document.querySelector('#work [data-active="true"]');
          return chapter.dataset.product === slug && Number(getComputedStyle(chapter).opacity) > .99;
        }""", arg=slug, timeout=4000)
    wait_for_dashboard("trivio")
    page.wait_for_timeout(180)
    page.mouse.wheel(0, 45)
    for _ in range(10):
        page.wait_for_timeout(55)
        page.mouse.wheel(0, 3)
    wait_for_dashboard("sav-live")
    page.wait_for_timeout(350)
    page.mouse.wheel(0, 45)
    wait_for_dashboard("erp")
    page.wait_for_timeout(350)
    page.mouse.wheel(0, -45)
    wait_for_dashboard("sav-live")
    page.wait_for_timeout(350)
    paths = []
    for fraction, product in ((.02, "trivio"), (.27, "sav-live"), (.52, "erp"), (.77, "vision"), (.27, "sav-live")):
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + height * fraction)
        page.wait_for_function("slug => document.querySelector('#work').dataset.activeProduct === slug", arg=product)
        assert gallery.locator("[data-product][data-active='true']").count() == 1
        assert gallery.locator(f"[data-product='{product}'] img").is_visible()
        paths.append(gallery.locator("[data-morph-path]").get_attribute("d"))
    assert len(set(paths[:4])) == 4
    assert paths[1] == paths[4], "reverse scrolling should restore the same silhouette"
    page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + height * .375)
    page.wait_for_function("() => Number(getComputedStyle(document.querySelector('#project-track')).getPropertyValue('--shape-focus')) > .95")
    assert gallery.locator("[data-morph-path]").is_visible()
    assert gallery.locator("[data-morph-label]").is_visible()
    assert gallery.locator("[data-product][data-active='true']").evaluate("el => Number(getComputedStyle(el).opacity)") < .05
    page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + height * .27)
    page.wait_for_function("() => document.querySelector('#work').dataset.activeProduct === 'sav-live'")
    gallery.get_by_role("button", name="Next project").click()
    page.wait_for_function("() => document.querySelector('#work').dataset.activeProduct === 'erp'")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("""() => document.querySelectorAll(
      '#work [data-product][aria-hidden="false"]').length === 4""")
    assert gallery.locator("[data-product][aria-hidden='false']").count() == 4
    assert gallery.locator("[data-product] img:visible").count() == 4
    fallback = browser.new_page(java_script_enabled=False)
    fallback.goto(url + "/#work")
    assert fallback.locator("#work").get_by_role("link").count() == 4
    assert fallback.locator("#work").get_by_role("button").count() == 0
    browser.close()
