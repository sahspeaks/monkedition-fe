// An order's progress: PLACED → CONFIRMED → PACKED → SHIPPED → DELIVERED.
const STEPS = ["Placed", "Confirmed", "Packed", "Shipped", "Delivered"];
const STEP_OF = { created: 0, payment_pending: 0, confirmed: 1, processing: 2, shipped: 3, delivered: 4 };
// Orders that left the normal path get a label instead of the bar.
const ENDED = {
  cancelled: "Cancelled",
  payment_failed: "Payment failed",
  refunded: "Refunded",
  disputed: "Under review",
};

export default function StatusTimeline({ status }) {
  const key = String(status ?? "").toLowerCase();
  if (ENDED[key]) {
    return (
      <p className="mt-4 inline-flex rounded-full border border-ink px-3 py-1 font-mono text-[0.6875rem] uppercase">
        {ENDED[key]}
      </p>
    );
  }
  const current = STEP_OF[key] ?? 0;
  const label = key === "payment_pending" ? "Awaiting payment" : STEPS[current];
  return (
    <div className="mt-4">
      <p className="sr-only">Status: {label}</p>
      <ol aria-hidden="true" className="grid grid-cols-5 gap-1">
        {STEPS.map((step, i) => (
          <li key={step}>
            <span className={`block h-1 ${i <= current ? (i === current ? "bg-accent" : "bg-ink") : "bg-line"}`} />
            <span
              className={`mt-1.5 hidden font-mono text-[0.625rem] uppercase sm:block ${
                i === current ? "text-ink" : i < current ? "text-muted" : "text-line"
              }`}
            >
              {step}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 font-mono text-[0.625rem] uppercase sm:hidden">{label}</p>
    </div>
  );
}
