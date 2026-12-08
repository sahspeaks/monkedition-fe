// Responsive images (docs/STOREFRONT_PLAN.md §3.2): ask Cloudinary for the
// width the screen needs, in the best format the browser takes.

const UPLOAD = "/image/upload/";

/** Whether Cloudinary can resize this URL (ours, and not already transformed). */
const resizable = (url) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes(UPLOAD)) return false;
  const rest = url.split(UPLOAD)[1] ?? "";
  // "v123/…" or "folder/…" is untransformed; "w_400,…/…" already has one.
  return !/^[a-z]{1,3}_[^/]*\//.test(rest);
};

/** The URL at `width` px with automatic format and quality; other URLs unchanged. */
export const sized = (url, width) =>
  resizable(url) ? url.replace(UPLOAD, `${UPLOAD}f_auto,q_auto,c_limit,w_${width}/`) : url;

/** `srcSet` for the given widths, or undefined when the URL can't be resized. */
export const srcSetFor = (url, widths = [360, 540, 720, 1080]) =>
  resizable(url) ? widths.map((w) => `${sized(url, w)} ${w}w`).join(", ") : undefined;

/** `sizes` for a product grid: 2 columns on phones, 3 on tablets, 4 on desktop. */
export const GRID_SIZES = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";
