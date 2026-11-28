// Small pieces shared by the shop and search pages.
import { X } from "lucide-react";

export function FilterGroup({ title, children }) {
  return (
    <fieldset className="mb-8">
      <legend className="label mb-3 text-muted">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** A removable active filter: `SIZE: M ✕`. */
export function ActiveTag({ children, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-ink px-3 font-mono text-label uppercase text-ink transition-colors hover:bg-ink hover:text-paper"
    >
      {children}
      <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">(remove)</span>
    </button>
  );
}

export function Notice({ title, children, action }) {
  return (
    <div className="flex flex-col items-start gap-4 py-16 sm:py-24">
      <p className="font-display text-h2 uppercase">{title}</p>
      {children && <p className="max-w-md text-muted">{children}</p>}
      {action}
    </div>
  );
}
