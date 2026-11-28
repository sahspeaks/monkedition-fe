import { useEffect } from "react";
import { useCollections } from "../context/CollectionsContext";
import { shopAllPath } from "../lib/shopLinks";
import { BagLines, BagState, BagSummary } from "../components/bag/Bag";
import useBag from "../hooks/useBag";

/** The bag as a page (/cart): lines on the left, totals on the right. */
function Cart() {
  const bag = useBag();
  const { CollectionsData, fetchCollections } = useCollections();

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return (
    <div className="px-site pb-section pt-8 sm:pt-12">
      <h1 className="font-display text-h1 uppercase">
        Bag <span className="align-top font-mono text-label tabular-nums text-muted sm:text-base">[ {bag.count} ]</span>
      </h1>
      <BagState bag={bag} onShop={{ to: shopAllPath(CollectionsData) ?? "/" }} />
      {bag.lines.length > 0 && (
        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <div className="border-t border-line lg:col-span-7">
            <BagLines lines={bag.lines} />
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-24">
              <BagSummary bag={bag} onCheckout={bag.checkout} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
