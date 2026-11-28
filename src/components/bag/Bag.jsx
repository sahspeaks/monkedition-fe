// The bag's contents, shared by the drawer (CartSlider) and the /cart page.
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useCartContext } from "../../context/CartContext";
import BracketButton from "../ui/BracketButton";
import { sized } from "../../lib/images";

const rupees = (n) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;

function Stepper({ quantity, onChange, busy, name }) {
  const button =
    "grid h-tap w-tap place-items-center font-mono text-base text-ink transition-colors hover:text-accent disabled:text-line disabled:hover:text-line";
  return (
    <div className="inline-flex items-center border border-line">
      <button type="button" aria-label={`One fewer ${name}`} disabled={busy || quantity <= 1} onClick={() => onChange(quantity - 1)} className={button}>
        −
      </button>
      <span aria-live="polite" className="min-w-6 text-center font-mono text-label tabular-nums">
        {quantity}
      </span>
      <button type="button" aria-label={`One more ${name}`} disabled={busy} onClick={() => onChange(quantity + 1)} className={button}>
        +
      </button>
    </div>
  );
}

/** One line: photo, name, colour and size, price, quantity, remove. */
function BagLine({ item, onOpen }) {
  const { updateQuantity, removeCartItem } = useCartContext();
  const [busy, setBusy] = useState(false);
  const { product } = item;
  const colour = product.colours?.find((c) => c.code === item.color)?.name ?? item.color;
  const href = `/product/${product._id}`;

  const run = async (action) => {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (result?.ok === false) toast.error(result.message);
  };

  return (
    <li className={`flex gap-4 border-b border-line py-5 ${item.issue ? "opacity-60" : ""}`}>
      <Link to={href} onClick={onOpen} className="block w-20 shrink-0 sm:w-24">
        <div className="aspect-[4/5] overflow-hidden bg-photo">
          {product.image && <img src={sized(product.image, 240)} alt="" className="h-full w-full object-cover" />}
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3 font-mono text-label uppercase">
          <Link to={href} onClick={onOpen} className="line-clamp-2 hover:text-accent">
            {product.name}
          </Link>
          <span className="shrink-0 tabular-nums">{rupees(product.price * item.quantity)}</span>
        </div>
        <p className="mt-1 font-mono text-label uppercase text-muted">
          {[colour, item.size && `Size ${item.size}`].filter(Boolean).join(" · ")}
        </p>
        {product.mrp > product.price && (
          <p className="font-mono text-label tabular-nums text-muted">
            <s>{rupees(product.mrp * item.quantity)}</s>
          </p>
        )}
        {item.issue && <p className="mt-1 font-mono text-label uppercase text-accent">Can&apos;t be bought right now</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <Stepper
            quantity={item.quantity}
            busy={busy}
            name={product.name}
            onChange={(quantity) => run(() => updateQuantity(product._id, item.size, item.color, quantity))}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => removeCartItem(product._id, item.size, item.color))}
            className="min-h-tap font-mono text-label uppercase text-muted underline hover:text-accent"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export function BagLines({ lines, onNavigate }) {
  return (
    <ul>
      {lines.map((item) => (
        <BagLine key={`${item.product._id}-${item.color}-${item.size}`} item={item} onOpen={onNavigate} />
      ))}
    </ul>
  );
}

/** Totals and the checkout button. */
export function BagSummary({ bag, onCheckout }) {
  const saved = bag.original - bag.total;
  const disabled = !bag.lines.length || bag.isLoading || Boolean(bag.error);
  return (
    <div className="font-mono text-label uppercase">
      {saved > 0 && (
        <div className="flex justify-between py-1 text-muted">
          <span>You save</span>
          <span className="tabular-nums text-accent">−{rupees(saved)}</span>
        </div>
      )}
      <div className="flex justify-between py-1 text-muted">
        <span>Shipping</span>
        <span>Free on prepaid</span>
      </div>
      <div className="flex items-baseline justify-between border-t border-line pt-3 text-base">
        <span>Subtotal</span>
        <span className="tabular-nums">{rupees(bag.total)}</span>
      </div>
      <p className="mt-1 text-[0.6875rem] normal-case text-muted">Taxes included. Cash on delivery has a small extra fee.</p>
      {bag.checkoutBlockedReason && !bag.error && (
        <p role="alert" className="mt-3 border border-accent p-3 normal-case text-ink">
          {bag.checkoutBlockedReason}
        </p>
      )}
      <BracketButton variant="solid" size="lg" full className="mt-4" disabled={disabled} onClick={onCheckout}>
        Checkout
      </BracketButton>
    </div>
  );
}

/** Empty, loading and error states. */
export function BagState({ bag, onShop }) {
  if (bag.isLoading && !bag.lines.length) {
    return <p className="py-16 font-mono text-label uppercase text-muted">Loading your bag…</p>;
  }
  if (bag.error) {
    return (
      <div className="py-16">
        <p className="font-display text-h3 uppercase">Couldn&apos;t load your bag</p>
        <p className="mt-2 text-sm text-muted">{bag.error.message || "Something went wrong."} Refresh to try again.</p>
      </div>
    );
  }
  if (!bag.lines.length) {
    return (
      <div className="py-16">
        <p className="font-display text-h2 uppercase">Your bag is empty</p>
        <p className="mt-2 text-sm text-muted">Nothing in here yet.</p>
        <BracketButton variant="accent" className="-ml-2 mt-4" {...onShop}>
          Start shopping
        </BracketButton>
      </div>
    );
  }
  return null;
}
