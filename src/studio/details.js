// Product details rules, shared by step 6 (the form) and steps.js (Next).
// They match the product editor and the backend's product body: name, a
// description, at least one detail line, a category, a product type, a price
// above zero, a discount of 0–90 % and at least one size.

export const detailLines = (text) =>
  String(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** The MRP the shop shows, as the backend works it out (legacy Product model). */
export const mrpOf = (price, discount) => {
  const p = Number(price) || 0;
  const d = Number(discount) || 0;
  if (!p || d <= 0 || d >= 100) return p;
  return Math.round(((p * 100) / (100 - d)) * 100) / 100;
};

// Default copy for a new oversized tee; the person can change any of it.
export const defaultDescription = (name) =>
  `Step up your style with our ${name.trim() || "oversized tee"}, expertly crafted from a durable and soft 240 GSM, 100% cotton fabric • We've enhanced the material with a specialized super combed and bio-washed process, giving it a smooth, luxurious feel that's soft against your skin • The shirt is also pre-shrunk to ensure a perfect fit that lasts, while the Lycra ribbed neckline prevents stretching and maintains its shape • Designed with a modern unisex oversized fit, this tee is a must-have for any fan looking for both premium quality and iconic style`;

export const DEFAULT_DETAILS = [
  "Fabric: 100% Cotton",
  "Thickness: 240 GSM (grams per square meter)",
  "Fit: Oversized, Unisex",
  "Neck: Lycra Ribbed",
  "Features: Super Combed, Pre-Shrunk, Bio-Washed",
].join("\n");

export const DEFAULT_ADD_INFO =
  "Washing Instructions: Machine wash cold, inside-out, on a gentle cycle. Use mild detergent and wash with similar colors. Tumble dry low or hang-dry in the shade. Do not iron on the print. Use non-chlorine bleach only when necessary.";

/** A new name, and the description too while it is still the untouched default. */
export const renamed = (current, name) =>
  current.description === defaultDescription(current.name) ? { name, description: defaultDescription(name) } : { name };

/**
 * What typing an MRP changes. With a price, the discount becomes the whole
 * percent closest to that MRP; without one, the price comes from the MRP and
 * the discount. The shop works the MRP back out from price and discount, so it
 * can land a rupee or two off the number typed.
 */
export const fromMrp = (mrp, price, discount) => {
  const m = Number(mrp) || 0;
  const p = Number(price) || 0;
  if (m <= 0) return { discount: "0" };
  if (p > 0) {
    const d = Math.min(90, Math.max(0, Math.round((1 - p / m) * 100)));
    return { discount: String(d) };
  }
  const d = Math.min(90, Math.max(0, Number(discount) || 0));
  return { price: String(Math.round(m * (1 - d / 100))) };
};

export const EMPTY_DETAILS = () => ({
  seeded: false,
  copyFilled: false,
  name: "",
  description: "",
  details: "",
  addInfo: "",
  tags: "",
  category: "",
  productCategory: "",
  price: "",
  discount: "0",
  // what Qikink charges per piece; admins only
  baseCost: "",
  weight: "",
  sizes: ["S", "M", "L", "XL", "2XL"],
});

export const DETAIL_RULES = [
  { key: "name", section: "basics", label: "Name", missing: (x) => !x.name.trim() && "Add a product name" },
  { key: "description", section: "basics", label: "Description", missing: (x) => !x.description.trim() && "Add a description" },
  { key: "details", section: "basics", label: "At least one detail", missing: (x) => !detailLines(x.details).length && "Add at least one detail line" },
  { key: "price", section: "pricing", label: "Price", missing: (x) => !(Number(x.price) > 0) && "Set a price" },
  {
    key: "discount",
    section: "pricing",
    label: "Discount 0–90 %",
    missing: (x) => {
      const d = Number(x.discount || 0);
      return (!(d >= 0) || d > 90) && "The discount must be between 0 and 90 %";
    },
  },
  { key: "category", section: "organisation", label: "Category", missing: (x) => !x.category && "Choose a category" },
  { key: "type", section: "organisation", label: "Product type", missing: (x) => !x.productCategory && "Choose a product type" },
  { key: "sizes", section: "sizes", label: "At least one size", missing: (x) => !x.sizes?.length && "Choose at least one size" },
];

/** The first thing missing, or null. */
export const detailsMissing = (x) => {
  for (const rule of DETAIL_RULES) {
    const why = rule.missing(x);
    if (why) return why;
  }
  return null;
};
