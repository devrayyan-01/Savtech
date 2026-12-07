import { gsap } from 'gsap';

// The visitor can enable section motion for this page even when their system prefers less motion.
let optedIn = false;
const change = 'savtech-homepage-motion';

export function setHomepageMotion(enabled: boolean) {
  optedIn = enabled;
  window.dispatchEvent(new Event(change));
}

export function watchHomepageMotion(apply: (enabled: boolean) => void | (() => void)) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let release: void | (() => void);
  let previous: boolean | undefined;
  function update() {
    const enabled = !preference.matches || optedIn;
    if (enabled === previous) return;
    previous = enabled;
    release?.();
    release = apply(enabled);
  }
  function reset() { optedIn = false; update(); }
  update();
  preference.addEventListener('change', reset);
  window.addEventListener(change, update);
  return () => {
    preference.removeEventListener('change', reset);
    window.removeEventListener(change, update);
    release?.();
  };
}

export function watchHomepageScene(root: HTMLElement, setup: () => () => void) {
  return watchHomepageMotion(enabled => {
    if (!enabled) return;
    const context = gsap.context(setup, root);
    return () => context.revert();
  });
}
