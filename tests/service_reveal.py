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
    page.wait_for_function("document.querySelector('#work')?.dataset.ready && !document.documentElement.dataset.intro")
    page.evaluate("document.fonts.ready")
    names = section.locator("dt").all_text_contents()
    descriptions = section.locator("dd").evaluate_all("items => items.map(e => e.firstChild.textContent.trim())")
    lane = scene.locator("[data-side]")
    caption = scene.locator("p")
    assert scene.locator("svg [pathLength]").count() == 0, "The service mark should have no moving edge traces"
    assert scene.get_by_role("link").count() == 0
    browse = section.get_by_role("button", name="Browse all services")
    button = browse.bounding_box()
    heading = section.get_by_role("heading", name="Services.").bounding_box()
    assert button["height"] >= 44 and button["x"] >= heading["x"] + heading["width"] - 1
    assert button["x"] + button["width"] <= width
    work_paths = (
        "/portfolio/studio-website", "/portfolio/mobile-booking",
        "/portfolio/object-store", "/portfolio/morrow-identity",
        "/products/erp", "/portfolio/appointment-journey",
        "/products/vision", "/portfolio/release-pipeline",
        "#project-intake", "#project-intake",
    )
    assert len(names) == 10
    section.evaluate("e => e.scrollIntoView({behavior:'instant'})")
    page.mouse.move(width * .6, height * .55)

    def gesture(direction):
        if width > 400:
            page.mouse.wheel(0, direction * 13)
        else:
            for kind,y in (("touchStart",300),("touchMove",300-28*direction),("touchEnd",0)):
                touch.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[{"x":120,"y":y}] if y else []})

    def check(stop):
        visible = 1 <= stop <= len(names)
        index = max(0, min(stop - 1, len(names)-1))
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
        assert caption.evaluate("""el => {
            const box = el.getBoundingClientRect();
            const mark = el.parentElement.querySelector('img').getBoundingClientRect();
            return Math.abs(box.left + box.width / 2 - mark.left - mark.width / 2) < 1 &&
                getComputedStyle(el).textAlign === 'center';
        }""")
        assert lane.get_attribute("aria-hidden") is None
        assert section.locator("dl").get_attribute("inert") is not None
        assert lane.get_attribute("data-side") == ("right" if index % 2 == 0 else "left")
        assert " ".join(caption.inner_text().split()) == descriptions[index]
        lines = caption.locator("[data-caption-line]")
        assert lines.count() >= 1
        assert lines.evaluate_all("""lines => lines.every((line, i) =>
            Math.abs(parseFloat(getComputedStyle(line).transitionDelay) - i * .03) < .001)""")
        page.wait_for_function("""el => [...el.querySelectorAll('[data-caption-line]')].every(line =>
            Math.abs(new DOMMatrix(getComputedStyle(line).transform).m42) < .1)""", arg=caption.element_handle())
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
    for stop in range(1,len(names)+2):
        gesture(1)
        check(stop)
    if width == 1440:
        at_end = page.evaluate("scrollY")
        page.wait_for_timeout(175)
        gesture(1)
        page.wait_for_function("y => scrollY > y",arg=at_end)
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})",at_end)
    gesture(-1)
    check(len(names))
    # Native scrollbar or keyboard movement between stops must also produce a settled title.
    section.evaluate("""e => {
        const rect = e.getBoundingClientRect();
        const start = scrollY + rect.top - parseFloat(getComputedStyle(e).scrollMarginTop);
        const end = scrollY + rect.bottom - innerHeight;
        scrollTo({top:start + (end-start)*3.29/(e.querySelectorAll('dt').length+1),behavior:'instant'});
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
    assert section.locator("dl").get_attribute("inert") is None
    assert section.locator("dl a").count() == len(names)
    assert [link.get_attribute("href") for link in section.locator("dl a").all()] == list(work_paths)
    assert section.locator("dt a").all_text_contents() == names
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for width,height in ((1440,850),(768,600),(740,390),(390,850),(320,568)):
        verify(browser, sys.argv[1].rstrip("/"), width, height)
    page = browser.new_page(viewport={"width":1280,"height":800})
    page.goto(sys.argv[1].rstrip("/") + "/#services")
    browse = page.get_by_role("button", name="Browse all services")
    browse.wait_for(state="visible")
    browse.focus()
    page.keyboard.press("Enter")
    assert page.locator("#services dl a:visible").count() == 10
    assert page.evaluate("document.activeElement.getAttribute('href')") == "/portfolio/studio-website"
    for service in ("E-book Design", "Animation & Motion Graphics"):
        page.locator("#service-directory").get_by_role("link", name=service, exact=True).click()
        planner = page.get_by_role("dialog")
        assert planner.locator('select[name="service"]').input_value() == service
        page.keyboard.press("Escape")
    first = page.locator("#service-directory dt").first
    assert 0 < first.bounding_box()["y"] < 480
    first.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
    for image in page.locator("#service-directory img").all():
        image.scroll_into_view_if_needed()
        image.evaluate("el => el.decode()")
    page.get_by_role("button", name="Back to animation").click()
    browse.wait_for(state="visible")
    assert browse.evaluate("el => document.activeElement === el")
    assert page.locator("#service-directory").get_attribute("inert") is not None
    page.close()
    no_script = browser.new_context(java_script_enabled=False)
    page = no_script.new_page()
    page.goto(sys.argv[1].rstrip("/") + "/#services")
    assert page.locator("#services dl a:visible").count() == 10
    assert page.locator("#services [data-service-mark]:visible").count() == 0
    no_script.close()
    designs = ("morrow-identity", "object-store", "mobile-booking", "studio-website", "appointment-journey", "release-pipeline")
    products = ("trivio", "erp", "vision", "sav-live", "candidate-sourcing", "backlink-automation")
    timelines = [(f"/portfolio/{slug}", ("details-heading", "design-heading")) for slug in designs]
    timelines.extend((f"/products/{slug}", ("workflow-title",)) for slug in products)
    for width in (390, 1440):
        page = browser.new_page(viewport={"width":width,"height":800})
        for path, headings in timelines:
            page.goto(sys.argv[1].rstrip("/") + path)
            for heading in headings:
                timeline = page.locator(f"section[aria-labelledby='{heading}']")
                nodes = timeline.locator("[data-node]")
                segments = timeline.locator("[data-segment]")
                assert nodes.count() >= 2 and segments.count() == nodes.count() - 1
                segment = segments.first
                for progress in (.48, .9, .18):
                    segment.evaluate("""(el,p) => {
                        const track = el.parentElement.getBoundingClientRect();
                        scrollTo({top:scrollY+track.top+track.height*p-innerHeight*.72,behavior:'instant'});
                    }""", progress)
                    page.wait_for_function("""([el,p]) =>
                        Math.abs(new DOMMatrix(getComputedStyle(el).transform).m22-p)<.06
                    """,arg=[segment.element_handle(), progress])
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_function("Array.from(document.querySelectorAll('[data-segment]')).every(el=>getComputedStyle(el).transform==='none')")
        page.close()
    page = browser.new_page(viewport={"width":1280,"height":800})
    page.goto(sys.argv[1].rstrip("/") + "/services-preview/chapters")
    assert page.locator('[data-chapter]').count() == 10
    assert page.locator('[data-chapter]').last.locator('h3').inner_text() == 'Explain it in motion.'
    item = page.locator("[data-artwork]").first
    item.evaluate("""e => scrollTo({top:scrollY+e.getBoundingClientRect().top-innerHeight*.7,
        behavior:'instant'})""")
    page.wait_for_function("document.querySelector('[data-artwork]').closest('[data-chapter]').dataset.phase === '2'")
    page.close()
    browser.close()
print("Ten services at five viewport sizes, directory navigation, and scroll-linked dots across twelve project pages passed.")
