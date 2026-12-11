"""Exercise the service lane, accessible directory, and detail timelines."""
import sys
from playwright.sync_api import sync_playwright


def verify_attitude(browser, base, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    page.goto(base + "/#services")
    section = page.locator("#services")
    scene = section.locator("[data-service-scene]")
    scene.wait_for(state="visible")
    page.wait_for_function("document.querySelector('#work')?.dataset.ready && !document.documentElement.dataset.intro")
    cards = scene.locator("[data-service-card]")
    directory = section.locator("#service-directory")
    assert cards.count() == 8
    assert directory.get_attribute("inert") is not None
    assert scene.locator("div[aria-hidden='true'] > span").count() == 2
    expected = (
        "/portfolio/studio-website", "/portfolio/mobile-booking",
        "/portfolio/object-store", "/portfolio/morrow-identity",
        "/products/erp", "/portfolio/appointment-journey",
        "/products/vision", "/portfolio/release-pipeline",
    )
    assert [a.get_attribute("href") for a in cards.locator("a").all()] == list(expected)
    assert [a.text_content().strip() for a in cards.locator("h3").all()] == [name.strip() for name in directory.locator("dt").all_text_contents()]
    assert [p.text_content().strip() for p in cards.locator("p").all()][::2] == [f"SERVICE NO. {i:02}" for i in range(1, 9)]
    assert [p.text_content().strip() for p in cards.locator("p").all()][1::2] == [name.strip() for name in directory.locator("dd").evaluate_all("items => items.map(e => e.firstChild.textContent)")]
    section.evaluate("e => e.scrollIntoView({behavior:'instant'})")
    page.wait_for_timeout(80)
    dims = section.evaluate("""e => {
      const lane=e.querySelector('[data-service-lane]');
      const rect=e.getBoundingClientRect();
      const start=scrollY+rect.top-parseFloat(getComputedStyle(e).scrollMarginTop);
      const end=scrollY+rect.bottom-innerHeight;
      return {start,end,laneWidth:lane.scrollWidth};
    }""")
    assert dims["end"] > dims["start"] + width * 3
    assert dims["laneWidth"] > width * 2
    for progress in (0, .15, .5, .85, 1):
        page.evaluate("([d,p]) => scrollTo({top:d.start+(d.end-d.start)*p,behavior:'instant'})", [dims, progress])
        page.wait_for_function("""p => Math.abs(
          document.querySelector('#services [data-service-lane]').getBoundingClientRect().left -
          (innerWidth-(innerWidth+document.querySelector('#services [data-service-lane]').scrollWidth)*p)
        ) < 4""", arg=progress)
        if progress == .5:
            assert float(section.evaluate("e => parseFloat(e.style.getPropertyValue('--word-fill'))")) == 100
            assert abs(scene.bounding_box()["y"] - 61.6) < 3
        visible = cards.evaluate_all("""items => items.filter(e => {
          const r=e.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;
        }).length""")
        if progress not in (0, 1):
            assert visible >= 1, (width, height, progress)
    page.evaluate("d => scrollTo({top:d.start,behavior:'instant'})", dims)
    page.mouse.wheel(0, 640)
    page.wait_for_function("""() => [...document.querySelectorAll('#services [data-service-card]')]
      .some(e => new DOMMatrix(getComputedStyle(e).transform).a < .99)""")
    page.wait_for_function("""() => [...document.querySelectorAll('#services [data-service-card]')]
      .every(e => Math.abs(new DOMMatrix(getComputedStyle(e).transform).a-1)<.01)""", timeout=2500)
    page.emulate_media(reduced_motion="reduce")
    scene.wait_for(state="hidden")
    assert directory.get_attribute("inert") is None
    assert directory.locator("a:visible").count() == 8
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for width,height in ((1440,850),(768,600),(740,390),(390,850),(320,568)):
        verify_attitude(browser, sys.argv[1].rstrip("/"), width, height)
    page = browser.new_page(viewport={"width":1280,"height":800})
    page.goto(sys.argv[1].rstrip("/") + "/#services")
    browse = page.get_by_role("button", name="Browse all services")
    browse.wait_for(state="visible")
    browse.focus()
    page.keyboard.press("Enter")
    assert page.locator("#services dl a:visible").count() == 8
    assert page.evaluate("document.activeElement.getAttribute('href')") == "/portfolio/studio-website"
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
    assert page.locator("#services dl a:visible").count() == 8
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
    item = page.locator("[data-artwork]").first
    item.evaluate("""e => scrollTo({top:scrollY+e.getBoundingClientRect().top-innerHeight*.7,
        behavior:'instant'})""")
    page.wait_for_function("document.querySelector('[data-artwork]').closest('[data-chapter]').dataset.phase === '2'")
    page.close()
    browser.close()
print("Eight scrolling services at five viewport sizes, directory navigation, and detail-page timelines passed.")
