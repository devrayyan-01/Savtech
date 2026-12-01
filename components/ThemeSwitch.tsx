'use client';

import { useEffect, useState } from 'react';

export default function ThemeSwitch() {
  const [light, setLight] = useState(false);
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
    try { localStorage.setItem('savtech-theme', mode); } catch {}
  }
  return <button type="button" className="theme-switch" role="switch" aria-label="Light mode" aria-checked={light} onClick={toggle}>
    <i aria-hidden="true" /><span>Light mode</span>
  </button>;
}
