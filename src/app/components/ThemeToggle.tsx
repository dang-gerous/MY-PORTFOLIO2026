import { useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme.isDark;
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const lastHoverToggle = useRef(0);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    lastHoverToggle.current = Date.now();
    toggle();
  };

  const handleClick = () => {
    if (Date.now() - lastHoverToggle.current < 300) return;
    toggle();
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      onPointerEnter={handlePointerEnter}
      onClick={handleClick}
    >
      <span className="theme-icon-wrap" aria-hidden="true">
        {/* Light mode icon: minimal geometric crescent + crimson 4-point star */}
        <svg
          className={`theme-icon theme-icon-moon${!isDark ? ' is-active' : ''}`}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M15.4 12.7A6.1 6.1 0 0 1 7.3 4.6a6.15 6.15 0 1 0 8.1 8.1Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="theme-accent"
            d="M15.4 2.7l.55 1.5 1.5.55-1.5.55-.55 1.5-.55-1.5-1.5-.55 1.5-.55.55-1.5Z"
            fill="currentColor"
          />
        </svg>

        {/* Dark mode icon: minimal architectural compass sun with cardinal rays + accent pips */}
        <svg
          className={`theme-icon theme-icon-sun${isDark ? ' is-active' : ''}`}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
        >
          <circle
            cx="10"
            cy="10"
            r="3.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M10 2.2v2.3M10 15.5v2.3M2.2 10h2.3M15.5 10h2.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <g className="theme-accent" fill="currentColor">
            <circle cx="4.85" cy="4.85" r="1.15" />
            <circle cx="15.15" cy="4.85" r="1.15" />
            <circle cx="15.15" cy="15.15" r="1.15" />
            <circle cx="4.85" cy="15.15" r="1.15" />
          </g>
        </svg>
      </span>
    </button>
  );
}
