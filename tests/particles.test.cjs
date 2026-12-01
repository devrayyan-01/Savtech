const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function scene(width, height, reducedMotion = false) {
  const draws = [];
  const listeners = new Map();
  let tick;
  let tween;
  const hero = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }),
    addEventListener: (name, handler) => listeners.set(name, handler),
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({
      clearRect: () => draws.length = 0,
      fillRect: (x, y, w, h) => draws.push({ x, y, w, h }),
      setTransform: () => {},
      set fillStyle(value) {},
      set globalAlpha(value) {},
    }),
  };
  const media = { matches: reducedMotion, addEventListener() {} };
  const context = {
    document: {
      querySelector: (selector) => selector === '.hero' ? hero : null,
      getElementById: (id) => id === 'sand' ? canvas : null,
      addEventListener() {},
      visibilityState: 'visible',
    },
    window: {
      devicePixelRatio: 1,
      innerWidth: width,
      matchMedia: () => media,
      addEventListener() {},
      gsap: {
        ticker: { add: (handler) => tick = handler, deltaRatio: () => 1 },
        to: (target, vars) => { tween = { target, vars }; return { kill() {} }; },
      },
    },
    IntersectionObserver: class { observe() {} },
    ResizeObserver: class { observe() {} },
    Math,
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/particles.js'), 'utf8'), context);
  return {
    draws, listeners, canvas, tick: () => tick(), tween,
    finishAssembly() {
      if (!tween) return;
      tween.target.progress = 1;
      tween.vars.onUpdate();
      for (let i = 0; i < 260; i++) tick();
    },
  };
}

test('desktop S fills the right artwork region with thousands of grains', () => {
  const sceneState = scene(1200, 700);
  sceneState.finishAssembly();
  const { draws, canvas } = sceneState;
  assert.equal(canvas.width, 1200);
  assert.ok(draws.length >= 2500, `only ${draws.length} grains`);
  assert.ok(Math.min(...draws.map((draw) => draw.x)) > 1200 * .45);
  assert.ok(Math.max(...draws.map((draw) => draw.x)) < 1200);
  assert.ok(Math.min(...draws.map((draw) => draw.y)) >= 0);
  assert.ok(Math.max(...draws.map((draw) => draw.y)) < 700);
});

test('mobile S remains in the bottom 35 percent of the hero', () => {
  const sceneState = scene(390, 800);
  sceneState.finishAssembly();
  const { draws } = sceneState;
  assert.ok(draws.length >= 1200);
  assert.ok(Math.min(...draws.map((draw) => draw.y)) >= 800 * .65);
  assert.ok(Math.max(...draws.map((draw) => draw.y)) < 800);
});

test('pointer disturbs grains and reduced motion keeps artwork still', () => {
  const active = scene(1200, 700);
  active.finishAssembly();
  const before = active.draws.map(({ x, y }) => `${x},${y}`).join('|');
  active.listeners.get('pointermove')({ clientX: 930, clientY: 350, pointerType: 'mouse' });
  for (let i = 0; i < 10; i++) active.tick();
  assert.notEqual(active.draws.map(({ x, y }) => `${x},${y}`).join('|'), before);

  const still = scene(1200, 700, true);
  assert.equal(still.tween, undefined);
  const staticFrame = still.draws.map(({ x, y }) => `${x},${y}`).join('|');
  still.listeners.get('pointermove')({ clientX: 930, clientY: 350, pointerType: 'mouse' });
  still.tick();
  assert.equal(still.draws.map(({ x, y }) => `${x},${y}`).join('|'), staticFrame);
});

test('GSAP assembles dispersed grains once and pointer release returns them close to home', () => {
  const active = scene(1200, 700);
  assert.ok(active.tween, 'assembly should use GSAP');
  const dispersed = active.draws.map(({ x, y }) => [x, y]);
  active.finishAssembly();
  const home = active.draws.map(({ x, y }) => [x, y]);
  const initialShift = dispersed.reduce((sum, point, i) => sum + Math.hypot(point[0] - home[i][0], point[1] - home[i][1]), 0) / home.length;
  assert.ok(initialShift > 30, `initial shift ${initialShift}`);

  active.listeners.get('pointermove')({ clientX: 930, clientY: 350, pointerType: 'mouse' });
  for (let i = 0; i < 40; i++) active.tick();
  active.listeners.get('pointerleave')();
  for (let i = 0; i < 260; i++) active.tick();
  const returned = active.draws.reduce((sum, point, i) => sum + Math.hypot(point.x - home[i][0], point.y - home[i][1]), 0) / home.length;
  assert.ok(returned < 2, `average return error ${returned}`);
});
