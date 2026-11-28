/**
 * A square toggle for filters and sizes: `[ M ]`. Selected is filled black.
 * Black and white only; orange is kept for actions.
 */
export default function Choice({ selected = false, disabled = false, onClick, children, className = "", ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-tap min-w-tap items-center justify-center border px-3 font-mono text-label uppercase transition-colors disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:line-through ${
        selected ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-ink"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
