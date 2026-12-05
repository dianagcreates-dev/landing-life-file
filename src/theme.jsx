import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

const KEY = 'sidekick-theme';

function initial() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* ignore */ }
  return 'light';
}

// Light/dark switch shown next to the settings gear.
export function ThemeToggle() {
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  }, [theme]);
  const dark = theme === 'dark';
  return (
    <button className={'theme-toggle' + (dark ? ' dark' : '')} role="switch" aria-checked={dark}
      aria-label="Dark theme" title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}>
      <Sun size={14} className="tt-sun" />
      <Moon size={14} className="tt-moon" />
      <span className="tt-knob" />
    </button>
  );
}
