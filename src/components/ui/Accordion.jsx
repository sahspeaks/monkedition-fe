import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_OUT_EXPO } from "../../lib/motion";

/** One `TITLE +` row that opens to show its content. */
export function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="flex min-h-[3.25rem] w-full items-center justify-between gap-4 text-left font-mono text-label uppercase text-ink transition-colors hover:text-accent"
        >
          {title}
          <span aria-hidden="true" className="w-[1ch] text-center text-base">
            {open ? "−" : "+"}
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-sm leading-relaxed text-ink/80">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Accordion({ children, className = "" }) {
  return <div className={`border-t border-line ${className}`}>{children}</div>;
}
