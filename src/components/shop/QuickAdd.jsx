import { useState } from "react";
import { toast } from "react-toastify";
import { getProductDetail } from "../../api/catalog";
import { useCartContext } from "../../context/CartContext";
import { sizesIn } from "../../utils/collectionFilters";

const stop = (e) => {
  e.preventDefault();
  e.stopPropagation();
};

/**
 * `[ + ]` on a product card (mouse only): opens the sizes in stock for the
 * card's colour; picking one adds it to the bag. The product's details load
 * on the first click, since list results don't carry stock per size.
 */
export default function QuickAdd({ id, name, colour }) {
  const { addToCart } = useCartContext();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [status, setStatus] = useState("idle"); // idle, loading, failed
  const [adding, setAdding] = useState(null);

  const show = async (e) => {
    stop(e);
    setOpen(true);
    if (detail || status === "loading") return;
    setStatus("loading");
    try {
      setDetail(await getProductDetail(id));
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  };

  const code = colour ?? detail?.color?.[0];
  const variants = (detail?.variants ?? []).filter((v) => v.colour?.code === code);
  const sizes = sizesIn(variants.map((v) => ({ size: [String(v.size).toUpperCase()] })));
  const inStock = (size) => variants.some((v) => String(v.size).toUpperCase() === size && v.available);

  const add = async (e, size) => {
    stop(e);
    setAdding(size);
    const result = await addToCart(id, size, code, detail);
    setAdding(null);
    if (result?.ok === false) {
      toast.error(result.message);
      return;
    }
    toast.success(`${name} (${size}) added to bag`);
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={show}
        aria-label={`Quick add ${name}`}
        className="absolute bottom-2 right-2 bg-always-white px-3 py-2 font-mono text-label uppercase text-always-black opacity-0 transition-opacity duration-300 hover:bg-accent focus-visible:opacity-100 group-hover:opacity-100"
      >
        [ + ]
      </button>
    );
  }

  return (
    <div
      onClick={stop}
      onMouseLeave={() => setOpen(false)}
      className="absolute inset-x-2 bottom-2 bg-always-white p-2 text-always-black"
    >
      <div className="mb-2 flex items-center justify-between font-mono text-[0.6875rem] uppercase">
        <span>Add size</span>
        <button type="button" onClick={(e) => (stop(e), setOpen(false))} aria-label="Close sizes" className="px-1 hover:text-accent">
          ✕
        </button>
      </div>
      {status === "loading" && <p className="py-2 font-mono text-[0.6875rem] uppercase">Loading…</p>}
      {status === "failed" && <p className="py-2 font-mono text-[0.6875rem] uppercase">Couldn&apos;t load sizes</p>}
      {detail && (
        <div className="flex flex-wrap gap-1">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              disabled={!inStock(size) || adding != null}
              onClick={(e) => add(e, size)}
              className="min-h-9 min-w-9 border border-always-black px-2 font-mono text-[0.6875rem] uppercase transition-colors hover:bg-accent disabled:border-[rgb(0_0_0/0.15)] disabled:text-[rgb(0_0_0/0.35)] disabled:line-through disabled:hover:bg-transparent"
            >
              {adding === size ? "…" : size}
            </button>
          ))}
          {!sizes.length && <p className="py-2 font-mono text-[0.6875rem] uppercase">Sold out</p>}
        </div>
      )}
    </div>
  );
}
