import { useEffect, useState } from 'react';

/**
 * Persists dark/light mode to localStorage and toggles the `dark`
 * class on <html>, which Tailwind's darkMode:'class' strategy reads.
 */
export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('ud_theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('ud_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}
