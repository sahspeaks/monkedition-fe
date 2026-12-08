import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import useMediaQuery from "../../hooks/useMediaQuery";
import { EASE_OUT_EXPO } from "../../lib/motion";

/**
 * A panel over the page: a sheet from the bottom on phones (thumb reach), a
 * panel from the right on wider screens. Escape or the backdrop closes it,
 * the page behind can't scroll, and Tab stays inside.
 * `fullOnPhone`: fill the whole phone screen instead (e.g. the bag).
 * @param {{ open: boolean, onClose: () => void, title: React.ReactNode, label?: string, footer?: React.ReactNode, fullOnPhone?: boolean, children: React.ReactNode }} props
 */
export default function Sheet({ open, onClose, title, label, footer, fullOnPhone = false, children }) {
  const reduce = useReducedMotion();
  const phone = !useMediaQuery("(min-width: 640px)");
  const closeButton = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const opener = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    opener.current = document.activeElement;
    const onKey = (e) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = previous;
      opener.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const trapFocus = (e) => {
    if (e.key !== "Tab") return;
    const items = e.currentTarget.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])");
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const move = reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT_EXPO };
  const hidden = phone ? { y: "100%" } : { x: "100%" };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={move}
            className="absolute inset-0 bg-[rgb(0_0_0/0.5)]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label ?? (typeof title === "string" ? title : undefined)}
            onKeyDown={trapFocus}
            initial={hidden}
            animate={{ x: 0, y: 0 }}
            exit={hidden}
            transition={move}
            className={`absolute flex flex-col bg-canvas ${
              phone
                ? fullOnPhone
                  ? "inset-0 h-[100dvh]"
                  : "inset-x-0 bottom-0 max-h-[85dvh] border-t border-ink"
                : "inset-y-0 right-0 h-[100dvh] w-[26rem] border-l border-line"
            }`}
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-gutter sm:h-16">
              <h2 className="font-display text-2xl uppercase leading-none">{title}</h2>
              <button
                ref={closeButton}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-3 grid h-tap w-tap place-items-center text-ink hover:text-accent"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter py-6">{children}</div>
            {footer && (
              <div className="shrink-0 border-t border-line px-gutter py-3 pb-[calc(0.75rem+var(--safe-bottom))]">{footer}</div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
