// Black, white and orange only.
const COLOURS = {
  accent: "bg-accent text-on-accent",
  ink: "bg-ink text-paper",
  paper: "border border-ink bg-paper text-ink",
  outline: "border border-accent bg-paper text-ink",
};

/** Small monospace caps in a pill. Pills are only ever used for tags. */
export default function Tag({ color = "ink", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[0.6875rem] uppercase leading-none tracking-[0.04em] ${COLOURS[color]} ${className}`}
    >
      {children}
    </span>
  );
}

// The badge codes the catalog API returns (monkedition-be badgeFor).
const BADGES = {
  "sold-out": { color: "ink", label: "Sold out" },
  "staff-pick": { color: "paper", label: "Staff pick" },
  new: { color: "accent", label: "New" },
  sale: { color: "accent", label: "Sale" },
  "top-rated": { color: "ink", label: "Top rated" },
  "low-stock": { color: "outline", label: "Low stock" },
};

/** A product's badge as a tag; nothing for an unknown or empty badge. */
export function BadgeTag({ badge, discountPercent = 0, className = "" }) {
  const spec = BADGES[badge];
  if (!spec) return null;
  const label = badge === "sale" && discountPercent > 0 ? `-${discountPercent}%` : spec.label;
  return (
    <Tag color={spec.color} className={className}>
      {label}
    </Tag>
  );
}
