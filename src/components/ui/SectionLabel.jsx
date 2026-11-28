/**
 * "01. JUST DROPPED": a numbered section heading in the accent colour,
 * with an optional link on the right (e.g. a `[ VIEW ALL ]` BracketButton).
 */
export default function SectionLabel({ index, children, action, as: Heading = "h2", className = "" }) {
  const number = typeof index === "number" ? String(index).padStart(2, "0") : index;
  return (
    <div className={`flex items-end justify-between gap-4 ${className}`}>
      <Heading className="font-display text-2xl uppercase leading-none text-accent sm:text-3xl">
        {number != null && <span>{number}. </span>}
        {children}
      </Heading>
      {action}
    </div>
  );
}
