import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, X } from "lucide-react";
import { ProductTitle } from "./Title";
import { IconButton } from "./icons";
import { assets } from "../assets/assets";
import { BadgeTag } from "./ui/Tag";
import QuickAdd from "./shop/QuickAdd";
import useCanHover from "../hooks/useCanHover";
import { GRID_SIZES, sized, srcSetFor } from "../lib/images";

const rupees = (n) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;

function Photo({ src, alt, className = "", eager = false }) {
  return (
    <img
      src={sized(src, 720)}
      srcSet={srcSetFor(src)}
      sizes={GRID_SIZES}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

/**
 * The shop's product card (docs/STOREFRONT_PLAN.md §4.3): a 4:5 photo on the
 * render-backdrop tile, badge top-left, wishlist top-right, name and price in
 * mono caps below. Mouse: the second photo fades in on hover (or the photo
 * zooms when there is none). Touch: swipe between the two photos.
 * `quickAdd`: a `[ + ]` on hover that adds a size to the bag (mouse only).
 *
 * `onClick` and `reduceIconSize` are accepted for older callers but unused:
 * the card is a real link, so "open in new tab" works.
 */
export function ProductItem({
  id,
  name,
  image,
  hoverImage,
  mrp,
  price,
  badge,
  discountPercentage,
  like,
  onLikeClick,
  className = "",
  colors,
  fromWishlist = false,
  to,
  eager = false,
  quickAdd = false,
}) {
  const canHover = useCanHover();
  const [slide, setSlide] = useState(0);
  const href = to ?? `/product/${id}`;
  const onSale = mrp > price;
  const discount = discountPercentage || (onSale ? Math.round(((mrp - price) / mrp) * 100) : 0);
  const soldOut = badge === "sold-out";
  const colourCount = colors?.length ?? 0;
  const photos = [image, hoverImage].filter(Boolean);

  const toggleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onLikeClick?.(e);
  };

  return (
    <Link to={href} id={id} className={`group block w-full ${className}`}>
      <div className={`relative aspect-[4/5] w-full overflow-hidden bg-photo ${soldOut ? "opacity-60" : ""}`}>
        {photos.length < 2 ? (
          <Photo
            src={image}
            alt={name}
            eager={eager}
            className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
          />
        ) : canHover ? (
          <>
            <Photo src={image} alt={name} eager={eager} />
            <Photo
              src={hoverImage}
              alt=""
              className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-out-expo group-hover:opacity-100"
            />
          </>
        ) : (
          <>
            {/* Touch: swipe sideways between the photos; a tap still opens the product. */}
            <div
              className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            >
              {photos.map((src, i) => (
                <div key={src} className="h-full w-full shrink-0 snap-center">
                  <Photo src={src} alt={i === 0 ? name : ""} eager={eager && i === 0} />
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
              {photos.map((src, i) => (
                <span key={src} className={`h-1 w-4 transition-colors ${i === slide ? "bg-always-black" : "bg-always-black/20"}`} />
              ))}
            </div>
          </>
        )}

        {badge && (
          <BadgeTag badge={badge} discountPercent={discount} className="absolute left-2 top-2 sm:left-3 sm:top-3" />
        )}

        {quickAdd && canHover && !soldOut && <QuickAdd id={id} name={name} colour={colors?.[0]} />}

        {onLikeClick && (
          <button
            type="button"
            onClick={toggleLike}
            aria-pressed={fromWishlist ? undefined : Boolean(like)}
            aria-label={fromWishlist ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
            className="absolute right-0 top-0 flex h-tap w-tap items-center justify-center text-always-black transition-colors hover:text-accent"
          >
            {fromWishlist ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
            ) : (
              <Heart className={`h-[18px] w-[18px] ${like ? "fill-accent text-accent" : ""}`} strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>

      <div className="mt-2.5 space-y-1 font-mono text-label uppercase sm:mt-3">
        <h3 className="line-clamp-2 text-ink transition-colors group-hover:text-accent">{name}</h3>
        <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="text-ink">{rupees(price)}</span>
          {onSale && <s className="text-muted">{rupees(mrp)}</s>}
        </p>
        {colourCount > 1 && <p className="text-muted">{colourCount} colours</p>}
      </div>
    </Link>
  );
}

export function ProductItemDesign2({
  id,
  name,
  image,
  price,
  like,
  onLikeClick,
}) {
  // Remove the local liked state - we'll use the prop directly

  return (
    <Link to={`/product/${id}`}>
      <div className="w-52 sm:w-64 lg:w-72 rounded-lg group relative flex-shrink-1 overflow-hidden">
        <img
          src={image}
          alt=""
          className="rounded-lg group-hover:scale-110 transition ease-in-out overflow-hidden"
        />
        <div className="flex justify-between absolute top-4 left-5 right-5">
          <IconButton
            iconPath={like ? assets.like : assets.unLike}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onLikeClick(e);
            }}
          />
        </div>
      </div>
      <ProductTitle name={name} price={price} />
    </Link>
  );
}
export function CollectionCategoryItem({ title, img, onClick }) {
  return (
    <div>
      <div
        onClick={onClick}
        className="relative aspect-square group bg-gray-300 rounded-lg flex-shrink-0 hover:ring-2 hover:ring-gray-300 transition-all cursor-pointer"
      >
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-lg">
          <img
            src={img}
            alt={title}
            className="object-cover h-full w-full group-hover:scale-125 transition ease-in-out"
          />
        </div>
      </div>
      <p className="text-sm md:text-lg text-gray mt-2">{title}</p>
    </div>
  );
}
