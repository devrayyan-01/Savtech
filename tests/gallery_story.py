"""Check homepage product stops, navigation, and static fallbacks."""

import sys
from playwright.sync_api import sync_playwright


url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4390"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(url, wait_until="load")
    gallery = page.locator("#work")
    page.wait_for_function("document.querySelector('#work')?.dataset.ready === 'true'")
    assert gallery.locator("[data-moment-state]").count() == 0, "A dashboard played below the fold"
    page.evaluate("""() => {
        window.playedMoments = [];
        document.addEventListener('animationstart', event => {
            if (event.target.closest('[data-moment-bounds]'))
                window.playedMoments.push(event.target.closest('[data-product]').dataset.product);
        });
    }""")
    # Warm the first neighboring project with the same responsive image used on /portfolio.
    page.wait_for_function("""() => performance.getEntriesByType('resource').some(resource =>
        new URL(resource.name).pathname.endsWith('/brand-work-study.webp'))""")
    intro_link = page.locator(".bridge a")
    assert intro_link.get_attribute("href") == "#work", "Homepage introduction skipped the S spiral"
    intro_link.click()
    page.wait_for_url("**/#work")
    assert page.locator("main a[data-project]").count() == 0
    assert gallery.get_by_role("heading", name="Our Products").count() == 1
    assert gallery.locator("[data-product]").count() == 6
    assert gallery.locator("[data-product] img[src]").count() == 6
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
    assert gallery.get_by_role("link", name="Explore more").get_attribute("href") == "/portfolio"
    assert gallery.evaluate("el => getComputedStyle(el.querySelector('[data-story-frame]')).position") == "sticky"

    travel = gallery.evaluate("el => el.offsetHeight - innerHeight")
    top = gallery.evaluate("el => el.getBoundingClientRect().top + scrollY")
    ids = gallery.locator("[data-product]").evaluate_all("els => els.map(el => el.dataset.product)")
    assert ids == ["trivio", "sav-live", "erp", "vision", "candidate-sourcing", "backlink-automation"]
    assert gallery.locator('article a[href^="/products/"]').count() == len(ids)
    for index, entry_id in enumerate(ids):
        page.evaluate("y => scrollTo({top:y,behavior:'instant'})", top + travel * index / (len(ids) - 1))
        page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=entry_id)
        assert gallery.locator("[data-product][data-active='true']").count() == 1
        assert gallery.locator(f"[data-product='{entry_id}'] a").is_visible()
        card = gallery.locator(f"[data-product='{entry_id}']")
        card.locator('[data-moment-bounds]').wait_for()
        page.wait_for_function("id => document.querySelector('[data-product='+id+']').dataset.momentState === 'complete'", arg=entry_id, timeout=6000)
        assert card.locator("[data-moment-bounds]").evaluate("""el => {
            const image = el.closest('[data-product]').querySelector('picture img');
            const r = image.getBoundingClientRect(), b = el.getBoundingClientRect();
            const scale = Math.min(r.width/image.naturalWidth, r.height/image.naturalHeight);
            return Math.abs(b.width-image.naturalWidth*scale)<2 && Math.abs(b.height-image.naturalHeight*scale)<2
                && Math.abs((b.left+b.right)-(r.left+r.right))<3 && Math.abs((b.top+b.bottom)-(r.top+r.bottom))<3;
        }"""), entry_id

    played = page.evaluate("window.playedMoments.slice()")
    assert set(played) == set(ids), "Each of the six products must show its own animation"
    gallery.get_by_role("button", name="Previous product").click()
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
    for index in range(len(ids)):
        gallery.evaluate("(el,i) => scrollTo({top:scrollY+el.getBoundingClientRect().top+(el.offsetHeight-innerHeight)*i/(el.querySelectorAll('[data-product]').length-1),behavior:'instant'})", index)
        page.wait_for_function("id => document.querySelector('#work').dataset.activeProduct === id", arg=ids[index])
        assert gallery.locator("[data-product][data-active='true'] a").is_visible()
        assert gallery.locator("[data-product][data-active='true']").get_attribute("data-moment-state") == "complete", "Revisiting a product replayed its moment"

    page.emulate_media(reduced_motion="reduce")
    assert page.evaluate("window.playedMoments") == played, "An already seen moment replayed"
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
        gallery.get_by_role("button", name="Previous product").click()
        gallery.get_by_role("button", name="Next product").click()
        active = gallery.locator("[data-product][aria-hidden=false]")
        assert active.count() == 1 and active.locator("a").is_visible()
        assert active.locator("picture img").is_visible()

    gallery.get_by_role("link", name="Explore more").click()
    page.wait_for_url("**/portfolio")
    page.locator("a[data-project]").first.wait_for()
    project_paths = page.locator("a[data-project]").evaluate_all("els => els.map(el => el.pathname)")
    assert len(set(project_paths)) == 12
    assert sum(path.startswith("/products/") for path in project_paths) == 6
    assert sum(path.startswith("/portfolio/") for path in project_paths) == 6

    direct = page.request.get(url + "/portfolio")
    assert direct.ok and direct.headers.get("x-nextjs-cache") == "HIT"
    filtered = page.request.get(url + "/portfolio?service=Web%20Development")
    assert filtered.ok and '/products/sav-live' in filtered.text()

    # Even a delayed route response must not block opening the image gallery from the header.
    instant = browser.new_page(viewport={"width":390, "height":844})
    delayed = []
    hold_route = True
    instant.route("**/portfolio?*rsc=*", lambda request: delayed.append(request) if hold_route else request.continue_())
    instant.goto(url, wait_until="domcontentloaded")
    instant.wait_for_function("document.querySelector('#work')?.dataset.ready && !document.documentElement.dataset.intro")
    instant.get_by_role("button", name="Menu", exact=True).click()
    instant.get_by_role("navigation", name="Main").get_by_role("link", name="Portfolio").evaluate("link => link.click()")
    instant.locator('a[data-project][href="/products/trivio"]').wait_for(timeout=1500)
    assert delayed
    hold_route = False
    for request in delayed:
        request.continue_()
    instant.wait_for_url("**/portfolio")
    instant.close()

    static = browser.new_page(java_script_enabled=False)
    static.goto(url + "/#work")
    assert static.locator("#work [data-product]").count() == 6
    assert static.locator("#work [data-product] a:visible").count() == 6
    assert static.locator("#work button:visible").count() == 0
    browser.close()
