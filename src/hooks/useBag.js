// The bag: its lines, count, totals and checkout (docs/STOREFRONT_PLAN.md §5 step 5).
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useCartContext } from "../context/CartContext";

/** Every line in the bag, flattened from the cart's per-product lists. */
const linesOf = (cart) => Object.values(cart ?? {}).flat();

/**
 * The bag and what to do with it: lines, totals, and checkout, which hands
 * the order summary to /place-order exactly as before.
 */
export default function useBag() {
  const ctx = useCartContext();
  const { cart, getCartAmount, getCartOriginalAmount, isLoading, error, checkoutBlockedReason, navigate } = ctx;
  const [total, setTotal] = useState(0);
  const [original, setOriginal] = useState(0);
  const lines = linesOf(cart);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  useEffect(() => {
    let live = true;
    Promise.all([getCartAmount(), getCartOriginalAmount()])
      .then(([amount, before]) => {
        if (!live) return;
        setTotal(amount);
        setOriginal(before);
      })
      .catch((err) => console.error("Could not total the bag:", err));
    return () => {
      live = false;
    };
  }, [cart, getCartAmount, getCartOriginalAmount]);

  /** Goes to checkout; false when the bag can't be bought yet. */
  const checkout = () => {
    if (!lines.length || isLoading || error) return false;
    // Server cart: an item that can't be bought blocks checkout, with why.
    if (checkoutBlockedReason) {
      toast.error(checkoutBlockedReason);
      return false;
    }
    const itemsTotal = lines.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const originalTotal = lines.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0);
    const cartSummary = {
      items: lines.map((item) => ({
        id: item.product._id,
        name: item.product.name,
        sku: item.product.sku,
        quantity: item.quantity,
        price: item.product.price,
        mrp: item.product.mrp,
        weight: item.product.weight,
        size: item.size,
        color: item.color,
        image: item.product.image,
        subtotal: item.product.price * item.quantity,
      })),
      summary: {
        noOfItems: count,
        totalAmount: itemsTotal,
        itemCount: lines.length,
        originalAmount: originalTotal,
        finalTotal: itemsTotal,
      },
      orderDetails: {
        createdAt: new Date().toISOString(),
        currency: "INR",
        status: "pending",
      },
    };
    navigate("/place-order", { state: { cartSummary }, replace: false });
    return true;
  };

  return { ...ctx, lines, count, total, original, checkout };
}

