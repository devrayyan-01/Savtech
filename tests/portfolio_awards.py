"""Exercise the standalone portfolio scroll and its static alternatives.

Run against a current dev or production preview: python tests/portfolio_awards.py http://localhost:4392
"""

import sys
from playwright.sync_api import sync_playwright


base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4392"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge", headless=True)
    desktop = browser.new_page(viewport={"width": 1440, "height": 900})
    desktop.goto(f"{base}/portfolio", wait_until="load")
    stage = desktop.get_by_role("region", name="Portfolio image sequence")
    desktop.wait_for_function("document.querySelector('main section[data-motion-ready]') !== null")
    frames = stage.locator("a[data-project]")
    directory = desktop.get_by_role("region", name="All projects")
    links = directory.locator("ol a")
    assert frames.count() == links.count() == 12
    assert len(set(links.evaluate_all("els => els.map(el => el.getAttribute('href'))"))) == 12
    assert frames.evaluate_all("els => els.every(el => el.querySelector('img') && el.querySelector('strong') && el.href)")
    assert frames.last.bounding_box()["y"] > 900, "Later frames must begin below the stage"

    positions = []
    for fraction in (0.02, 0.07, 0.13):
        desktop.evaluate("fraction => { const stage = document.querySelector('main section[data-motion-ready]'); const spacer = stage.parentElement; scrollTo(0, spacer.getBoundingClientRect().top + scrollY + (spacer.offsetHeight - stage.offsetHeight) * fraction); }", fraction)
        desktop.wait_for_timeout(120)
        positions.append(frames.first.evaluate("el => el.getBoundingClientRect().top"))
    assert positions[0] > positions[1] > positions[2], "Frames must rise with scroll"
    desktop.wait_for_function("document.documentElement.dataset.intro !== 'open' && document.documentElement.dataset.intro !== 'closing'")
    assert frames.first.evaluate("el => { const r = el.getBoundingClientRect(); const hit = document.elementFromPoint((r.left+r.right)/2, (r.top+r.bottom)/2); return hit?.closest('a') === el; }"), "Visible frame must be directly clickable"
    desktop.evaluate("() => { const stage = document.querySelector('main section[data-motion-ready]'); const spacer = stage.parentElement; scrollTo(0, spacer.getBoundingClientRect().top + scrollY + (spacer.offsetHeight - stage.offsetHeight) * .02); }")
    desktop.wait_for_timeout(120)
    assert abs(frames.first.evaluate("el => el.getBoundingClientRect().top") - positions[0]) < 8, "Reverse scroll must restore the frame"
    assert stage.evaluate("el => getComputedStyle(el).overflow === 'hidden'")
    # Each project must have a reading position where its entire frame is on
    # screen and another project's artwork does not intercept its link.
    reachable = stage.evaluate("""async el => {
        const frames = [...el.querySelectorAll('a[data-project]')];
        const spacer = el.parentElement;
        const start = scrollY + spacer.getBoundingClientRect().top;
        const travel = spacer.offsetHeight - el.offsetHeight;
        const reached = new Set();
        for (let step = 0; step <= 60; step++) {
            scrollTo({top:start + travel * step / 60, behavior:'instant'});
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            for (const frame of frames) {
                const r = frame.getBoundingClientRect();
                if (r.left < 0 || r.right > innerWidth || r.top < 70 || r.bottom > innerHeight) continue;
                const center = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                if (center?.closest('a') === frame) reached.add(frame.pathname);
            }
        }
        return [...reached];
    }""")
    assert set(reachable) == set(links.evaluate_all("els => els.map(el => el.pathname)")), reachable
    for path in reachable:
        assert desktop.request.get(base + path).ok, path
    desktop.evaluate("() => { const stage = document.querySelector('main section[data-motion-ready]'); const spacer = stage.parentElement; scrollTo(0, spacer.getBoundingClientRect().top + scrollY + (spacer.offsetHeight - stage.offsetHeight) * .55); }")
    desktop.wait_for_timeout(120)
    desktop.screenshot(path=".local/portfolio-awards-check.jpg")

    reduced = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    reduced.goto(f"{base}/portfolio", wait_until="load")
    assert reduced.locator("main section[data-motion-ready]").count() == 0
    assert reduced.get_by_role("region", name="All projects").locator("ol a").count() == 12
    assert reduced.locator("main a[data-project]").first.is_visible()
    assert reduced.locator("main a[data-project]").first.get_attribute("tabindex") is None

    phone = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    phone.goto(f"{base}/portfolio", wait_until="load")
    assert phone.locator("main section[data-motion-ready]").count() == 0
    assert phone.get_by_role("region", name="All projects").locator("ol a").count() == 12
    assert phone.locator("main a[data-project]").first.is_visible()
    assert phone.locator("main a[data-project]").first.get_attribute("tabindex") is None
    phone.locator("main a[data-project]").nth(2).scroll_into_view_if_needed()
    phone.wait_for_function("document.documentElement.dataset.intro !== 'open' && document.documentElement.dataset.intro !== 'closing'")
    phone.wait_for_timeout(120)
    assert phone.locator("main a[data-project]").nth(2).evaluate("el => getComputedStyle(el).transform !== 'none'")
    phone.screenshot(path=".local/portfolio-awards-phone.jpg")

    no_script = browser.new_context(java_script_enabled=False)
    static = no_script.new_page()
    static.goto(f"{base}/portfolio", wait_until="load")
    assert static.get_by_role("region", name="All projects").locator("ol a").count() == 12
    assert static.locator("main a[data-project]").count() == 12
    assert static.locator("main a[data-project]").first.get_attribute("tabindex") is None
    no_script.close()
    browser.close()

print("Portfolio Awards: 12 destinations, scroll/reverse, reduced motion, touch and no-script passed")
