import { Link } from "react-router-dom";

/** Text-only header link with a count: `BAG.2`, `FAVOURITES.0`. */
export default function CountLink({ label, count, to, onClick, className = "", ...rest }) {
  const classes = `inline-flex min-h-tap items-center font-mono text-label uppercase text-ink transition-colors hover:text-accent ${className}`;
  const text = (
    <>
      {label}
      {count != null && <span className="tabular-nums">.{count}</span>}
    </>
  );
  if (to) return <Link to={to} className={classes} {...rest}>{text}</Link>;
  return (
    <button type="button" onClick={onClick} className={classes} {...rest}>
      {text}
    </button>
  );
}
