import { Link } from "react-router-dom";

const VARIANTS = {
  // Text with brackets: Serotoninn's `[ SEE COLLECTION ]`.
  ink: "text-ink hover:text-accent",
  light: "text-paper hover:text-accent",
  // Over a photo: white in both themes.
  photo: "text-always-white hover:text-accent-bright",
  accent: "text-accent hover:text-ink",
  // Filled, for the one main action on a screen (ADD TO BAG, CHECKOUT).
  // Ink text on orange: 6:1 contrast, where white would fail.
  solid: "bg-accent text-on-accent hover:bg-accent-hover",
  dark: "bg-ink text-paper hover:bg-accent hover:text-on-accent",
};

const SIZES = {
  md: "min-h-tap px-2 text-sm",
  lg: "min-h-[3.25rem] px-3 text-base sm:text-lg",
};

/**
 * `[ LABEL ]` button. The brackets slide apart on hover.
 * Renders a router Link with `to`, an anchor with `href`, otherwise a button.
 */
export default function BracketButton({
  children,
  to,
  href,
  variant = "ink",
  size = "md",
  full = false,
  className = "",
  type = "button",
  ...rest
}) {
  const filled = variant === "solid" || variant === "dark";
  const classes = [
    "group inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.04em]",
    "transition-colors duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-40",
    VARIANTS[variant],
    SIZES[size],
    filled ? "px-6" : "",
    full ? "w-full" : "",
    className,
  ].join(" ");

  const content = (
    <>
      <span aria-hidden="true" className="transition-transform duration-300 ease-jitter group-hover:-translate-x-1">
        [
      </span>
      <span>{children}</span>
      <span aria-hidden="true" className="transition-transform duration-300 ease-jitter group-hover:translate-x-1">
        ]
      </span>
    </>
  );

  if (to) return <Link to={to} className={classes} {...rest}>{content}</Link>;
  if (href) return <a href={href} className={classes} {...rest}>{content}</a>;
  return <button type={type} className={classes} {...rest}>{content}</button>;
}
