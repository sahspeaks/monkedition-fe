// Margin = selling price minus the base price (what Qikink charges per piece),
// before shipping. Only admins ever see either.

const rupees = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** { amount, percent } or null when either number is missing. */
export const marginOf = (price, baseCost) => {
  const p = Number(price);
  if (!(p > 0) || baseCost === "" || baseCost == null || !Number.isFinite(Number(baseCost))) return null;
  const amount = p - Number(baseCost);
  return { amount, percent: Math.round((amount / p) * 100) };
};

/** "Margin ₹417 (42%) before shipping" */
export const marginText = (price, baseCost) => {
  const m = marginOf(price, baseCost);
  return m && `Margin ${rupees(m.amount)} (${m.percent}%) before shipping`;
};

export { rupees };

// --- cost price (CP): what one order of a product costs us ------------------
// Qikink's charges per order, before 18% GST. Change them here.
export const CHARGES = [
  { key: "box", label: "Box packing", amount: 15 },
  { key: "rush", label: "Rush order", amount: 50 },
  { key: "courier", label: "Courier", amount: 54 },
];
export const GST = 0.18;
const paise = (n) => Math.round(n * 100) / 100;

/** A charge with GST on top, e.g. 15 → 17.7. */
export const withGst = (amount) => paise(amount * (1 + GST));

/** Base cost + every charge with GST, or null without a base cost. */
export const costPrice = (baseCost) =>
  baseCost == null || baseCost === "" ? null : paise(Number(baseCost) + CHARGES.reduce((sum, c) => sum + withGst(c.amount), 0));

/** "₹548.50", "₹17.70" */
export const rupeesExact = (n) => `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// --- MonkEdition's own charges per order, as a % of the selling price -------
// Razorpay's 2% fee plus 18% GST on it = 2.36%. Add more lines here.
export const MONK_CHARGES = [{ key: "razorpay", label: "Razorpay", percent: 2.36 }];

/** Each charge for a selling price, and their total. */
export const monkCharges = (price) => {
  const items = MONK_CHARGES.map((c) => ({ ...c, amount: paise((Number(price) * c.percent) / 100) }));
  return { items, total: paise(items.reduce((sum, c) => sum + c.amount, 0)) };
};
