import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { ProductItem } from "../components/ProductItem";
import { useWishlist } from "../context/WhislistContext";
import { useAuth } from "../context/NewAuthContext";
import { useCollections } from "../context/CollectionsContext";
import { shopAllPath } from "../lib/shopLinks";
import BracketButton from "../components/ui/BracketButton";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { Notice } from "../components/shop/ShopBits";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4";

/** Favourites (docs/STOREFRONT_PLAN.md §5 step 7): the saved products, removable with ✕. */
const Wishlist = () => {
  const { wishlistItems, loading, error, removeFromWishlist } = useWishlist();
  const { user, isLoading: authLoading } = useAuth();
  const { CollectionsData } = useCollections();
  // Hidden at once on ✕, and brought back if removing fails.
  const [removing, setRemoving] = useState(new Set());

  const items = (wishlistItems || []).filter((item) => item?.product?._id && !removing.has(item.product._id));
  const shop = shopAllPath(CollectionsData) ?? "/";

  const remove = async (productId) => {
    setRemoving((prev) => new Set(prev).add(productId));
    try {
      await removeFromWishlist(productId);
      toast.success("Removed from favourites");
    } catch (err) {
      console.error("Failed to remove item from wishlist:", err);
      toast.error("Couldn't remove it. Try again.");
      setRemoving((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const body = () => {
    if (!user && !authLoading) {
      return (
        <Notice
          title="Log in to see favourites"
          action={<BracketButton to="/login?returnTo=%2Fwishlist" variant="accent">Log in</BracketButton>}
        >
          Tap the ♡ on any product to save it here.
        </Notice>
      );
    }
    if (loading || authLoading) {
      return (
        <div className={GRID}>
          {Array.from({ length: 4 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      );
    }
    if (error) {
      return <Notice title="Couldn't load favourites">{String(error)} Refresh to try again.</Notice>;
    }
    if (!items.length) {
      return (
        <Notice title="Nothing saved yet" action={<BracketButton to={shop} variant="accent">Start shopping</BracketButton>}>
          Tap the ♡ on any product to save it here.
        </Notice>
      );
    }
    return (
      <div className={GRID}>
        {items.map(({ product }) => (
          <ProductItem
            key={product._id}
            id={product._id}
            name={product.name || ""}
            image={product.image || ""}
            hoverImage={product.hoverImage}
            badge={product.badge}
            mrp={product.mrp}
            price={product.price || 0}
            colors={product.color}
            like
            fromWishlist
            quickAdd
            onLikeClick={() => remove(product._id)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="px-site pb-section pt-8 sm:pt-12">
      <ToastContainer />
      <h1 className="font-display text-h1 uppercase">
        Favourites{" "}
        {user && !loading && (
          <span className="align-top font-mono text-label tabular-nums text-muted sm:text-base">[ {items.length} ]</span>
        )}
      </h1>
      <div className="mt-8">{body()}</div>
    </div>
  );
};

export default Wishlist;
