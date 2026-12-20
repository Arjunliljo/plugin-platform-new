import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { applyTheme, getSavedTheme } from './theme.ts';

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState(getSavedTheme);
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  function handleClick() {
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }

  return (
    <button className={className} onClick={handleClick}>
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
}
