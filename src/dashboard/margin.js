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
