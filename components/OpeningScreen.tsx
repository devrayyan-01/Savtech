'use client';

import { useEffect } from 'react';
import OrbitMark from './OrbitMark';
import styles from './OpeningScreen.module.css';

export default function OpeningScreen() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== 'open') return;
    const surface = document.querySelector<HTMLElement>('[data-opening-screen]');
    const animation = surface?.getAnimations()[0];
    // Measure visible screen time. A slow document can finish downloading long after navigation starts.
    const paintedFor = Number(animation?.currentTime) || 0;
    const started = performance.now() - paintedFor;
    const elapsed = () => performance.now() - started;
    if (elapsed() >= 2600) {
      delete root.dataset.intro;
      return;
    }
    let fade = 0;
    function dismiss() {
      if (root.dataset.intro !== 'open') return;
      root.dataset.intro = 'closing';
      fade = window.setTimeout(() => { delete root.dataset.intro; }, 200);
    }
    const hero = document.querySelector<HTMLElement>('#sand');
    let fontsReady = false;
    function check() {
      if (elapsed() >= 1500 && fontsReady && (!hero || hero.dataset.ready === 'true')) dismiss();
    }
    const observer = new MutationObserver(check);
    if (hero) observer.observe(hero, {attributes:true, attributeFilter:['data-ready']});
    let mounted = true;
    document.fonts.ready.then(() => { if (mounted) { fontsReady = true; check(); } });
    const minimum = window.setTimeout(check, Math.max(0, 1500 - elapsed()));
    const limit = window.setTimeout(dismiss, Math.max(0, 2600 - elapsed()));
    window.addEventListener('keydown', dismiss, {once:true});
    window.addEventListener('pointerdown', dismiss, {once:true});
    return () => {
      mounted = false;
      observer.disconnect();
      clearTimeout(minimum);
      clearTimeout(limit);
      clearTimeout(fade);
      window.removeEventListener('keydown', dismiss);
      window.removeEventListener('pointerdown', dismiss);
    };
  }, []);

  return <div className={styles.screen} data-opening-screen="" aria-hidden="true"><div className={styles.mark}><OrbitMark /></div></div>;
}
