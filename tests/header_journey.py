"""Verify first-visit and cross-route behavior against a running Savtech build."""
import sys

from playwright.sync_api import sync_playwright


def intro_played(page):
    return page.evaluate("performance.getEntriesByName('savtech-intro').length > 0")


def check(browser, base, mobile):
    context = browser.new_context(viewport={"width": 390 if mobile else 1440, "height": 844},
                                  has_touch=mobile)
    home = context.new_page()
    home.goto(base)
    assert intro_played(home)
    page = context.new_page()
    page.goto(base)
    assert not intro_played(page)
    home.close()

    def select(label):
        if mobile:
            page.get_by_role("button", name="Menu", exact=True).click()
        page.locator("#primary-links").get_by_role("link", name=label, exact=True).click()

    select("Portfolio")
    page.wait_for_url("**/portfolio")
    page.locator("main article").first.wait_for()
    assert not intro_played(page)
    select("Agency")
    page.wait_for_url("**/#agency")
    page.wait_for_function("""() => {
        const el = document.getElementById('agency');
        return el && Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)) < 3
            && document.querySelector('#primary-links [aria-current]')?.textContent === 'Agency';
    }""")
    assert page.locator("#agency-title").inner_text() == "One team from first sketch to launch."
    page.go_back()
    page.wait_for_url("**/portfolio")
    assert page.locator("#primary-links [aria-current]").text_content() == "Portfolio"
    context.close()


if __name__ == "__main__":
    base = sys.argv[1].rstrip("/")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        for mobile in (False, True):
            check(browser, base, mobile)
        for path in ("/#agency","/portfolio","/#services"):
            first = browser.new_context(reduced_motion="reduce" if path == "/#services" else "no-preference")
            if path == "/#agency":
                first.add_init_script("if (!localStorage.getItem('savtech-intro')) localStorage.setItem('savtech-intro','seen')")
            page = first.new_page()
            page.goto(base + path,wait_until="commit")
            screen = page.locator("[data-opening-screen]")
            screen.wait_for(state="visible",timeout=6000)
            assert intro_played(page)
            assert screen.locator("img").is_visible()
            screen.wait_for(state="hidden",timeout=6000)
            assert page.url.endswith(path)
            page.goto(base)
            assert not intro_played(page)
            first.close()
        browser.close()
    print("First visit, new tabs, deep links, Portfolio to Agency and Back passed on desktop and mobile.")
