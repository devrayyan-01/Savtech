'use client';

import { useEffect, useRef, useState } from 'react';

export default function ThemeSwitch() {
  const [light, setLight] = useState(false);
  const knob = useRef<HTMLElement>(null);
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: light)');
    function sync() {
      let mode = system.matches ? 'light' : 'dark';
      try { mode = localStorage.getItem('savtech-theme') || mode; } catch {}
      document.documentElement.dataset.theme = mode;
      setLight(mode === 'light');
    }
    sync();
    system.addEventListener('change', sync);
    window.addEventListener('storage', sync);
    return () => {
      system.removeEventListener('change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function toggle() {
    const mode = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    setLight(mode === 'light');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && knob.current) {
      knob.current.getAnimations().forEach(animation => animation.cancel());
      knob.current.animate([{ scale: '1 1' }, { scale: '1.12 1', offset: .5 }, { scale: '1 1' }],
        { duration: 200, easing: 'ease-in-out' });
    }
    try { localStorage.setItem('savtech-theme', mode); } catch {}
  }
  return <button type="button" className="theme-switch" role="switch" aria-label="Light mode" aria-checked={light} onClick={toggle}>
    <i aria-hidden="true"><b><em ref={knob} /></b></i><span>Light mode</span>
  </button>;
}
