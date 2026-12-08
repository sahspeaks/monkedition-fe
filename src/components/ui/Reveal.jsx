import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT_EXPO, duration } from "../../lib/motion";

/** Fades its children up the first time they scroll into view. */
export function Reveal({ children, delay = 0, y = 24, as = "div", className = "" }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: duration(0.9), ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </Tag>
  );
}

/**
 * A headline revealed word by word, each word rising out of a mask.
 * Screen readers get the plain text once.
 */
export function SplitReveal({ text, as = "h2", className = "", delay = 0, stagger = 0.06 }) {
  const reduce = useReducedMotion();
  const Heading = as;
  const words = String(text).split(/\s+/).filter(Boolean);
  if (reduce) return <Heading className={className}>{text}</Heading>;
  return (
    <Heading className={className} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] align-top">
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: true }}
              transition={{ duration: duration(1), ease: EASE_OUT_EXPO, delay: delay + i * stagger }}
            >
              {word}
            </motion.span>
          </span>
          {/* a real space between masks, so long headlines wrap on phones */}
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </Heading>
  );
}
