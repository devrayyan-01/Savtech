"""Check the homepage content margins and the project form at responsive breakpoints."""
import sys
from playwright.sync_api import sync_playwright


def verify(page, width, height):
    page.set_viewport_size({"width": width, "height": height})
    page.evaluate("document.fonts.ready")
    layout = page.evaluate("""() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const intake = rect('#project-intake');
        const form = rect('#project-form');
        const question = rect('#project-question');
        const margins = ['.bridge', '#work h2', '#services h2', '#agency-information', 'footer.wrap']
            .map(selector => rect(selector).left);
        const frame = document.querySelector('#work [data-active=true] picture');
        return {
            gutter: intake.left, margins, formX: form.left - intake.left,
            fieldGap: form.top - question.bottom,
            columns: getComputedStyle(document.querySelector('#project-intake')).gridTemplateColumns.split(' ').length,
            overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth,
            frameInset: parseFloat(getComputedStyle(frame).paddingLeft),
            labelInset: parseFloat(getComputedStyle(frame.previousElementSibling).paddingLeft),
            frameRight: rect('#project-form').right - intake.right
        };
    }""")
    assert not layout["overflows"], (width, layout)
    assert all(abs(left - layout["gutter"]) < 1 for left in layout["margins"]), (width, layout)
    assert abs(layout["frameInset"] - layout["labelInset"]) < 1, (width, layout)
    assert layout["frameRight"] <= 1, (width, layout)
    if width < 768:
        assert layout["columns"] == 1 and abs(layout["formX"]) < 1 and layout["fieldGap"] >= 16, (width, layout)
    else:
        assert layout["columns"] == 2, (width, layout)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page(reduced_motion="reduce")
    page.goto(sys.argv[1].rstrip("/") + "/")
    page.wait_for_function("document.querySelector('#work')?.dataset.ready && !document.documentElement.dataset.intro")
    assert page.locator("#work [data-product] img[srcset]").count() == 6
    for size in [(320,568),(390,844),(740,390),(768,1024),(1440,900),(1920,1080)]:
        verify(page, *size)
    page.emulate_media(reduced_motion="no-preference")
    page.wait_for_selector("#work[data-motion=on]")
    for width,height in [(320,568),(390,844),(740,390),(844,390),(1024,600),(1280,600),(1366,550),(1440,900),(1920,720)]:
        page.set_viewport_size({"width":width,"height":height})
        gaps = page.locator("#work").evaluate("""section => {
            const heading = section.querySelector('h2').getBoundingClientRect();
            const footer = section.querySelector('[data-story-frame]').lastElementChild.getBoundingClientRect();
            return [...section.querySelectorAll('[data-product]')].map(card => {
                const copy = card.firstElementChild.getBoundingClientRect();
                return [card.dataset.product, copy.top - heading.bottom, footer.top - copy.bottom];
            });
        }""")
        for product,above,below in gaps:
            assert min(above,below) >= 15, (width,height,product,above,below)
    browser.close()
print("Homepage gutters, glass padding, form alignment and overflow passed at six sizes. All six product titles cleared the heading and footer at nine sizes.")
