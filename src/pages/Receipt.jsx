// A printable order receipt. The business is not GST-registered yet, so this
// says plainly that it is not a tax invoice.
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api/client";

const money = (value) =>
  value ? (value.amount / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" }) : "—";

const Receipt = () => {
  const { orderNumber } = useParams();
  const [params] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const base = params.get("staff") ? "/api/v2/admin/orders" : "/api/v2/orders";

  useEffect(() => {
    api
      .get(`${base}/${encodeURIComponent(orderNumber)}`)
      .then(setOrder)
      .catch((err) => setError(err.message || "Could not load this order."));
  }, [base, orderNumber]);

  if (error) return <p role="alert" className="theme-light min-h-screen bg-paper p-8 text-center font-mono text-label uppercase text-accent">{error}</p>;
  if (!order) return <p className="theme-light min-h-screen bg-paper p-8 text-center font-mono text-label uppercase text-muted">Loading…</p>;
  const address = order.deliveryAddress ?? {};

  return (
    <main className="theme-light min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-2xl p-6 text-sm sm:p-10">
      <div className="flex justify-between gap-3 mb-6 print:hidden">
        <Link to={params.get("staff") ? `/dashboard/orders/${order.orderNumber}` : "/orders"} className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent">
          Back
        </Link>
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-tap items-center bg-accent px-5 font-mono text-label uppercase text-on-accent hover:bg-accent-hover">
          Print or save as PDF
        </button>
      </div>

      <header className="mb-6 flex flex-wrap justify-between gap-4 border-b border-ink pb-4">
        <div>
          <h1>
            <span className="font-display text-4xl uppercase leading-none">Monkedition</span>
          </h1>
          <p className="text-muted">monkedition@gmail.com</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-label uppercase">Order receipt</p>
          <p className="font-mono">{order.orderNumber}</p>
          <p className="text-muted">{new Date(order.placedAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
        </div>
      </header>

      <section className="mb-4">
        <h2 className="label mb-1 text-muted">Delivered to</h2>
        <p>{address.fullName}</p>
        <p className="text-muted">{[address.line1, address.line2, address.landmark].filter(Boolean).join(", ")}</p>
        <p className="text-muted">{address.city}, {address.state} - {address.pincode}</p>
      </section>

      <table className="w-full text-left mb-4">
        <thead className="border-b border-ink font-mono text-label uppercase text-muted">
          <tr>
            <th scope="col" className="py-2 font-medium">Item</th>
            <th scope="col" className="py-2 font-medium text-right">Qty</th>
            <th scope="col" className="py-2 font-medium text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line) => (
            <tr key={line.sku} className="border-b border-line">
              <td className="py-2">{line.name}</td>
              <td className="py-2 text-right">{line.quantity}</td>
              <td className="py-2 text-right">{money(line.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto w-full sm:w-64 space-y-1">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
        {order.discount?.amount > 0 && (
          <div className="flex justify-between"><dt>Discount</dt><dd>-{money(order.discount)}</dd></div>
        )}
        {order.codFee && <div className="flex justify-between"><dt>COD fee</dt><dd>{money(order.codFee)}</dd></div>}
        <div className="flex justify-between border-t border-ink pt-2 font-semibold"><dt>Total</dt><dd>{money(order.grandTotal)}</dd></div>
        <div className="flex justify-between text-muted">
          <dt>Payment</dt>
          <dd>{order.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"}</dd>
        </div>
      </dl>

      <p className="mt-8 text-xs text-muted">This is an order receipt, not a tax invoice.</p>
      </div>
    </main>
  );
};

export default Receipt;
