// The parts of the product page around the buy panel.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ReviewBox from "../ReviewBox";
import ReviewForm from "../ReviewForm";
import BracketButton from "../ui/BracketButton";
import SectionLabel from "../ui/SectionLabel";
import { Accordion, AccordionItem } from "../ui/Accordion";
import { EASE_OUT_EXPO } from "../../lib/motion";

const rupees = (n) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;

/**
 * Phones and tablets: price and `[ ADD TO BAG ]` pinned just above the bottom
 * navigation once the panel's own buttons have scrolled out of view.
 */
export function StickyBuyBar({ watch, price, size, soldOut, onAdd }) {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  // Checked on every scroll (once per frame): an IntersectionObserver misses
  // jumps that skip past the buttons, like the reviews link or a fast fling.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const target = watch.current;
      // Only once the buttons are above the screen, not before reaching them.
      setShow(Boolean(target) && target.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [watch]);

  return (
    <AnimatePresence>
      {show && !soldOut && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE_OUT_EXPO }}
          className="fixed inset-x-0 bottom-[calc(3.5rem+var(--safe-bottom))] z-30 border-t border-ink bg-canvas lg:hidden"
        >
          <div className="px-site flex items-center gap-4 py-2">
            <div className="font-mono text-label uppercase tabular-nums">
              <p>{rupees(price)}</p>
              <p className="text-muted">{size ? `Size ${size}` : "Pick a size"}</p>
            </div>
            <BracketButton variant="solid" size="lg" className="flex-1" onClick={onAdd}>
              Add to bag
            </BracketButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Reviews: the buyer's own form (when they can review) and everyone's reviews. */
export function Reviews({ productId, reviews, rating, index }) {
  const [all, setAll] = useState(false);
  const shown = all ? reviews : reviews.slice(0, 4);
  return (
    <section id="reviews" className="px-site mt-section scroll-mt-24">
      <SectionLabel index={index}>
        Reviews{" "}
        {rating[1] > 0 && (
          <span className="font-mono text-label normal-case text-muted">
            ★ {rating[0].toFixed(1)} · {rating[1]}
          </span>
        )}
      </SectionLabel>
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ReviewForm productId={productId} />
          {!reviews.length && (
            <p className="text-muted">
              No reviews yet. Reviews come from customers once their order has arrived.
            </p>
          )}
        </div>
        {reviews.length > 0 && (
          <div className="lg:col-span-8">
            <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
              {shown.map((review, i) => (
                <ReviewBox key={i} review={review} />
              ))}
            </div>
            {reviews.length > shown.length && (
              <BracketButton className="mt-4 -ml-2" onClick={() => setAll(true)}>
                Show all {reviews.length} reviews
              </BracketButton>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// Answers come from the shipping and returns policies (/shipping, /return).
const FAQ = [
  {
    q: "How long does delivery take?",
    a: "Orders are dispatched in 1–2 business days. Delivery takes 3–5 working days in metro cities and 3–7 working days elsewhere in India.",
  },
  {
    q: "Is shipping free?",
    a: "Yes, across India on prepaid orders. Cash on delivery has a small extra fee for the carrier's cash handling.",
  },
  {
    q: "Can I return or exchange it?",
    a: "We accept returns for manufacturing defects (holes, tears or damage) within 7 days of delivery. We can't take returns or exchanges for size, so please check the size chart in the photos first.",
  },
  {
    q: "When will I get my refund?",
    a: "Refunds are processed within 14 business days of approval: to your original payment method for prepaid orders, or to your bank account for cash on delivery.",
  },
  {
    q: "Can I cancel my order?",
    a: "Cash on delivery orders can be cancelled before dispatch. Prepaid orders are final.",
  },
];

export function ProductFaq({ index }) {
  return (
    <section className="px-site mt-section">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionLabel index={index}>FAQ</SectionLabel>
          <p className="mt-3 max-w-xs text-sm text-muted">
            More in our{" "}
            <a href="/shipping" className="underline hover:text-accent">
              shipping
            </a>{" "}
            and{" "}
            <a href="/return" className="underline hover:text-accent">
              returns
            </a>{" "}
            policies.
          </p>
        </div>
        <Accordion className="lg:col-span-8">
          {FAQ.map((item) => (
            <AccordionItem key={item.q} title={item.q}>
              {item.a}
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
