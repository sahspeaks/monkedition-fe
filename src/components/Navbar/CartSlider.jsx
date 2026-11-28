import { useCollections } from "../../context/CollectionsContext";
import { shopAllPath } from "../../lib/shopLinks";
import Sheet from "../ui/Sheet";
import { BagLines, BagState, BagSummary } from "../bag/Bag";
import useBag from "../../hooks/useBag";

/**
 * The bag drawer (docs/STOREFRONT_PLAN.md §5 step 5): full screen on phones,
 * a panel from the right on wider screens. Lines scroll; the totals and
 * `[ CHECKOUT ]` stay pinned at the bottom.
 */
function CartSlider({ cartVisible, setCartVisible }) {
  const bag = useBag();
  const { CollectionsData } = useCollections();
  const close = () => setCartVisible(false);
  const shop = shopAllPath(CollectionsData) ?? "/";

  return (
    <Sheet
      open={cartVisible}
      onClose={close}
      fullOnPhone
      label={`Bag, ${bag.count} items`}
      title={
        <>
          Bag <span className="font-mono text-label tabular-nums text-muted">({bag.count})</span>
        </>
      }
      footer={bag.lines.length > 0 ? <BagSummary bag={bag} onCheckout={() => bag.checkout() && close()} /> : null}
    >
      <BagState bag={bag} onShop={{ to: shop, onClick: close }} />
      {bag.lines.length > 0 && (
        <div className="-mt-6">
          <BagLines lines={bag.lines} onNavigate={close} />
        </div>
      )}
    </Sheet>
  );
}

export default CartSlider;
