const COLOURS = {
  green: "bg-tag-green text-ink",
  pink: "bg-tag-pink text-ink",
  blue: "bg-tag-blue text-ink",
  accent: "bg-accent text-ink",
  ink: "bg-ink text-paper",
  outline: "border border-accent bg-paper/80 text-ink",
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
  "staff-pick": { color: "pink", label: "Staff pick" },
  new: { color: "green", label: "New" },
  sale: { color: "accent", label: "Sale" },
  "top-rated": { color: "blue", label: "Top rated" },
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
