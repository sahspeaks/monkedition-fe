import { useParams } from "react-router-dom";
import BracketButton from "../components/ui/BracketButton";

/** Shown after an order is placed (docs/STOREFRONT_PLAN.md §5 step 9). */
const SuccessPage = () => {
  const { qiKinkOrderId } = useParams();

  return (
    <div className="px-site flex min-h-[70vh] flex-col justify-center py-section">
      <p className="label text-accent">Order placed</p>
      <h1 className="mt-2 font-display text-display uppercase">
        Thank <span className="text-accent">you</span>
      </h1>
      <p className="mt-6 max-w-md text-muted">Your order has been placed. We&apos;ll email you about your order.</p>

      <dl className="mt-8 max-w-md border-y border-ink font-mono text-label uppercase">
        <div className="flex justify-between gap-4 border-b border-line py-3">
          <dt className="text-muted">Order ID</dt>
          <dd className="break-all text-right">{qiKinkOrderId}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-muted">Delivery</dt>
          <dd className="text-right">Dispatched in 1–2 business days, then 3–7 working days</dd>
        </div>
      </dl>

      <div className="-ml-2 mt-6 flex flex-wrap gap-x-6">
        <BracketButton to="/orders" variant="accent">
          View orders
        </BracketButton>
        <BracketButton to="/">Back to home</BracketButton>
      </div>
    </div>
  );
};

export default SuccessPage;
