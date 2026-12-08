import { useMemo } from "react";
import { raggedRectClipPath, tearPath } from "../../lib/torn";

/**
 * A torn-paper edge across the full width. Place it at the top of a section
 * (`side="top"`) or the bottom (`side="bottom"`); it is filled with the
 * section's colour via `className` (e.g. "text-ink"). A thin lighter layer
 * under the tear gives the white paper-fibre fringe.
 */
export function TornEdge({ seed = 7, side = "top", className = "text-ink", fibre = "text-paper" }) {
  const main = useMemo(() => tearPath(seed, { inset: 3 }), [seed]);
  const fringe = useMemo(() => tearPath(seed + 1, { inset: 0 }), [seed]);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 40"
      preserveAspectRatio="none"
      className={`pointer-events-none block h-4 w-full sm:h-7 lg:h-9 ${side === "bottom" ? "rotate-180" : ""}`}
    >
      <path d={fringe} className={fibre} fill="currentColor" opacity="0.9" />
      <path d={main} className={className} fill="currentColor" />
    </svg>
  );
}

/** A torn-paper sticker: "DISCOUNT", "NEW DROP". Slightly rotated. */
export function Sticker({ children, seed = 3, rotate = -4, className = "bg-ink text-paper" }) {
  const clip = useMemo(() => raggedRectClipPath(seed), [seed]);
  return (
    <span
      className={`inline-block px-5 py-3 font-display text-2xl uppercase leading-none sm:text-3xl ${className}`}
      style={{ clipPath: clip, transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  );
}
