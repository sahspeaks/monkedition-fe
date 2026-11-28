import { forwardRef } from "react";
import { Heart, Share2 } from "lucide-react";
import { toast } from "react-toastify";
import { colorMap } from "../../context/CollectionsContext";
import BracketButton from "../ui/BracketButton";
import Choice from "../ui/Choice";
import { BadgeTag } from "../ui/Tag";
import { Accordion, AccordionItem } from "../ui/Accordion";

const rupees = (n) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;

/** ★★★★☆ 4.2 (12) — or nothing when there are no reviews. */
export function Rating({ average, count, onClick }) {
  if (!count) return null;
  const filled = Math.round(average);
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-tap items-center gap-2 font-mono text-label uppercase hover:text-accent">
      <span aria-hidden="true" className="tracking-[0.15em] text-accent">
        {"★".repeat(filled)}
        <span className="text-line">{"★".repeat(5 - filled)}</span>
      </span>
      <span>
        {average.toFixed(1)} ({count})
      </span>
      <span className="sr-only">out of 5. Read reviews</span>
    </button>
  );
}

async function share(product) {
  const url = window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({ title: product.name, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch (error) {
    if (error?.name !== "AbortError") toast.error("Couldn't share this link");
  }
}

/**
 * Everything to choose and buy: badge, name, price, colour, size, the two
 * actions, then details in `TITLE +` rows. `buyRef` marks the action buttons
 * so the phone bar can appear once they scroll away.
 */
const BuyPanel = forwardRef(function BuyPanel(
  {
    product,
    selectedColor,
    onColor,
    size,
    onSize,
    isAvailable,
    onAdd,
    onBuy,
    liked,
    onLike,
    rating,
    onShowReviews,
    onSizeChart,
    sizeError,
  },
  buyRef,
) {
  const soldOut = product.stock <= 0;
  const onSale = product.mrp > product.price;
  const discount = product.discountPercentage || (onSale ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0);
  const colours = product.colours?.length ? product.colours : (product.color ?? []).map((code) => ({ code }));
  const colourName = colours.find((c) => c.code === selectedColor)?.name;
  const lowStock = !soldOut && product.stock <= 10;
  const description = (product.description ?? "")
    .split(".")
    .map((line) => line.trim())
    .filter(Boolean);
  const extra = (product.addInfo ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {soldOut ? <BadgeTag badge="sold-out" /> : product.badge && <BadgeTag badge={product.badge} discountPercent={discount} />}
        </div>
        <div className="-mr-3 -mt-2 flex">
          <button
            type="button"
            onClick={onLike}
            aria-pressed={liked}
            aria-label={liked ? "Remove from favourites" : "Save to favourites"}
            className="grid h-tap w-tap place-items-center text-ink hover:text-accent"
          >
            <Heart className={`h-5 w-5 ${liked ? "fill-accent text-accent" : ""}`} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => share(product)}
            aria-label="Share"
            className="grid h-tap w-tap place-items-center text-ink hover:text-accent"
          >
            <Share2 className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <h1 className="mt-3 font-display text-h2 uppercase">{product.name}</h1>
      <Rating average={rating[0]} count={rating[1]} onClick={onShowReviews} />

      <div className="mt-4 flex flex-wrap items-baseline gap-x-3 font-mono tabular-nums">
        <span className="text-2xl">{rupees(product.price)}</span>
        {onSale && (
          <>
            <s className="text-muted">{rupees(product.mrp)}</s>
            <span className="text-label uppercase text-accent">Save {discount}%</span>
          </>
        )}
      </div>
      <p className="mt-1 font-mono text-[0.6875rem] uppercase text-muted">Inclusive of all taxes</p>

      {/* Colour */}
      {colours.length > 0 && (
        <fieldset className="mt-8">
          <legend className="label mb-3">
            Colour{colourName && <span className="text-muted">: {colourName}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colours.map((colour) => {
              const selected = colour.code === selectedColor;
              return (
                <button
                  key={colour.code}
                  type="button"
                  onClick={() => onColor(colour.code)}
                  aria-pressed={selected}
                  aria-label={colour.name ?? colour.code}
                  title={colour.name ?? colour.code}
                  className={`grid h-tap w-tap place-items-center border transition-colors ${selected ? "border-ink" : "border-transparent hover:border-line"}`}
                >
                  <span
                    className={`block h-8 w-8 border border-[rgb(0_0_0/0.15)] ${colour.hex ? "" : colorMap[colour.code] ?? ""}`}
                    style={colour.hex ? { backgroundColor: colour.hex } : undefined}
                  />
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Size */}
      {product.size?.length > 0 && (
        <fieldset id="size-picker" className="mt-6 scroll-mt-28">
          <div className="mb-3 flex items-baseline justify-between">
            <legend className={`label ${sizeError ? "text-accent" : ""}`}>
              {sizeError ? "Pick a size" : "Size"}
              {size && <span className="text-muted">: {size}</span>}
            </legend>
            {onSizeChart && (
              <button type="button" onClick={onSizeChart} className="label text-muted underline hover:text-accent">
                Size chart
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {product.size.map((item) => {
              const available = isAvailable(selectedColor, item);
              return (
                <Choice
                  key={item}
                  selected={item === size}
                  disabled={!available}
                  title={available ? undefined : "Sold out in this colour"}
                  onClick={() => onSize(item)}
                  className="min-w-[3.25rem]"
                >
                  {item}
                </Choice>
              );
            })}
          </div>
          <p className="mt-3 font-mono text-[0.6875rem] uppercase text-muted">
            The size chart is in the photos. No exchanges for size, so measure first.
          </p>
        </fieldset>
      )}

      {lowStock && <p className="mt-4 font-mono text-label uppercase text-accent">Only {product.stock} left</p>}

      {/* Actions */}
      <div ref={buyRef} className="mt-6 grid gap-2">
        <BracketButton variant="solid" size="lg" full onClick={onAdd} disabled={soldOut}>
          {soldOut ? "Sold out" : "Add to bag"}
        </BracketButton>
        {!soldOut && (
          <BracketButton variant="dark" size="lg" full onClick={onBuy}>
            Buy now
          </BracketButton>
        )}
      </div>

      <Accordion className="mt-8">
        {(product.weightGrams != null || product.details?.length > 0) && (
          <AccordionItem title="Details" defaultOpen>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
              {product.weightGrams != null && (
                <>
                  <dt className="font-mono text-label uppercase text-muted">Net weight</dt>
                  <dd>{product.weightGrams} g</dd>
                </>
              )}
              {product.details?.map((item) => {
                const [key, ...value] = item.split(":");
                return (
                  <div key={item} className="contents">
                    <dt className="font-mono text-label uppercase text-muted">{key.trim()}</dt>
                    <dd>{value.join(":").trim()}</dd>
                  </div>
                );
              })}
            </dl>
          </AccordionItem>
        )}
        {description.length > 0 && (
          <AccordionItem title="Description">
            <ul className="list-disc space-y-1 pl-4">
              {description.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </AccordionItem>
        )}
        {extra.length > 0 && (
          <AccordionItem title="Additional info">
            <div className="space-y-2">
              {extra.map((line) => {
                const [heading, ...rest] = line.split(":");
                return rest.length ? (
                  <p key={line}>
                    <span className="font-mono text-label uppercase text-muted">{heading.trim()}:</span> {rest.join(":").trim()}
                  </p>
                ) : (
                  <p key={line}>{line}</p>
                );
              })}
            </div>
          </AccordionItem>
        )}
        <AccordionItem title="Shipping & returns">
          <ul className="list-disc space-y-1 pl-4">
            <li>Free shipping across India on prepaid orders; a small fee applies to cash on delivery.</li>
            <li>Dispatched in 1–2 business days. Delivery in 3–5 working days in metro cities, 3–7 elsewhere.</li>
            <li>Returns for manufacturing defects within 7 days of delivery. No returns or exchanges for size.</li>
          </ul>
        </AccordionItem>
      </Accordion>
    </div>
  );
});

export default BuyPanel;
