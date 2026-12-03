"""Focused portfolio scroll check. Pass a running site URL as the first argument."""

import sys
from playwright.sync_api import sync_playwright


url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4390"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(url, wait_until="load")
    gallery = page.locator("#work")
    gallery.scroll_into_view_if_needed()
    assert gallery.locator("[data-story-beat]").count() == 4
    assert gallery.locator("[data-signal-dot]").count() == 4
    assert gallery.locator("a[href^='/products/']:not([aria-hidden])").count() == 4
    assert gallery.evaluate("el => getComputedStyle(el.querySelector('[data-story-frame]')).position") == "sticky"
    top = gallery.evaluate("el => el.getBoundingClientRect().top + scrollY")
    height = gallery.evaluate("el => el.offsetHeight - innerHeight")
    for fraction, product in ((0.18, "trivio"), (0.42, "sav-live"), (0.66, "erp"), (0.90, "vision")):
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + height * fraction)
        page.wait_for_function("slug => document.querySelector('#work').dataset.activeProduct === slug", arg=product)
        assert gallery.locator(f"[data-product='{product}']").first.is_visible()
    page.emulate_media(reduced_motion="reduce")
    assert gallery.locator("[data-story-beat]").count() == 4
    browser.close()
