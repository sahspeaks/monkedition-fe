import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { rememberViewed } from "../hooks/useRecentlyViewed";
import { useCollections } from "../context/CollectionsContext";
import { getProduct } from "../api/catalog";
import { useCartContext } from "../context/CartContext";
import useLikes from "../hooks/useLikes";
import { SizeChartModal } from "../components/SizeChartModal";
import ImageViewModal from "../components/ImageViewModal";
import Gallery from "../components/product/Gallery";
import BuyPanel from "../components/product/BuyPanel";
import { ProductFaq, Reviews, StickyBuyBar } from "../components/product/ProductExtras";
import { ProductRow, RecentlyViewed } from "../components/home/HomeSections";
import SectionLabel from "../components/ui/SectionLabel";
import BracketButton from "../components/ui/BracketButton";
import Skeleton from "../components/ui/Skeleton";
import { fandomPath } from "../lib/shopLinks";

/** The images for a colour; a colour without its own shows the product's. */
const imagesFor = (item, colorCode) => {
  const own = item.colorImages?.find((entry) => entry.color === colorCode)?.images;
  return own?.length ? own : [item.image, ...(item.addImages ?? [])].filter(Boolean);
};

function ProductSkeleton() {
  return (
    <div className="px-site grid gap-8 pt-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-gutter">
      <div className="grid gap-2 lg:col-span-7 lg:grid-cols-2">
        <Skeleton className="aspect-[4/5]" />
        <Skeleton className="hidden aspect-[4/5] lg:block" />
      </div>
      <div className="space-y-4 lg:col-span-5">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-14 w-4/5" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="mt-8 h-11 w-2/3" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  );
}

/**
 * The product page (docs/STOREFRONT_PLAN.md §5 step 4): photos on the left,
 * a sticky buy panel on the right; then Complete the look, reviews, FAQ and
 * recently viewed. Phones swipe the photos and get a pinned ADD TO BAG bar.
 */
function Product() {
  const navigate = useNavigate();
  const { productId } = useParams();
  // A product card can send the colour picked there (?colour=Bk).
  const [searchParams] = useSearchParams();
  const wantedColour = searchParams.get("colour");
  const { calculateReview, CollectionsData, fetchCollections } = useCollections();
  const { addToCart } = useCartContext();
  const { isLiked, toggleLike } = useLikes();

  const [product, setProduct] = useState({});
  const [images, setImages] = useState([]);
  const [size, setSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null); // "missing" or "failed"
  const [attempt, setAttempt] = useState(0);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [rating, setRating] = useState([0, 0]);
  const [viewer, setViewer] = useState(null); // index of the photo shown full screen
  const buyButtons = useRef(null);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const showColor = (item, colorCode) => {
    setSelectedColor(colorCode);
    setImages(imagesFor(item, colorCode));
  };

  /** Whether this size can be bought in this colour. */
  const isAvailable = (colorCode, sizeName) => {
    if (!product.variants?.length) return product.stock > 0;
    return product.variants.some(
      (variant) => variant.colour?.code === colorCode && variant.size === sizeName && variant.available,
    );
  };

  const handleColorSelect = (colorCode) => {
    if (colorCode === selectedColor) return;
    showColor(product, colorCode);
    if (size && !isAvailable(colorCode, size)) setSize("");
  };

  const pickSize = (value) => {
    setSize(value);
    setSizeError(false);
  };

  const isSoldOut = product.stock <= 0;

  /** False (and points at the size picker) when no size is chosen yet. */
  const ready = () => {
    if (isSoldOut) return false;
    if (!size) {
      setSizeError(true);
      document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.warn("Please pick a size.");
      return false;
    }
    if (!selectedColor) {
      toast.warn("Please pick a colour.");
      return false;
    }
    return true;
  };

  const handleBuyNow = () => {
    if (!ready()) return;
    const itemTotal = product.price;
    const cartSummary = {
      items: [
        {
          id: product._id,
          name: product.name,
          sku: product.sku,
          quantity: 1,
          price: product.price,
          mrp: product.mrp,
          size,
          color: selectedColor,
          image: images[0] ?? product.image,
          weight: product.weight,
          subtotal: itemTotal,
        },
      ],
      summary: {
        totalAmount: itemTotal,
        itemCount: 1,
        originalAmount: product.mrp,
        finalTotal: itemTotal,
      },
      orderDetails: {
        createdAt: new Date().toISOString(),
        currency: "INR",
        status: "pending",
        isBuyNow: true,
      },
    };
    navigate("/place-order", { state: { cartSummary, isBuyNow: true }, replace: false });
  };

  const handleAddToCart = async () => {
    if (!ready()) return;
    // The server cart can refuse (e.g. "Only 3 left in stock"); the browser cart returns nothing.
    const result = await addToCart(product._id, size, selectedColor, product);
    if (result?.ok === false) {
      toast.error(result.message);
      return;
    }
    toast.success(`Added to bag: ${product.name} (${size})`);
  };

  useEffect(() => {
    let stale = false;
    setIsLoading(true);
    setLoadError(null);
    setSize("");
    setSizeError(false);
    setSelectedColor("");
    setImages([]);
    getProduct(productId)
      .then((data) => {
        if (stale) return;
        setProduct(data);
        rememberViewed(data);
        // Open on the colour picked on the card, else one that can be bought.
        const firstColor =
          (wantedColour && data.color?.includes(wantedColour) ? wantedColour : null) ??
          data.color?.find((code) => data.variants?.some((v) => v.colour?.code === code && v.available)) ??
          data.color?.[0];
        showColor(data, firstColor);
        const score = calculateReview(data);
        setRating([Math.max(0, Math.min(5, score[0] || 0)), data.reviews?.length ?? 0]);
      })
      .catch((error) => {
        if (stale) return;
        console.error("Failed to fetch product data:", error);
        setLoadError(error.status === 404 ? "missing" : "failed");
      })
      .finally(() => {
        if (!stale) setIsLoading(false);
      });
    return () => {
      stale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, attempt]);

  if (isLoading) return <ProductSkeleton />;

  if (loadError) {
    return (
      <div className="px-site flex min-h-[60vh] flex-col items-start justify-center gap-4">
        <p className="font-display text-h1 uppercase">{loadError === "missing" ? "Gone for now" : "Couldn't load"}</p>
        <p className="text-muted">
          {loadError === "missing" ? "This product is no longer available." : "Check your connection and try again."}
        </p>
        {loadError === "missing" ? (
          <BracketButton to="/" variant="accent">
            Back to home
          </BracketButton>
        ) : (
          <BracketButton variant="accent" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </BracketButton>
        )}
      </div>
    );
  }

  // Breadcrumb: the collection this product is in, when the menu knows it.
  const home = Object.entries(CollectionsData ?? {})
    .map(([gender, items]) => ({ gender, item: items.find((i) => i.id === product.category?._id) }))
    .find((entry) => entry.item);
  const related = product.recommendations ?? [];

  return (
    <div className="pb-section">

      <nav aria-label="Breadcrumb" className="px-site label flex flex-wrap gap-2 pt-4 text-muted sm:pt-6">
        <Link to="/" className="hover:text-accent">
          Home
        </Link>
        {home && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={fandomPath(home.gender, home.item)} className="hover:text-accent">
              {home.item.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="line-clamp-1 text-ink">{product.name}</span>
      </nav>

      <div className="px-site mt-4 grid gap-8 md:grid-cols-2 md:gap-gutter lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Gallery images={images} name={product.name} onOpen={setViewer} />
        </div>
        <div className="lg:col-span-5">
          <div className="md:sticky md:top-24">
            <BuyPanel
              ref={buyButtons}
              product={product}
              selectedColor={selectedColor}
              onColor={handleColorSelect}
              size={size}
              onSize={pickSize}
              sizeError={sizeError}
              isAvailable={isAvailable}
              onAdd={handleAddToCart}
              onBuy={handleBuyNow}
              liked={isLiked(product._id)}
              onLike={() => toggleLike(product._id)}
              rating={rating}
              onShowReviews={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })}
              onSizeChart={product.productCategory?.name ? () => setSizeChartOpen(true) : null}
            />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-section">
          <div className="px-site">
            <SectionLabel index={1}>Complete the look</SectionLabel>
          </div>
          <div className="mt-6 sm:mt-8">
            <ProductRow items={related} />
          </div>
        </section>
      )}

      <Reviews productId={product._id} reviews={product.reviews ?? []} rating={rating} index={related.length ? 2 : 1} />
      <ProductFaq index={related.length ? 3 : 2} />
      <RecentlyViewed index={related.length ? 4 : 3} excludeId={product._id} />

      <StickyBuyBar watch={buyButtons} price={product.price} size={size} soldOut={isSoldOut} onAdd={handleAddToCart} />

      <ImageViewModal
        isOpen={viewer != null}
        onClose={() => setViewer(null)}
        images={images}
        currentImageIndex={viewer ?? 0}
      />
      {sizeChartOpen && (
        <SizeChartModal setIsModalOpen={setSizeChartOpen} parentCategory={product.productCategory.name} />
      )}
    </div>
  );
}

export default Product;
