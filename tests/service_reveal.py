"""Exercise individual service gestures, complete title clearance, and the synchronized light."""
import sys
from playwright.sync_api import sync_playwright


def verify(browser, base, width, height):
    page = browser.new_page(viewport={"width": width, "height": height},has_touch=width <= 400)
    touch = page.context.new_cdp_session(page) if width <= 400 else None
    page.goto(base + "/#services")
    section = page.locator("#services")
    scene = section.locator("[data-service-mark]")
    scene.wait_for(state="visible")
    page.evaluate("document.fonts.ready")
    names = section.locator("dt").all_text_contents()
    descriptions = section.locator("dd").all_text_contents()
    lane = scene.locator("[data-side]")
    caption = scene.locator("p")
    assert len(names) == 8
    section.evaluate("e => e.scrollIntoView({behavior:'instant'})")
    page.mouse.move(width * .6, height * .55)

    def gesture(direction):
        if width > 400:
            page.mouse.wheel(0, direction * 13)
        else:
            for kind,y in (("touchStart",300),("touchMove",300-28*direction),("touchEnd",0)):
                touch.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[{"x":120,"y":y}] if y else []})

    def check(stop):
        visible = stop % 2 == 1
        index = min(stop // 2, len(names)-1)
        expected_glow = .56 if visible else 0
        page.wait_for_function("""([opacity,label,shown]) => {
            const scene = document.querySelector('[data-service-mark]');
            const span = scene.querySelector('[data-side] span');
            return Math.abs(Number(getComputedStyle(scene.querySelector('img')).opacity)-opacity)<.00001
                && span.textContent === label && Number(getComputedStyle(scene.querySelector('p')).opacity) === Number(shown)
                && (shown ? Math.abs(new DOMMatrix(getComputedStyle(span).transform).m41)<.1
                          : Math.abs(new DOMMatrix(getComputedStyle(span).transform).m41)>=span.offsetWidth-.5);
        }""", arg=[expected_glow,names[index],visible], timeout=4500)
        if not visible:
            return
        assert lane.get_attribute("data-side") == ("right" if index % 2 == 0 else "left")
        assert caption.inner_text() == descriptions[index]
        layout = lane.evaluate("""e => {
            const range = document.createRange();
            range.selectNodeContents(e.firstElementChild);
            const text = range.getBoundingClientRect();
            const mark = e.previousElementSibling.getBoundingClientRect();
            const caption = e.nextElementSibling.getBoundingClientRect();
            return {clearance: Math.max(mark.left-text.right, text.left-mark.right,
                mark.top-text.bottom, text.top-mark.bottom),
                fits: text.left >= 0 && text.right <= innerWidth &&
                text.top >= e.parentElement.getBoundingClientRect().top &&
                text.bottom < caption.top};
        }""")
        assert layout["clearance"] >= 5 and layout["fits"], (width,height,names[index],layout)

    check(0)
    for stop in range(1,2*len(names)+1):
        gesture(1)
        check(stop)
    if width == 1440:
        at_end = page.evaluate("scrollY")
        page.wait_for_timeout(175)
        gesture(1)
        page.wait_for_function("y => scrollY > y",arg=at_end)
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})",at_end)
    gesture(-1)
    check(2*len(names)-1)
    # Native scrollbar or keyboard movement between stops must also produce a settled title.
    section.evaluate("""e => {
        const rect = e.getBoundingClientRect();
        const start = scrollY + rect.top - parseFloat(getComputedStyle(e).scrollMarginTop);
        const end = scrollY + rect.bottom - innerHeight;
        scrollTo({top:start + (end-start)*3.29/16,behavior:'instant'});
    }""")
    check(3)
    if width == 1440:
        # Two deliberate gestures arriving before the first exit has finished.
        gesture(1)
        page.wait_for_timeout(200)
        gesture(1)
        check(5)
    page.emulate_media(reduced_motion="reduce")
    scene.wait_for(state="hidden")
    assert section.locator("dl").bounding_box()["height"] > 200
    assert section.locator("dt:visible").count() == len(names)
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for width,height in ((1440,850),(768,600),(740,390),(390,850),(320,568)):
        verify(browser, sys.argv[1].rstrip("/"), width, height)
    page = browser.new_page(viewport={"width":1280,"height":800})
    for path, target in (("/products/sav-live","[data-segment]"),("/services-preview/chapters","[data-artwork]")):
        page.goto(sys.argv[1].rstrip("/") + path)
        item = page.locator(target).first
        item.evaluate("""e => scrollTo({top:scrollY+e.getBoundingClientRect().top-innerHeight*.7,
            behavior:'instant'})""")
        page.wait_for_function("""selector => {
            const node = document.querySelector(selector);
            return selector === '[data-segment]'
                ? new DOMMatrix(getComputedStyle(node).transform).m22 >= .999
                : node.closest('[data-chapter]').dataset.phase === '2';
        }""",arg=target)
    page.close()
    browser.close()
print("All eight service names, alternating exits, synchronized glow, reverse gestures and reduced motion passed at five viewport sizes.")
