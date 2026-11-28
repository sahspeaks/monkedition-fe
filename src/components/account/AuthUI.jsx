// Shared look for the account pages (docs/STOREFRONT_PLAN.md §5 step 8):
// a split screen with a photo, and plain square fields.
import { useEffect, useState } from "react";
import { getFeaturedProducts } from "../../api/catalog";
import { sized } from "../../lib/images";

let photoRequest = null;
const loadPhoto = () => {
  photoRequest ??= getFeaturedProducts()
    .then((items) => items.find((item) => item.image)?.image ?? null)
    .catch(() => null);
  return photoRequest;
};

/**
 * Split screen: a black-and-white product photo on the left (tablet up),
 * the form on the right. Phones get the form only.
 */
export function AuthLayout({ title, intro, children }) {
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    let live = true;
    loadPhoto().then((src) => live && setPhoto(src));
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="grid min-h-[calc(100svh-3.5rem)] md:grid-cols-2 sm:min-h-[calc(100svh-4rem)]">
      <div className="relative hidden overflow-hidden bg-always-black md:block">
        {photo && (
          <img
            src={sized(photo, 1080)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-80 grayscale contrast-125"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgb(0_0_0/0.7)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-gutter text-always-white">
          <p className="font-display text-h2 uppercase leading-none">
            Monk<span className="text-accent">edition</span>
          </p>
          <p className="mt-3 max-w-sm font-mono text-label uppercase text-always-white/80">
            Track orders, save favourites and check out faster.
          </p>
        </div>
      </div>
      <div className="px-site flex items-start py-10 sm:py-16 md:items-center">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-h1 uppercase">{title}</h1>
          {intro && <p className="mt-3 text-muted">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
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
