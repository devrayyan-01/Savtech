"""Regenerate the hero's packed point buffer from black-hole.webp.

Run from the project root: python scripts/generate-hero-grains.py
Requires Playwright for Python and a locally installed Edge browser.
The sampler in hero-grain-sampler.js preserves the source image's approved
grain layout; keep it in sync when intentionally changing that layout.
"""

import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import struct
from threading import Thread

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parents[1]
source = (root / 'scripts/hero-grain-sampler.js').read_text(encoding='utf-8')
handler = partial(SimpleHTTPRequestHandler, directory=str(root / 'public/assets'))
server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='msedge', headless=True)
        page = browser.new_page()
        page.goto(f'http://127.0.0.1:{server.server_port}/black-hole.webp')
        encoded = page.evaluate('''async source => {
          const sampleGrains = new Function(source + ';return sampleGrains')();
          const image = new Image();
          image.src = '/black-hole.webp';
          await image.decode();
          const bytes = new Uint8Array(sampleGrains(image).buffer);
          let data = '';
          for (let i=0; i<bytes.length; i+=32768)
            data += String.fromCharCode(...bytes.subarray(i,i+32768));
          return btoa(data);
        }''', source)
        browser.close()
finally:
    server.shutdown()
    server.server_close()

binary = base64.b64decode(encoded)
values = struct.unpack('<' + 'f' * (len(binary)//4), binary)
packed = struct.pack('<' + 'H' * len(values),
                     *(round(max(0, min(1, value))*65535) for value in values))
target = root / 'public/assets/black-hole-grains.bin'
target.write_bytes(packed)
print(f'Wrote {len(packed)} bytes ({len(values)//4} grains) to {target}')
