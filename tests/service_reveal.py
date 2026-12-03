"""Verify the alternating Savtech mark on a running production preview."""
import sys
from playwright.sync_api import sync_playwright


def verify(browser, base, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    page.goto(base + "/#services")
    stage = page.locator("[data-service-mark]")
    stage.wait_for(state="visible")
    page.evaluate("document.fonts.ready")
    chapters = page.locator("#services [data-chapter]")
    starts = chapters.evaluate_all("""items => {
        const stage = document.querySelector('[data-service-mark]');
        const base = parseFloat(getComputedStyle(stage).top) + stage.offsetHeight;
        const start = items.map(el => el.getBoundingClientRect().top + scrollY - base);
        start[0] -= stage.offsetHeight;
        return [...start, items.at(-1).getBoundingClientRect().bottom + scrollY - base];
    }""")
    for i in [*range(8), *reversed(range(7))]:
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})", (starts[i] + starts[i+1]) / 2)
        lane = stage.locator("[data-lane]").nth(i)
        page.wait_for_function("""i => {
            const el = document.querySelectorAll('[data-lane]')[i];
            return !el.hidden && Math.abs(new DOMMatrix(getComputedStyle(el.firstChild).transform).m41)<1;
        }""",arg=i)
        assert stage.locator("[data-lane]:visible").count() == 1
        assert lane.get_attribute("data-lane") == ("lower-left" if i % 2 else "upper-right")
        assert lane.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
        assert stage.evaluate("e => Math.abs(e.getBoundingClientRect().top - parseFloat(getComputedStyle(e).top)) < 3")
    page.emulate_media(reduced_motion="reduce")
    stage.wait_for(state="hidden")
    assert chapters.count() == 8
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for width in (1440,390):
        verify(browser, sys.argv[1].rstrip("/"), width)
    browser.close()
print("Eight alternating service reveals, reverse scroll and reduced motion passed at both widths.")
