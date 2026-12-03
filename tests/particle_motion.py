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


def check_brush_displacement(page):
    """Track a single grain through the live shader with the ambient wave held fixed."""
    shifts = page.locator('#sand').evaluate("""canvas => {
      const gl = canvas.getContext('webgl'), program = gl.getParameter(gl.CURRENT_PROGRAM);
      const u = name => gl.getUniformLocation(program, name);
      const [width, height] = gl.getUniform(program, u('size'));
      const index = gl.getAttribLocation(program, 'grain');
      const dpr = canvas.width / width;
      gl.disableVertexAttribArray(index);
      gl.vertexAttrib4f(index, .5, .5, 1, .5);
      const readPoint = (measureCoverage=false) => {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, 1);
        const x0 = Math.floor(canvas.width / 2) - 160, y0 = Math.floor(canvas.height / 2) - 160;
        const pixels = new Uint8Array(320 * 320 * 4);
        gl.readPixels(x0, y0, 320, 320, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        let sum = 0, x = 0, y = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          const n = (i - 3) / 4, a = pixels[i];
          x += a * (x0 + n % 320 + .5);
          y += a * (canvas.height - y0 - Math.floor(n / 320) - .5);
          sum += a;
        }
        if (measureCoverage) return sum;
        if (!sum) throw Error('Test grain was not rendered');
        return [x / sum / dpr, y / sum / dpr];
      };
      gl.uniform1f(u('time'), 2);
      gl.uniform3f(u('hoverPoint'), 0, 0, 0);
      const [x, y] = readPoint();
      const shifts = {};
      gl.uniform2f(u('starts[0]'), x-100, y);
      shifts.cut = [.08,.22,.38].map(age => {
        gl.uniform4f(u('brush[0]'), x+65, y, 2-age, .7);
        const [px,py]=readPoint();
        return {distance:Math.hypot(px-x,py-y)};
      });
      // A ~2px grain can land on different fragment centers while moving.
      // Average matched idle/brush samples over subpixel phases so the
      // opacity check measures lost light instead of one raster phase.
      const fieldWidth=Math.max(.90*width,Math.min(1.65*height,1.65*width))*1.07;
      const fieldHeight=Math.min(height*.96,fieldWidth/1.07*.62)*1.07;
      const phaseSums=[0,0,0];
      let idleSum=0;
      for(const dx of [-.35,.35]) for(const dy of [-.35,.35]){
        gl.vertexAttrib4f(index,.5+dx/fieldWidth,.5+dy/fieldHeight,1,.5);
        gl.uniform4f(u('brush[0]'),0,0,-100,0);
        idleSum+=readPoint(true);
        for(const [i,age] of [.08,.22,.38].entries()){
          gl.uniform4f(u('brush[0]'),x+65,y,2-age,.7);
          phaseSums[i]+=readPoint(true);
        }
      }
      shifts.cut.forEach((point,i)=>point.coverage=phaseSums[i]/idleSum);
      gl.vertexAttrib4f(index,.5,.5,1,.5);
      // Follow one grain at 60 Hz as a stroke arrives and leaves, with the
      // background fixed so only the interaction contributes to each step.
      gl.uniform2f(u('starts[0]'), x - 100, y - 25);
      let previous = [x, y], largestStep = 0;
      for (let frame = 0; frame <= 32; frame++) {
        gl.uniform4f(u('brush[0]'), x + 65, y - 25, 2 - frame / 60, .7);
        const point = readPoint();
        largestStep = Math.max(largestStep, Math.hypot(point[0]-previous[0], point[1]-previous[1]));
        previous = point;
      }
      shifts.largestStep = largestStep;
      for (const distance of [-25, 75, -75, 235, 25]) {
        gl.uniform2f(u('starts[0]'), x - 100, y - distance);
        gl.uniform4f(u('brush[0]'), x + 65, y - distance, 1.895, .7);
        const point = readPoint();
        shifts[distance] = [point[0] - x, point[1] - y];
      }
      gl.uniform4f(u('brush[0]'), x + 65, y - 25, 1.4, .7);
      const settled = readPoint();
      shifts.settled = Math.hypot(settled[0] - x, settled[1] - y);
      gl.uniform4f(u('brush[0]'), 0, 0, -100, 0);
      gl.uniform3f(u('hoverPoint'), x, y - 25, 1);
      shifts.nearHold = readPoint()[1] - y;
      gl.uniform3f(u('hoverPoint'), x, y - 65, 1);
      shifts.hold = readPoint()[1] - y;
      gl.uniform3f(u('hoverPoint'), x+16, y-8, 1);
      shifts.carry = [0,250,950].map(speed => {
        gl.uniform2f(u('pointerVelocity'), speed, 0);
        return readPoint()[0] - x;
      });
      gl.uniform2f(u('pointerVelocity'), 0, 0);
      gl.enableVertexAttribArray(index);
      return shifts;
    }""")
    print("Brush displacement in CSS pixels:", shifts, flush=True)
    assert shifts['largestStep'] < 6, shifts
    assert 5 < shifts['25'][0] < 20 and 10 < shifts['25'][1] < 16, shifts
    assert -16 < shifts['-25'][1] < -9 and shifts['settled'] < 1, shifts
    assert all(max(map(abs, shifts[str(distance)])) < 2 for distance in (75, -75, 235)), shifts
    assert 5 < shifts['hold'] < 11, shifts
    assert 21 < shifts['nearHold'] < 26, shifts
    still, slow, fast = shifts['carry']
    assert still < slow < fast and 18 < fast-still < 35, shifts
    parted, filling, restored = shifts['cut']
    assert parted['distance'] > filling['distance'] > restored['distance'], shifts
    assert parted['distance'] > 5 and restored['distance'] < 1, shifts
    assert min(point['coverage'] for point in shifts['cut']) > .8, shifts


def check_gestures(page):
    results = page.locator('#sand').evaluate("""async canvas => {
      const hero=canvas.closest('section'), gl=canvas.getContext('webgl');
      const program=gl.getParameter(gl.CURRENT_PROGRAM);
      const read=name=>gl.getUniform(program,gl.getUniformLocation(program,name));
      const rect=canvas.getBoundingClientRect();
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const send=(x,y,time)=>{
        const event=new PointerEvent('pointermove',{clientX:rect.left+x,clientY:rect.top+y,pointerType:'mouse'});
        Object.defineProperty(event,'timeStamp',{value:time});
        hero.dispatchEvent(event);
      };
      const cuts=()=>Array.from({length:9},(_,i)=>read('brush['+i+']')[3]);
      for(let i=0;i<75;i++){
        send(390+50*Math.cos(i*.16),215+50*Math.sin(i*.16),i*8);
      }
      await frame();await frame();
      const circle=cuts();
      hero.dispatchEvent(new PointerEvent('pointerleave'));
      for(let i=0;i<14;i++) send(290+i*11,205+i*2,1000+i*8);
      await frame();await frame();
      return {circle,swipe:cuts(),tip:Array.from(read('hoverPoint'))};
    }""")
    assert max(results['circle']) < .08, results
    assert max(results['swipe']) > .8, results
    assert abs(results['tip'][0]-433)<1 and abs(results['tip'][1]-231)<1, results
    page.locator('#sand').evaluate("c=>c.closest('section').dispatchEvent(new PointerEvent('pointerleave'))")


def check_shoulders(page):
    results=page.evaluate("""async () => {
      const measurements=[];
      for(const suffix of ['','-light']){
        const image=new Image();image.src='/assets/black-hole-poster'+suffix+'.webp';await image.decode();
        const canvas=document.createElement('canvas'), w=canvas.width=image.width;
        const h=canvas.height=image.height, ctx=canvas.getContext('2d');
        ctx.drawImage(image,0,0);
        const p=ctx.getImageData(0,0,w,h).data;
        let energy=0, opposite=0, mismatch=0, luminance=0, greenLead=0, cores=0;
        for(let y=32;y<205;y++) for(let x=390;x<690;x++){
          const a=p[(y*w+x)*4+3], b=p[(y*w+w-1-x)*4+3];
          energy+=a; opposite+=b; mismatch+=Math.abs(a-b);
        }
        for(let i=0;i<p.length;i+=4){
          luminance+=(.2126*p[i]+.7152*p[i+1]+.0722*p[i+2])*p[i+3]/255;
          if (p[i+3]>150) { greenLead+=p[i+1]-p[i]; cores++; }
        }
        // The slanted disk crosses the right wing first. Mirroring it used
        // to leave a second bright streak in the empty space on the left.
        let leftWing=0, rightWing=0;
        for(let y=250;y<302;y++) for(let x=200;x<340;x++){
          leftWing+=p[(y*w+x)*4+3];
          rightWing+=p[(y*w+w-1-x)*4+3];
        }
        let brightCrest=0;
        for(let y=43;y<141;y++) for(let x=405;x<1131;x++){
          const i=4*(y*w+x), alpha=p[i+3]/255;
          if (p[i+1]*alpha+19*(1-alpha)>150) brightCrest++;
        }
        measurements.push({balance:energy/opposite,unique:mismatch/energy,crest:brightCrest/(726*98),
          wingRatio:leftWing/rightWing,light:luminance/(w*h),greenLead:greenLead/cores});
      }
      return measurements;
    }""")
    print('Shoulder balance, independent grain texture and field luminance:',results,flush=True)
    # The reference concentrates light in the upper-left arc, leaving the
    # opposite side as separated strands and the central opening dark.
    assert all(3 < r['balance'] < 6 and r['unique'] > .32 for r in results), results
    assert all(r['wingRatio'] < .3 for r in results), results
    assert 15 < results[0]['light'] < 23, results
    assert .045 < results[0]['crest'] < .12, "Keep dark gaps between the luminous strands"
    assert 35 < results[0]['greenLead'] < 52 and results[1]['greenLead'] > 25, results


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
    page.locator('#agency').scroll_into_view_if_needed()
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
        page.wait_for_selector('#sand[data-ready=true]')
        check_brush_displacement(page)
        check_gestures(page)
        check_shoulders(page)
        for width, height in ((1280,800), (390,844), (1920,900)):
            page.set_viewport_size({'width':width, 'height':height})
            page.wait_for_function("document.querySelector('#sand').width === innerWidth")
            check_grain_coverage(page)
        check_playback(page)
        print('Full hero grain coverage, continuous motion, scroll response, offscreen pause and reduced motion passed.')
        browser.close()
