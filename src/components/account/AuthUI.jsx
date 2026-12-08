// Shared look for the account pages (docs/STOREFRONT_PLAN.md §5 step 8):
// one centered card with log in / sign up tabs, and plain square fields.
import { Link, useLocation } from "react-router-dom";

/**
 * The account pages' frame: one centered card on the plain page. Log in and
 * sign up share it, with LOG IN | SIGN UP tabs that keep the page's query
 * (e.g. ?returnTo=/place-order); the other pages show a heading instead.
 * The same on phones and desktop, with room for the bottom navigation.
 * @param {{ title: string, intro?: string, tab?: "login" | "signup", children: React.ReactNode }} props
 */
export function AuthLayout({ title, intro, tab, children }) {
  const { search } = useLocation();
  const tabClass = (active) =>
    `flex min-h-[3.25rem] flex-1 items-center justify-center border-b-2 font-mono text-label uppercase tracking-[0.08em] transition-colors ${
      active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
    }`;

  return (
    <div className="px-site flex min-h-[calc(100svh-3.5rem)] items-start justify-center pb-[calc(3.5rem+2.5rem+var(--safe-bottom))] pt-8 sm:min-h-[calc(100svh-4rem)] sm:items-center sm:pt-12 lg:pb-16">
      <div className="w-full max-w-[27rem]">
        <div className="border border-line bg-canvas shadow-[0_40px_80px_-40px_rgb(0_0_0/0.35)]">
          {tab ? (
            <>
              <h1 className="sr-only">{title}</h1>
              <nav aria-label="Account" className="flex border-b border-line">
                <Link to={`/login${search}`} aria-current={tab === "login" ? "page" : undefined} className={tabClass(tab === "login")}>
                  Log in
                </Link>
                <Link to={`/signup${search}`} aria-current={tab === "signup" ? "page" : undefined} className={tabClass(tab === "signup")}>
                  Sign up
                </Link>
              </nav>
            </>
          ) : (
            <h1 className="border-b border-line px-6 pb-4 pt-6 font-display text-h3 uppercase sm:px-8">{title}</h1>
          )}
          <div className="px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
            {intro && <p className="mb-6 text-sm text-muted">{intro}</p>}
            {children}
          </div>
        </div>
        <p className="mt-4 text-center font-mono text-[0.6875rem] uppercase text-muted">
          <Link to="/terms" className="hover:text-accent">Terms</Link>
          <span aria-hidden="true"> · </span>
          <Link to="/privacy" className="hover:text-accent">Privacy</Link>
          <span aria-hidden="true"> · </span>
          <Link to="/contact" className="hover:text-accent">Help</Link>
        </p>
      </div>
    </div>
  );
}

/** Input classes: square, hairline border, ink on focus, orange when wrong. */
const inputClass = (error) =>
  `min-h-tap w-full border bg-canvas px-3 text-ink placeholder:text-muted/70 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
    error ? "border-accent" : "border-line focus:border-ink"
  }`;

/** A labelled field with its error underneath. `trailing` sits inside the right edge (e.g. show password). */
export function Field({ id, label, error, trailing, hint, ...input }) {
  return (
    <div>
      <label htmlFor={id} className="label mb-1.5 block text-muted">
        {label}
      </label>
      <div className="relative">
        <input id={id} aria-invalid={Boolean(error) || undefined} className={`${inputClass(error)} ${trailing ? "pr-12" : ""}`} {...input} />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>}
      </div>
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 font-mono text-[0.6875rem] uppercase text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

/** The eye button that shows or hides a password. */
export function RevealButton({ shown, onClick, disabled, Eye, EyeOff }) {
  const Icon = shown ? EyeOff : Eye;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={shown ? "Hide password" : "Show password"}
      className="grid h-tap w-tap place-items-center text-muted hover:text-ink"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

/** A message for the whole form, e.g. "Incorrect password". */
export function FormMessage({ children, tone = "error" }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`mb-6 border p-4 text-sm ${tone === "error" ? "border-accent" : "border-ink"}`}>
      {children}
    </p>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 font-mono text-label uppercase text-muted">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
