import { Moon, Sun } from 'lucide-react';
import { useThemeContext } from '../../context/ThemeContext';

// Top-bar toggle. Shares the same stored value as the Settings selector.
export default function ThemeToggle({ className = '' }) {
  const { resolvedTheme, toggleTheme } = useThemeContext();
  const isDark = resolvedTheme === 'dark';
  const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-[#1B2858] transition-colors hover:bg-[#F2F4FF] ${className}`}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
