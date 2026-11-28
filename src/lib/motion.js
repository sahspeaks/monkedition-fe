// Shared motion for the storefront (docs/STOREFRONT_PLAN.md §4.1).
// Curves from the VS/Goods reference; durations a little shorter on phones.

export const EASE_OUT_EXPO = [0.19, 1, 0.22, 1];
export const EASE_JITTER = [0.5, 0, 0, 1];

export const isSmallScreen = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

/** Seconds, scaled down on phones. */
export const duration = (desktop) => (isSmallScreen() ? desktop * 0.7 : desktop);
