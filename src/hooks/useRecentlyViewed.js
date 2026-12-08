import { useEffect, useState } from "react";

// Products this visitor opened, newest first, kept in their browser only.
const KEY = "monk-recently-viewed";
const LIMIT = 12;

const read = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return []; // blocked or corrupt storage: start fresh
  }
};

/** Called by the product page once a product has loaded. */
export const rememberViewed = (product) => {
  if (!product?._id) return;
  const entry = {
    _id: product._id,
    name: product.name,
    image: product.image,
    hoverImage: product.hoverImage ?? null,
    price: product.price,
    mrp: product.mrp,
    color: product.color ?? [],
    colours: product.colours ?? [],
  };
  try {
    const list = [entry, ...read().filter((item) => item._id !== entry._id)].slice(0, LIMIT);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked: nothing is remembered */
  }
};

/** The visitor's recently viewed products, optionally leaving one out. */
export default function useRecentlyViewed(excludeId) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    setItems(read().filter((item) => item._id !== excludeId));
  }, [excludeId]);
  return items;
}
