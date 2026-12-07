"""Check homepage portfolio stops, navigation, and static fallbacks."""

import sys
from playwright.sync_api import sync_playwright


url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4390"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(url, wait_until="load")
    gallery = page.locator("#work")
    page.wait_for_function("document.querySelector('#work')?.dataset.ready === 'true'")
    intro_link = page.locator(".bridge a")
    assert intro_link.get_attribute("href") == "#work", "Homepage introduction skipped the S spiral"
    intro_link.click()
    page.wait_for_url("**/#work")
    assert page.get_by_role("group", name="Project previews").count() == 0
    assert gallery.get_by_role("heading", name="Our Portfolio").count() == 1
    assert gallery.locator("[data-product]").count() == 10
    assert gallery.locator("[data-product] img[src]").count() >= 10
    mark = gallery.locator("img[src='/assets/mark.svg']")
    assert mark.count() == 1
    assert "drop-shadow" in mark.evaluate("el => getComputedStyle(el).filter")
    core = mark.locator("..")
    dots = core.locator("i")
    assert dots.count() == 3
    core.scroll_into_view_if_needed()
    before = dots.evaluate_all("els => els.map(el => getComputedStyle(el).transform)")
    page.wait_for_function("""before => [...document.querySelector('#work img[src$="mark.svg"]').parentElement.querySelectorAll('i')]
        .every((dot, i) => getComputedStyle(dot).transform !== before[i])""", arg=before)
    assert mark.evaluate("el => el.getAnimations().length") == 0
    assert gallery.get_by_role("link", name="Explore all work").get_attribute("href") == "/portfolio"
    assert gallery.evaluate("el => getComputedStyle(el.querySelector('[data-story-frame]')).position") == "sticky"

    travel = gallery.evaluate("el => el.offsetHeight - innerHeight")
    top = gallery.evaluate("el => el.getBoundingClientRect().top + scrollY")
    ids = gallery.locator("[data-product]").evaluate_all("els => els.map(el => el.dataset.product)")
    assert len(set(gallery.locator("[data-product]").evaluate_all("els => els.map(el => el.dataset.service)"))) == 8
    for index, entry_id in enumerate(ids):
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + travel * index / (len(ids) - 1))
        page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=entry_id)
        assert gallery.locator("[data-product][data-active='true']").count() == 1
        assert gallery.locator(f"[data-product='{entry_id}'] a").is_visible()

    gallery.get_by_role("button", name="Previous work").click()
    page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[-2])
    gallery.locator("[data-product][data-active='true'] a").focus()
    page.keyboard.press("ArrowLeft")
    page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[-3])
    page.wait_for_timeout(900)
    page.mouse.move(800, 450)
    page.mouse.wheel(0, 100)
    page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[-2])
    page.wait_for_timeout(900)
    page.mouse.move(900, 450)
    page.mouse.down()
    page.mouse.move(600, 450, steps=8)
    page.mouse.up()
    page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[-1])

    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(250)
    assert gallery.locator("[data-story-frame]").evaluate("el => getComputedStyle(el).position") == "sticky"
    for index in (0, 4, 9):
        gallery.evaluate("(el,i) => scrollTo({top:scrollY+el.getBoundingClientRect().top+(el.offsetHeight-innerHeight)*i/9,behavior:'instant'})", index)
        page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[index])
        assert gallery.locator("[data-product][data-active='true'] a").is_visible()

    page.emulate_media(reduced_motion="reduce")
    page.locator("#work[data-motion=off]").wait_for()
    assert dots.evaluate_all("els => els.every(el => getComputedStyle(el).animationName === 'none')")
    for width, height, motion in [(390, 844, "reduce"), (320, 568, "no-preference"), (1366, 550, "no-preference"), (740, 390, "no-preference")]:
        page.close()
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion=motion)
        page.goto(url + "/#work", wait_until="load")
        gallery = page.locator("#work")
        mark = gallery.locator("img[src='/assets/mark.svg']")
        expected_mode = "off" if motion == "reduce" else "on"
        page.locator(f"#work[data-motion={expected_mode}]").wait_for()
        page.wait_for_function("!document.documentElement.dataset.intro")
        assert mark.is_visible(), "The homepage S disappeared in the compact or reduced-motion layout"
        frame = gallery.locator("[data-story-frame]")
        if motion == "reduce":
            assert frame.evaluate("el => getComputedStyle(el).position") != "sticky"
            gallery.get_by_role("button", name="Enable homepage motion").click(timeout=1500)
        assert page.locator("#services[data-animated]").count() == 1
        assert page.locator("section[data-split]").count() == 1
        assert frame.evaluate("el => getComputedStyle(el).position") == "sticky"
        gallery.evaluate("e => e.scrollIntoView({block:'start', behavior:'instant'})")
        page.wait_for_function("document.querySelector('#work').dataset.activeProduct === 'trivio'")
        page.mouse.move(width * .55, height * .58)
        incoming = gallery.locator("[data-product]").nth(1)
        page.mouse.wheel(0, 100)
        incoming.evaluate("""e => new Promise((resolve,reject) => {
            const samples = new Set(), start = performance.now();
            function sample() {
                samples.add(getComputedStyle(e.querySelector('picture').parentElement.parentElement).transform);
                if (samples.size >= 3) return resolve();
                if (performance.now() - start > 2400) return reject(Error('Preview did not travel between projects'));
                requestAnimationFrame(sample);
            }
            sample();
        })""")
        page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[1])
        page.wait_for_function("""id => Math.abs(parseFloat(document.querySelector(
            '#work [data-product="' + id + '"]').style.getPropertyValue('--orbit-x'))) < .15""", arg=ids[1])
        spacing = incoming.evaluate("""card => {
            const frame = card.querySelector('picture').parentElement;
            const copy = card.firstElementChild.getBoundingClientRect();
            const logo = card.parentElement.querySelector('img').getBoundingClientRect();
            const overlaps = rect => copy.left < rect.right && copy.right > rect.left &&
                copy.top < rect.bottom && copy.bottom > rect.top;
            return !overlaps(logo) && !overlaps(frame.getBoundingClientRect()) &&
                [...frame.firstElementChild.children].every(label => label.scrollWidth <= label.clientWidth + 1);
        }""")
        assert spacing, (width, height, "The project text, frame labels and orbit must each have space")
        if motion == "reduce":
            gallery.get_by_role("button", name="Disable homepage motion").click()
        gallery.get_by_role("button", name="Previous work").click()
        gallery.get_by_role("button", name="Next work").click()
        active = gallery.locator("[data-product][aria-hidden=false]")
        assert active.count() == 1 and active.locator("a").is_visible()
        assert active.locator("picture img").is_visible()

    static = browser.new_page(java_script_enabled=False)
    static.goto(url + "/#work")
    assert static.locator("#work [data-product]").count() == 10
    assert static.locator("#work [data-product] a:visible").count() == 10
    assert static.locator("#work button:visible").count() == 0
    browser.close()
