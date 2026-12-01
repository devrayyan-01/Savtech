"""Check individual trajectories in the motion buffer drawn by the hero."""

import sys
from playwright.sync_api import sync_playwright


PROBE = """() => {
  const api = WebGLRenderingContext.prototype;
  const upload = api.bufferSubData;
  let older, previous, frames = 0, moving = 0, reversals = 0;
  api.bufferSubData = function(target, offset, data) {
    if (this.canvas.id === 'sand' && data instanceof Float32Array) {
      const sample = [];
      for (let i = 0; i < data.length; i += 4 * 31) {
        sample.push([data[i], data[i + 1], data[i + 3]]);
      }
      if (older) {
        for (let i = 0; i < sample.length; i++) {
          const a = older[i], b = previous[i], c = sample[i];
          if (Math.min(a[2], b[2], c[2]) < 0.9) continue;
          const x = b[0]-a[0], y = b[1]-a[1], u = c[0]-b[0], v = c[1]-b[1];
          if (Math.min(Math.hypot(x,y), Math.hypot(u,v)) < 0.08) continue;
          moving++;
          if (x*u + y*v < 0) reversals++;
        }
      }
      older = previous;
      previous = sample;
      frames++;
    }
    return upload.apply(this, arguments);
  };
  window.motionStats = () => ({frames, moving, reversals});
}"""

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
    page.add_init_script(f"({PROBE})()")
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4390/")
    page.wait_for_function("motionStats().frames >= 75")
    stats = page.evaluate("motionStats()")
    ratio = stats["reversals"] / max(1, stats["moving"])
    print(f"{stats['moving']} moving samples, {ratio:.2%} reversed between adjacent frames")
    assert stats["moving"] > 10000 and ratio < 0.01, stats
    browser.close()
