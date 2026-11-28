// Light / dark for the shop, remembered in this browser, same as Monk Studio
// (src/studio/useTheme.js): the new theme grows as a circle from the toggle.
// index.html sets the theme before the first paint, so there is no flash.
import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

const KEY = "monk-shop-theme";
const DURATION = 700;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const current = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
};

// Every toggle on the page shares one theme.
const listeners = new Set();

export default function useShopTheme() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    listeners.add(setTheme);
    return () => listeners.delete(setTheme);
  }, []);

  /** Pass the click event so the circle starts at the button. */
  const toggle = useCallback((event) => {
    const next = current() === "dark" ? "light" : "dark";
    const set = () => {
      apply(next);
      listeners.forEach((listener) => listener(next));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      set();
      return;
    }
    const rect = event?.currentTarget?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
    const y = rect ? rect.top + rect.height / 2 : 28;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => flushSync(set));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: DURATION, easing: EASE, pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {
        /* transition skipped: the theme has already switched */
      });
  }, []);

  return { theme, toggle };
}
