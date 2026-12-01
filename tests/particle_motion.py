"""Verify playback of the reference loop, including offscreen and reduced-motion behavior."""
import sys
from playwright.sync_api import sync_playwright


def check_playback(page):
    page.wait_for_selector('#sand[data-ready=true]')
    film = page.locator('.hero-art video')
    duration = film.evaluate('v => v.duration')
    assert abs(duration - 4.65) < .02, duration
    assert film.evaluate('v => v.loop && v.muted && v.playbackRate === 1')
    page.wait_for_function("document.querySelector('.hero-art video').currentTime > .15")
    # Cross the real loop seam and verify that playback continues.
    film.evaluate('v => { v.currentTime = v.duration - .18 }')
    page.wait_for_function("document.querySelector('.hero-art video').currentTime < .6")
    page.locator('#studio').scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('.hero-art video').paused")
    page.evaluate("window.scrollTo({top:0, behavior:'instant'})")
    page.wait_for_function("!document.querySelector('.hero-art video').paused")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("document.querySelector('.hero-art video').paused && !document.querySelector('#sand').dataset.ready")
    assert page.locator('.hero-art').evaluate("e => getComputedStyle(e,'::before').maskImage.includes('black-hole-poster')")


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
        page.goto(sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4390/')
        check_playback(page)
        print('Reference duration, native looping, offscreen pause, resume and reduced motion passed.')
        browser.close()
