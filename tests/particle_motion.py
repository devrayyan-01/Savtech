"""Verify the grain silhouette, animated wave, scroll response and reduced motion."""
import sys
from playwright.sync_api import sync_playwright


def check_grain_coverage(page):
    page.wait_for_selector('#sand[data-ready=true]')
    stats = page.locator('#sand').evaluate("""canvas => {
      const copy = document.createElement('canvas');
      const w = copy.width = canvas.width, h = copy.height = canvas.height;
      const ctx = copy.getContext('2d');
      ctx.drawImage(canvas, 0, 0);
      const pixels = ctx.getImageData(0, 0, w, h).data;
      let left = 0, right = 0, upper = 0, lower = 0, lit = 0, edges = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4 + 3;
        if (pixels[i] < 55) continue;
        lit++;
        if (x < w * .22) left++;
        if (x > w * .78) right++;
        if (y < h * .32) upper++;
        if (y > h * .68) lower++;
        if (pixels[i-4] < 12 || pixels[i+4] < 12) edges++;
      }
      return {left, right, upper, lower, grainEdges:edges/lit};
    }""")
    assert min(stats[k] for k in ('left','right','upper','lower')) > 20, stats
    assert stats['grainEdges'] > .15, stats
    print(page.viewport_size, stats)


def check_playback(page):
    page.wait_for_selector('#sand[data-ready=true]')
    progress = """() => {
      const gl = document.querySelector('#sand').getContext('webgl');
      return gl.getUniform(gl.getParameter(gl.CURRENT_PROGRAM),
        gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'journey'));
    }"""
    page.evaluate("window.scrollTo({top:200, behavior:'instant'})")
    page.wait_for_function(f"({progress})() > .1")
    page.evaluate("window.scrollTo({top:0, behavior:'instant'})")
    page.wait_for_function(f"({progress})() < .01")
    canvas = page.locator('#sand')
    clock = progress.replace("'journey'", "'time'")
    def now():
        return page.evaluate(clock)
    first = canvas.evaluate('c=>c.toDataURL()')
    page.wait_for_timeout(200)
    assert canvas.evaluate('c=>c.toDataURL()') != first, "Rendered grains should travel"
    page.locator('#studio').scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    stopped = now()
    page.wait_for_timeout(180)
    assert stopped == now(), "Offscreen frames should stop"
    page.evaluate("window.scrollTo({top:0, behavior:'instant'})")
    page.wait_for_function(f"({clock})() > {stopped}")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function(f"({clock})() === 0")
    first = canvas.evaluate('c=>c.toDataURL()')
    page.mouse.move(350,240)
    page.wait_for_timeout(160)
    assert first == canvas.evaluate('c=>c.toDataURL()'), "Reduced-motion frame should remain static"


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
        page.goto(sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4390/')
        for width, height in ((1280,800), (390,844), (1920,900)):
            page.set_viewport_size({'width':width, 'height':height})
            page.wait_for_function("document.querySelector('#sand').width === innerWidth")
            check_grain_coverage(page)
        check_playback(page)
        print('Full hero grain coverage, continuous motion, scroll response, offscreen pause and reduced motion passed.')
        browser.close()
