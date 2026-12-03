"""Exercise the centered service mark and the order of its reveal, hold and exit."""
import sys
from playwright.sync_api import sync_playwright


def verify(browser, base, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    page.goto(base + "/#services")
    section = page.locator("#services")
    scene = section.locator("[data-service-mark]")
    scene.wait_for(state="visible")
    page.evaluate("document.fonts.ready")
    names = section.locator("dt").all_text_contents()
    descriptions = section.locator("dd").all_text_contents()
    lane = scene.locator("[data-side]")
    caption = scene.locator("p")
    assert len(names) == 8 and section.locator("[data-panel], [data-artwork]").count() == 0
    start, end = section.evaluate("""e => {
        const {top, bottom} = e.getBoundingClientRect();
        return [top + scrollY - .28 * innerHeight, bottom + scrollY - innerHeight];
    }""")

    def seek(index, phase):
        y = start + (end - start) * (index + phase) / len(names)
        page.evaluate("""async y => {
            scrollTo({top:y,behavior:'instant'});
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }""", y)

    for index in [*range(len(names)), *reversed(range(len(names)-1))]:
        sign = 1 if index % 2 == 0 else -1
        for phase in (.16, .285, .55, .91):
            seek(index, phase)
            assert lane.inner_text() == names[index]
            assert lane.get_attribute("data-side") == ("right" if sign == 1 else "left")
            shift = lane.locator("span").evaluate("e => new DOMMatrix(getComputedStyle(e).transform).m41")
            opacity = caption.evaluate("e => Number(getComputedStyle(e).opacity)")
            if phase == .16:
                assert sign * shift < -1 and opacity == 0
            elif phase == .91:
                assert sign * shift > 1 and opacity == 0
            else:
                assert abs(shift) < 1 and opacity == (1 if phase == .55 else 0)
                assert caption.inner_text() == descriptions[index]
                assert lane.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    page.emulate_media(reduced_motion="reduce")
    scene.wait_for(state="hidden")
    assert section.locator("dl").bounding_box()["height"] > 200
    assert section.locator("dt:visible").count() == len(names)
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for width in (1440,390):
        verify(browser, sys.argv[1].rstrip("/"), width)
    browser.close()
print("All eight services passed entry, delayed context, outward exit and reverse scroll on desktop and mobile.")
