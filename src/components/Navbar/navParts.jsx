// Pieces shared by the header and the menu drawer.
import logoMark from "../../assets/logo-mark.png";

/** Mono caps text link with an orange underline that grows on hover. */
export const navLink =
  "relative inline-flex min-h-tap items-center font-mono text-label uppercase text-ink transition-colors hover:text-accent " +
  "after:absolute after:inset-x-0 after:bottom-2.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100";

/** Square icon button, 44px to tap. */
export const iconButton =
  "relative grid h-tap w-tap place-items-center text-ink transition-colors hover:text-accent";

const NAME = "Monkedition";

// How far the circle around the pointer reaches, in letter heights. Letters
// in its middle roll all the way to orange; letters at its edge roll partway.
const REACH = 1.5;

/** Gives each letter its roll (--roll, 0 black → 1 orange) from its distance to the pointer. */
const trackPointer = (e) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  const x = e.clientX - box.left;
  const y = e.clientY - box.top;
  const reach = box.height * REACH;
  el.querySelectorAll("[data-letter]").forEach((letter) => {
    // The letter's box never moves (only its two copies slide inside it).
    const r = letter.getBoundingClientRect();
    const dx = r.left - box.left + r.width / 2 - x;
    const dy = box.height / 2 - y;
    // Full roll inside ~half the reach, easing to none at its edge.
    const t = Math.min(1, Math.max(0, (1 - Math.hypot(dx, dy) / reach) * 1.8));
    letter.style.setProperty("--roll", (t * t * (3 - 2 * t)).toFixed(3));
  });
};

/**
 * Entering from above rolls the letters down (orange drops in from the top);
 * from below, they roll up. Set once on entry so it doesn't flip mid-hover.
 */
const enter = (e) => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--dir", e.clientY - box.top < box.height / 2 ? "-1" : "1");
  trackPointer(e);
};

const release = (e) => {
  e.currentTarget.querySelectorAll("[data-letter]").forEach((letter) => letter.style.setProperty("--roll", "0"));
};

/**
 * The wordmark. Letters in a circle around the mouse roll away and an orange
 * copy rolls in, from below or above depending on where the mouse came in; the roll travels with the pointer and settles
 * back when it leaves (`.wordmark-*` in index.css). Keyboard focus on the
 * surrounding `group` link rolls the whole word.
 */
export function Wordmark({ className = "" }) {
  return (
    <span
      onPointerEnter={enter}
      onPointerMove={trackPointer}
      onPointerLeave={release}
      className={`inline-flex whitespace-nowrap font-display uppercase tracking-[0.01em] ${className}`}
    >
      <span className="sr-only">{NAME}</span>
      {[...NAME].map((letter, i) => (
        <span key={i} data-letter="" aria-hidden="true" className="relative inline-block overflow-hidden leading-[1.08]">
          <span className="wordmark-roll block">{letter}</span>
          <span className="wordmark-roll wordmark-copy absolute inset-x-0 block text-accent">{letter}</span>
        </span>
      ))}
    </span>
  );
}

/**
 * The ME mark. The image (src/assets/logo-mark.png, cut from logo.png) is
 * used as a mask, so the mark takes the text colour: ink on the light theme,
 * paper on the dark one and in the footer, the accent when its link is hovered.
 * Size it by height; the width follows.
 */
export function LogoMark({ className = "" }) {
  const mask = { maskImage: `url(${logoMark})`, maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center" };
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent ${className}`}
      style={{ aspectRatio: "890 / 774", ...mask, ...Object.fromEntries(Object.entries(mask).map(([k, v]) => [`Webkit${k[0].toUpperCase()}${k.slice(1)}`, v])) }}
    />
  );
}

/** A small count on an icon: favourites, bag. Hidden at zero. */
export function CountDot({ n }) {
  if (!n) return null;
  return (
    <span className="absolute right-1 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[0.625rem] leading-none text-on-accent tabular-nums">
      {n > 99 ? "99+" : n}
    </span>
  );
}
