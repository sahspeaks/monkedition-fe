import { useCallback } from "react";
import { toast } from "react-toastify";
import { useWishlist } from "../context/WhislistContext";

/** Whether a product is in favourites, and a toggle that says what happened. */
export default function useLikes() {
  const { wishlistItems = [], addToWishlist, removeFromWishlist } = useWishlist() || {};

  const isLiked = useCallback(
    (id) => wishlistItems?.some((entry) => entry?.product?._id === id) || false,
    [wishlistItems],
  );

  const toggleLike = useCallback(
    async (id) => {
      try {
        if (isLiked(id)) {
          await removeFromWishlist(id);
          toast.success("Removed from favourites");
        } else {
          await addToWishlist(id);
          toast.success("Saved to favourites");
        }
      } catch {
        toast.error("Log in to save favourites.");
      }
    },
    [isLiked, addToWishlist, removeFromWishlist],
  );

  return { isLiked, toggleLike };
}
