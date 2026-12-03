"""Savtech browser smoke. Build first, then run: python tests/browser_smoke.py.

By default this starts a separate local production server with inquiries in a
temporary directory. --url (or SAVTECH_SMOKE_URL) uses an existing preview;
submission is enabled only with --inquiry-dir for that preview's isolated store.
"""

import argparse
from contextlib import contextmanager
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import traceback
from uuid import uuid4
from urllib.error import URLError
from urllib.request import urlopen

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
LOCAL_TEMP = ROOT / ".local"
PRODUCTS = {
    "trivio": "Trivio",
    "sav-live": "Sav Live",
    "erp": "Sav Tech ERP",
    "vision": "Object Detection",
}


@contextmanager
def isolated_directory():
    LOCAL_TEMP.mkdir(exist_ok=True)
    directory = LOCAL_TEMP / f"savtech-browser-smoke-{uuid4().hex}"
    directory.mkdir()
    try:
        yield directory
    finally:
        if directory.resolve().parent != LOCAL_TEMP.resolve():
            raise RuntimeError("Refusing to remove a directory outside Savtech/.local")
        shutil.rmtree(directory)


def available_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def wait_for_server(url, process):
    deadline = time.monotonic() + 45
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError(f"Preview exited with code {process.returncode}")
        try:
            with urlopen(url, timeout=1) as response:
                if response.status == 200:
                    return
        except (OSError, URLError):
            time.sleep(0.25)
    raise TimeoutError(f"Preview did not become ready at {url}")


def screenshot(page, directory, name):
    if directory:
        page.screenshot(path=str(directory / f"{name}.png"), full_page=True)


def assert_no_horizontal_overflow(page, label):
    measured = page.evaluate("""() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth
    })""")
    assert measured["page"] <= measured["viewport"] + 2, (
        f"{label}: horizontal overflow {measured['page']}px > {measured['viewport']}px"
    )


def check_particle_hero(page):
    page.locator("html").evaluate("e => e.dataset.theme='dark'")
    canvas = page.locator("#sand")
    canvas.wait_for(state="visible")
    hero = page.locator(".hero").bounding_box()
    field = canvas.bounding_box()
    assert all(abs(hero[k] - field[k]) < 2 for k in ("x", "y", "width", "height")), "Grains must cover the whole hero"
    page.wait_for_selector('#sand[data-ready=true]')
    # Verify an actual pointer sweep reaches the renderer on the bright left shoulder.
    probe = """() => {
      const field=document.querySelector('#sand'), copy=document.createElement('canvas');
      copy.width=field.width; copy.height=field.height;
      const ctx=copy.getContext('2d'); ctx.drawImage(field,0,0);
      const x=Math.floor(copy.width*.33), y=Math.floor(copy.height*.42);
      const px=ctx.getImageData(x-65,y-65,130,130).data;
      let sum=0; for(let i=0;i<px.length;i+=4) sum+=px[i+1]*px[i+3]/65025;
      return sum;
    }"""
    idle = page.evaluate(probe)
    assert idle > 10, "Disk should be visible before interacting"
    x = field['x'] + field['width'] * .33
    y = field['y'] + field['height'] * .42
    page.mouse.move(x-100, y)
    page.mouse.move(x, y, steps=12)
    page.wait_for_function("""() => {
      const gl=document.querySelector('#sand').getContext('webgl'), p=gl.getParameter(gl.CURRENT_PROGRAM);
      const end=gl.getUniform(p,gl.getUniformLocation(p,'brush[0]'));
      const start=gl.getUniform(p,gl.getUniformLocation(p,'starts[0]'));
      return end[3]>0 && end[0]>start[0];
    }""")
    gl_hover = """() => {
      const gl=document.querySelector('#sand').getContext('webgl'), p=gl.getParameter(gl.CURRENT_PROGRAM);
      return gl.getUniform(p,gl.getUniformLocation(p,'hoverPoint'))[2];
    }"""
    # Keep the pointer still longer than the entire stroke trail.
    page.wait_for_timeout(900)
    assert page.evaluate(gl_hover) > .9, "Local repulsion should persist while hovering"
    page.evaluate("window.scrollBy({top:45,behavior:'instant'})")
    page.wait_for_function("""([x,y]) => {
      const c=document.querySelector('#sand'), gl=c.getContext('webgl'), p=gl.getParameter(gl.CURRENT_PROGRAM);
      const h=gl.getUniform(p,gl.getUniformLocation(p,'hoverPoint')), r=c.getBoundingClientRect();
      return h[2]>.9 && Math.hypot(h[0]+r.left-x,h[1]+r.top-y)<2;
    }""",arg=[x,y])
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.locator("#primary-links a").first.hover()
    page.wait_for_function(f"({gl_hover})() < .02")
    page.mouse.move(1,1)
    page.locator("html").evaluate("e => e.dataset.theme='light'")
    page.wait_for_timeout(120)
    edges = page.evaluate("""() => new Promise(resolve => requestAnimationFrame(() => {
        const source = document.querySelector('#sand'), copy = document.createElement('canvas');
        copy.width = source.width; copy.height = source.height;
        const ctx = copy.getContext('2d');
        ctx.fillStyle = getComputedStyle(document.documentElement).backgroundColor;
        ctx.fillRect(0,0,copy.width,copy.height); ctx.drawImage(source,0,0);
        const pixels=ctx.getImageData(0,0,copy.width,copy.height).data;
        let visible=0;
        for(let i=0;i<pixels.length;i+=4) {
            if(pixels[i+1]<185 && pixels[i+1]>pixels[i]+8 && pixels[i+1]>pixels[i+2]+25) visible++;
        }
        resolve(visible);
    }))""")
    assert edges > 2000, f"Insufficient contrast in the light-theme particle bands: {edges}"
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_timeout(100)
    still=canvas.screenshot()
    page.mouse.move(x,y,steps=5)
    assert canvas.screenshot()==still, "Reduced-motion field should remain still"
    page.mouse.move(1,1)
    page.emulate_media(reduced_motion="no-preference")
    heading=page.locator('.hero h1').bounding_box()
    assert abs(heading["x"]+heading["width"]/2-page.viewport_size["width"]/2)<2


def check_routes(browser, url, shots):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    try:
        page.goto(url, wait_until="load")
        assert page.locator("h1").count() == 1, "Home must have one primary heading"
        assert "Your digital agency from brand to launch." == " ".join(page.locator(".hero h1").inner_text().split())
        intake = page.get_by_role("region", name="What are you trying to build or improve?")
        assert intake.locator("#idea").count() == 1
        assert intake.bounding_box()["y"] >= page.locator(".hero").bounding_box()["height"]
        wrapper = page.locator(".site-header")
        bar = wrapper.locator(".top")
        inset = bar.bounding_box()
        assert 12 <= inset["x"] <= 32 and 8 <= inset["y"] <= 18, f"Header inset: {inset}"
        assert page.locator(":root").evaluate("e => getComputedStyle(e).getPropertyValue('--lime').trim().toLowerCase()") == "#bff45e"
        assert wrapper.evaluate("e=>getComputedStyle(e).backgroundColor") == "rgba(0, 0, 0, 0)"
        assert bar.evaluate("e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)>=e.clientHeight/2")
        nav = wrapper.get_by_role("navigation").bounding_box()
        assert abs(nav["x"] + nav["width"]/2 - page.viewport_size["width"]/2) <= 1
        assert page.evaluate("async () => (await document.fonts.ready).check('16px Orbitron')")
        current_link = wrapper.locator('a[aria-current="location"]')
        assert current_link.inner_text() == "Home"
        assert page.locator('.nav-pill').evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(191, 244, 94)"
        for label, fragment in [('Agency','agency'),('Pricing','pricing'),('Contact Us','contact')]:
            assert wrapper.get_by_role('link', name=label, exact=True).get_attribute('href') == '/#'+fragment
            assert page.locator('#'+fragment).count() == 1
        screenshot(page, shots, "home-desktop")
        handle = page.get_by_role("scrollbar", name="Scroll vertically")
        page.mouse.move(1438, 205)
        handle.wait_for(state="visible")
        handle_box = handle.bounding_box()
        hx = handle_box["x"] + handle_box["width"] / 2
        hy = handle_box["y"] + handle_box["height"] / 2
        page.mouse.move(hx, hy)
        page.mouse.down()
        page.mouse.move(hx, hy + 130, steps=5)
        page.mouse.up()
        assert page.evaluate("window.scrollY > 50")
        page.mouse.move(1438, 205)
        handle.focus()
        page.keyboard.press("End")
        assert page.evaluate("window.scrollY > 500")
        page.keyboard.press("Home")
        handle.evaluate("e => e.blur()")
        page.mouse.move(600, 240)
        handle.wait_for(state="hidden")
        page.emulate_media(forced_colors="active")
        assert page.locator("html").evaluate("e => getComputedStyle(e).scrollbarWidth") != "none"
        page.emulate_media(forced_colors="none")
        wrapper.get_by_role("link", name="Services").click()
        wrapper.locator('a[href="/#services"][aria-current]').wait_for()
        for slug, title in PRODUCTS.items():
            route = f"{url}/products/{slug}"
            response = page.goto(route, wait_until="load")
            assert response and response.status == 200, f"{route} did not return 200"
            assert current_link.inner_text() == "Work"
            assert page.locator("h1").count() == 1, f"{slug} must have one primary heading"
            assert page.get_by_role("heading", level=1, name=title + ".", exact=False).count() == 1
            assert page.get_by_role("heading", name="Technology stack").is_visible()
            logos = page.locator("main header ul li img")
            assert logos.count() == 5
            for src in logos.evaluate_all("items => items.map(e=>e.src)"):
                assert page.request.get(src).status == 200
            assert page.get_by_role("heading",name="Illustrative productivity scenario").count() == 1
            assert page.get_by_label(title + " in numbers").locator("dd").count() >= 2
            workflow = page.get_by_role("region", name="How " + title + " works.")
            assert workflow.get_by_role("listitem").count() == 3
            assert workflow.locator("[data-segment]").count() == 2
            screenshot(page, shots, f"product-{slug}")
        page.goto(url, wait_until="load")
        # Navigate through the site's real product link instead of typing the URL.
        gallery_link = page.locator('#work a[href="/products/sav-live"]').first
        gallery_link.focus()
        page.keyboard.press("Enter")
        page.wait_for_url("**/products/sav-live")
    finally:
        page.close()

    motion_page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        motion_page.goto(url, wait_until="load")
        check_particle_hero(motion_page)
        nav = motion_page.locator('#primary-links')
        work = nav.get_by_role('link', name='Work')
        home = nav.get_by_role('link', name='Home')
        def pill_left():
            return nav.locator('.nav-pill').bounding_box()['x']
        work.hover()
        motion_page.wait_for_timeout(300)
        assert abs(pill_left()-home.bounding_box()['x']) < 1, 'Hover moved the selected tab'
        left, right = home.bounding_box(), work.bounding_box()
        motion_page.mouse.move((left['x']+left['width']+right['x'])/2, right['y']+right['height']/2)
        work.focus()
        motion_page.wait_for_timeout(300)
        assert abs(pill_left()-left['x']) < 1, 'Gap or focus moved the selected tab'
        work.click()
        nav.locator('a[href="/#work"][aria-current]').wait_for()
        motion_page.wait_for_function("""() => {
            const nav=document.querySelector('#primary-links');
            return Math.abs(nav.querySelector('.nav-pill').getBoundingClientRect().left-
                nav.querySelector('a[aria-current]').getBoundingClientRect().left)<1;
        }""")
        chapters = motion_page.locator('#services [data-chapter]')
        assert chapters.count() == 8
        studies = chapters.locator('[data-study]').evaluate_all("items => items.map(e=>e.dataset.study)")
        assert len(set(studies)) == 8
        target = chapters.nth(1)
        panel = chapters.first.locator('[data-panel]')
        def seek(fraction):
            target.evaluate("(e,f)=>window.scrollTo({top:e.offsetTop-innerHeight*f,behavior:'instant'})",fraction)
            motion_page.wait_for_timeout(120)
        seek(.85)
        before = panel.evaluate("e=>new DOMMatrix(getComputedStyle(e).transform).a")
        seek(.35)
        nav.locator('a[href="/#services"][aria-current]').wait_for()
        after = panel.evaluate("e=>new DOMMatrix(getComputedStyle(e).transform).a")
        assert after < before - .008, (before, after)
        seek(.14)
        motion_page.wait_for_function("document.querySelectorAll('[data-chapter]')[1].dataset.phase==='2'")
        seek(.85)
        motion_page.wait_for_function("Number(document.querySelectorAll('[data-chapter]')[1].dataset.phase||0)===0")
        assert panel.evaluate("e=>new DOMMatrix(getComputedStyle(e).transform).a") > after
        motion_page.emulate_media(reduced_motion="reduce")
        assert target.evaluate("e=>getComputedStyle(e).position") == "relative"
        motion_page.emulate_media(reduced_motion="no-preference")
        motion_page.goto(url + "/#products")
        gallery = motion_page.locator("#work")
        assert gallery.count() == 1 and gallery.get_by_role("button").count() == 2
        assert gallery.locator("img").first.evaluate("e=>getComputedStyle(e).objectFit") == "contain"
        screenshot(motion_page, shots, "work-gallery")
        motion_page.goto(url + "/products/sav-live")
        segment = motion_page.locator("[data-segment]").first
        scale = "new DOMMatrix(getComputedStyle(document.querySelector('[data-segment]')).transform).m22"
        motion_page.wait_for_function(scale + " < 0.1")
        motion_page.evaluate("document.querySelector('[data-copy]').parentElement.nextElementSibling.scrollIntoView({block:'center', behavior:'instant'})")
        motion_page.wait_for_function(scale + " > 0.99")
        motion_page.emulate_media(reduced_motion="reduce")
        motion_page.wait_for_function("getComputedStyle(document.querySelector('[data-segment]')).transform === 'none'")
        assert segment.is_visible()
        for theme in ("dark", "light"):
            motion_page.emulate_media(color_scheme=theme)
            motion_page.reload()
            motion_page.wait_for_selector(f"html[data-theme={theme}]", state="attached")
            figure = motion_page.get_by_label("Sav Live in numbers").locator("dd").first
            assert figure.evaluate("e => getComputedStyle(e).color") == "rgb(191, 244, 94)"
            screenshot(motion_page, shots, f"sav-live-{theme}")
    finally:
        motion_page.close()


def check_planner_and_contact(browser, url, inquiry_dir, shots):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    try:
        page.goto(url, wait_until="load")
        idea = "Build a team dashboard for project reviews"
        page.locator('#project-form [name="idea"]').fill(idea)
        page.locator('#project-form button[type="submit"]').click()
        dialog = page.locator("dialog.sv-planner")
        assert dialog.is_visible(), "Planner did not open"
        dialog.locator('textarea[name="answer"]').fill("Track task submissions and feedback")
        dialog.get_by_role("button", name="See your plan").click()
        brief = dialog.locator('textarea[name="brief"]')
        assert brief.is_visible(), "Editable plan is missing"
        brief.fill("A browser dashboard for reviews and team handoffs.")
        with page.expect_download() as download_event:
            dialog.get_by_role("button", name="Download draft").click()
        with isolated_directory() as download_dir:
            target = download_dir / "brief.txt"
            download_event.value.save_as(target)
            assert "team handoffs" in target.read_text(encoding="utf-8"), "Download missed the edited brief"
        screenshot(page, shots, "planner-edited")

        if inquiry_dir is not None:
            before = set(inquiry_dir.glob("*.json"))
            dialog.get_by_role("button", name="Send to Savtech").click()
            dialog.locator('input[name="name"]').fill("Savtech Smoke Test")
            dialog.locator('input[name="email"]').fill("smoke@example.test")
            dialog.get_by_role("button", name="Send inquiry").click()
            dialog.get_by_text("Your inquiry was sent.", exact=False).wait_for()
            created = set(inquiry_dir.glob("*.json")) - before
            assert len(created) == 1, "Planner inquiry was not saved once"
            data = json.loads(next(iter(created)).read_text(encoding="utf-8"))
            assert "team handoffs" in data["brief"] and data["email"] == "smoke@example.test"

        dialog.get_by_role("button", name="Close planner").click()
        page.locator("[data-contact]").first.click()
        assert dialog.is_visible(), "Direct inquiry did not open"
        assert dialog.locator('textarea[name="brief"]').is_visible(), "Direct inquiry field is missing"
        if inquiry_dir is not None:
            before = set(inquiry_dir.glob("*.json"))
            dialog.locator('input[name="name"]').fill("Savtech Contact Test")
            dialog.locator('input[name="email"]').fill("contact@example.test")
            dialog.locator('textarea[name="brief"]').fill("Please contact me about a site redesign.")
            dialog.get_by_role("button", name="Send inquiry").click()
            dialog.get_by_text("Your inquiry was sent.", exact=False).wait_for()
            created = set(inquiry_dir.glob("*.json")) - before
            assert len(created) == 1, "Direct inquiry was not saved once"
        screenshot(page, shots, "contact")
    finally:
        page.close()


def check_motion_controls(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="no-preference")
    try:
        page.goto(url, wait_until="load")
        for theme in ("light", "dark"):
            page.locator("html").evaluate("(e,t)=>e.dataset.theme=t", theme)
            assert page.evaluate("""() => {
                const h=document.querySelector('.hero').getBoundingClientRect();
                const c=document.querySelector('#sand').getBoundingClientRect();
                const title=document.querySelector('.hero h1').getBoundingClientRect();
                return Math.abs(h.width-c.width)<1 && Math.abs(h.height-c.height)<1 &&
                    c.top<=title.top && title.bottom<=c.bottom;
            }""")
        menu = page.get_by_role("button", name="Menu")
        menu.click()
        links = page.locator("#primary-links")
        assert links.evaluate("e=>getComputedStyle(e).transitionDuration.split(',')[0]") == "0.2s"
        page.keyboard.press("Escape")
        assert links.evaluate("e=>getComputedStyle(e).transitionDuration.split(',')[0]") == "0.16s"
        rail = page.locator("#work [data-ready]")
        rail.scroll_into_view_if_needed()
        box = rail.bounding_box()
        y = box["y"] + box["height"]/2
        page.mouse.move(260, y)
        card = rail.locator("a").first
        before = card.evaluate("e=>e.style.transform")
        page.mouse.down()
        page.mouse.move(60, y, steps=6)
        assert before != card.evaluate("e=>e.style.transform")
        page.mouse.up()
        assert page.url.rstrip("/") == url
        contact = page.locator(".top [data-contact]")
        contact.click()
        dialog = page.locator("dialog.sv-planner")
        assert dialog.evaluate("e=>parseFloat(e.style.getPropertyValue('--from-x'))") > 0
        page.route("**/api/inquiries", lambda route: route.fulfill(status=200, json={"ok": True}))
        dialog.locator('[name=name]').fill("Motion test")
        dialog.locator('[name=email]').fill("motion@example.test")
        dialog.locator('[name=brief]').fill("Check the success feedback.")
        dialog.get_by_role("button", name="Send inquiry").click()
        status = dialog.locator('[data-success=true]')
        status.wait_for()
        assert status.evaluate("e=>getComputedStyle(e).animationName") == "success-pulse"
        page.emulate_media(reduced_motion="reduce")
        assert status.evaluate("e=>getComputedStyle(e).animationName") == "none"
        page.keyboard.press("Escape")
        assert not dialog.evaluate("e=>e.open")
    finally:
        page.close()


def check_showcase(browser, url):
    for width in (320, 1440):
        page = browser.new_page(viewport={"width": width, "height": 850})
        try:
            page.goto(url, wait_until="load")
            for theme in ("light", "dark"):
                page.locator("html").evaluate("(e,t)=>e.dataset.theme=t", theme)
                primary = page.get_by_role("link", name="Start a project", exact=True)
                secondary = page.get_by_role("link", name="View our work", exact=True)
                for link in (primary, secondary):
                    assert link.bounding_box()["height"] >= 44
                    assert link.evaluate("e=>getComputedStyle(e).textShadow") == "none"
                    link.hover()
                    assert link.evaluate("e=>getComputedStyle(e).boxShadow") == "none"
                    if theme == "light":
                        assert link.evaluate("e=>getComputedStyle(e).borderTopStyle") == "none"
                assert primary.evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(191, 244, 94)"
                primary.click()
                assert page.locator("#idea").evaluate("e=>e===document.activeElement")
                secondary.click()
                assert page.url.endswith("#work")
            gallery = page.get_by_role("region", name="Our Projects.")
            links = gallery.get_by_role("link")
            assert links.count() == len(PRODUCTS)
            card = links.first
            assert gallery.get_by_role("button").count() == 2
            stage = gallery.locator("[data-ready]")
            stage.hover()
            transform = lambda: card.evaluate("e=>e.style.transform")
            fixed = transform()
            page.wait_for_timeout(150)
            assert fixed == transform()
            # Scroll moves the centered project around the arc in both directions.
            # Reversing is distinguishable from the gallery's forward-only autoplay.
            if width == 1440:
                page.mouse.move(0,0)
                page.evaluate("window.scrollTo({top:scrollY,behavior:'instant'})")
                rail_x = """() => {
                  const cards = [...document.querySelectorAll('#work a')];
                  const item = cards.reduce((a,b) => Math.abs(a.getBoundingClientRect().x + a.offsetWidth/2 - innerWidth/2)
                    < Math.abs(b.getBoundingClientRect().x + b.offsetWidth/2 - innerWidth/2) ? a : b);
                  window.trackedProject = item;
                  return item.getBoundingClientRect().x;
                }"""
                start = page.evaluate(rail_x)
                page.evaluate("window.scrollBy({top:100,behavior:'instant'})")
                page.wait_for_function("x=>trackedProject.getBoundingClientRect().x < x-40", arg=start)
                forward = page.evaluate("trackedProject.getBoundingClientRect().x")
                page.evaluate("window.scrollBy({top:-100,behavior:'instant'})")
                page.wait_for_function("x=>trackedProject.getBoundingClientRect().x > x+20", arg=forward)
            page.mouse.move(0,0)
            page.wait_for_function("(old)=>document.querySelector('#work a').style.transform!==old", arg=fixed)
            metrics = card.evaluate("""e => {
                const img=e.querySelector('img');
                return {ratio:img.clientWidth/img.clientHeight, native:img.naturalWidth/img.naturalHeight,
                    localTransform:getComputedStyle(img).transform, fit:getComputedStyle(img).objectFit};
            }""")
            assert metrics["localTransform"] == "none" and metrics["fit"] == "contain"
            assert links.evaluate_all("nodes=>nodes.some(e=>Math.abs(new DOMMatrix(getComputedStyle(e).transform).m13)>.15)")
            assert abs(metrics["ratio"] - metrics["native"]) < .01
            page.emulate_media(reduced_motion="reduce")
            card.focus()
            gallery.get_by_role("button", name="Next project").click()
            def centered_product():
                return stage.evaluate("""el => [...el.querySelectorAll('a')].reduce((best, item) => {
                    const offset = e => Math.abs(e.getBoundingClientRect().left + e.getBoundingClientRect().width/2 - innerWidth/2);
                    return offset(item) < offset(best) ? item : best;
                }).dataset.product""")
            assert centered_product() == links.nth(1).get_attribute("data-product")
            gallery.get_by_role("button", name="Previous project").click()
            assert centered_product() == card.get_attribute("data-product")
            card.focus()
            page.keyboard.press("ArrowLeft")
            assert links.last.evaluate("e=>e===document.activeElement")
            page.keyboard.press("ArrowRight")
            assert card.evaluate("e=>e===document.activeElement")
            for link in links.all():
                link.focus()
                assert 0 < link.bounding_box()["x"] + link.bounding_box()["width"]/2 < width
            expected = links.last.get_attribute("href")
            page.keyboard.press("Enter")
            page.wait_for_url("**" + expected)
            page.goto(url, wait_until="load")
            strip = page.get_by_role("region", name="Our stack and capabilities")
            assert strip.locator("img").count() == 0, "Stack slider must remain text only"
            assert strip.get_by_role("list", name="Technology stack").count() == 1
            row = strip.get_by_role("list").first.locator("..")
            assert row.evaluate("e=>getComputedStyle(e).animationName") == "none"
            page.emulate_media(reduced_motion="no-preference")
            assert strip.get_by_role("button").count() == 0
            for theme in ("light", "dark"):
                page.locator("html").evaluate("(e,t)=>e.dataset.theme=t", theme)
                labels = strip.get_by_role("list").locator("li:first-child")
                text_styles = labels.evaluate_all("""items => items.map(e => {
                    const s=getComputedStyle(e);
                    return [s.font,s.letterSpacing,s.color,s.webkitTextFillColor,s.webkitTextStrokeWidth];
                })""")
                assert len(text_styles) == 2 and text_styles[0] == text_styles[1]
                if theme == "light":
                    assert page.locator("button").evaluate_all("nodes=>nodes.every(e=>getComputedStyle(e).borderTopWidth==='0px')")
            strip.focus()
            assert row.evaluate("e=>getComputedStyle(e).animationPlayState") == "paused"
            strip.evaluate("e=>e.blur()")
            page.mouse.move(0,0)
            assert row.evaluate("e=>getComputedStyle(e).animationPlayState") == "running"
            assert_no_horizontal_overflow(page, "showcase")
        finally:
            page.close()


def check_mobile(browser, url, shots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                            has_touch=True, device_scale_factor=1, reduced_motion="reduce")
    try:
        for slug in [None, *PRODUCTS]:
            path = "" if slug is None else f"/products/{slug}"
            page.goto(url + path, wait_until="load")
            if not slug:
                art = page.locator(".hero-art").bounding_box()
                assert art["x"] >= 0 and art["x"] + art["width"] <= 391, "Black hole extends past the phone edges"
                menu = page.get_by_role("button", name="Menu")
                menu.click()
                assert page.get_by_role("navigation").get_by_role("link", name="Services").is_visible()
                page.keyboard.press("Escape")
                assert menu.get_attribute("aria-expanded") == "false"
            assert_no_horizontal_overflow(page, slug or "home")
            screenshot(page, shots, f"mobile-{slug or 'home'}")
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default=os.environ.get("SAVTECH_SMOKE_URL"))
    parser.add_argument("--inquiry-dir", type=Path, help="Isolated inquiry store used by --url preview")
    parser.add_argument("--screenshot-dir", type=Path)
    args = parser.parse_args()
    if args.screenshot_dir:
        args.screenshot_dir.mkdir(parents=True, exist_ok=True)
    process = None
    with isolated_directory() as temporary:
        inquiry_dir = args.inquiry_dir.resolve() if args.inquiry_dir else None
        if inquiry_dir and not (inquiry_dir.is_relative_to(Path(tempfile.gettempdir()).resolve()) or
                                inquiry_dir.is_relative_to(LOCAL_TEMP.resolve())):
            raise ValueError("--inquiry-dir must be inside the system temporary directory or Savtech/.local")
        if args.url:
            url = args.url.rstrip("/")
        else:
            inquiry_dir = temporary / "inquiries"
            port = available_port()
            url = f"http://127.0.0.1:{port}"
            node = shutil.which("node")
            if not node:
                raise RuntimeError("Node.js is required to start the isolated preview")
            next_cli = ROOT / "node_modules" / "next" / "dist" / "bin" / "next"
            if not next_cli.is_file():
                raise RuntimeError("Install and build the Next.js app before running browser smoke")
            log = open(temporary / "preview.log", "w", encoding="utf-8")
            environment = {**os.environ, "SAVTECH_INQUIRY_DIR": str(inquiry_dir)}
            process = subprocess.Popen([node, str(next_cli), "start", "-p", str(port), "-H", "127.0.0.1"],
                                       cwd=ROOT, env=environment, stdout=log, stderr=subprocess.STDOUT)
        try:
            if process:
                try:
                    wait_for_server(url, process)
                except Exception as error:
                    log.flush()
                    raise RuntimeError(f"{error}\n{Path(log.name).read_text(encoding='utf-8')[-3000:]}") from error
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(channel="msedge", headless=True)
                try:
                    check_routes(browser, url, args.screenshot_dir)
                    check_planner_and_contact(browser, url, inquiry_dir, args.screenshot_dir)
                    check_mobile(browser, url, args.screenshot_dir)
                    check_motion_controls(browser, url)
                    check_showcase(browser, url)
                finally:
                    browser.close()
            print(f"Browser smoke passed: {url}; inquiry writes: {'isolated' if inquiry_dir else 'skipped'}")
        finally:
            if process:
                process.terminate()
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait(timeout=5)
                log.close()


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Browser smoke failed: {error}", file=sys.stderr)
        traceback.print_exc()
        sys.exit(1)
