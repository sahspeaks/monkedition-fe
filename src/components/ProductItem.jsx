import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, X } from "lucide-react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { BadgeTag } from "./ui/Tag";
import { colorMap } from "../context/CollectionsContext";
import { getColourImages } from "../api/catalog";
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

// Eight sparks flying out of the heart when a product is saved.
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2;
  return { x: Math.cos(angle) * 20, y: Math.sin(angle) * 20 };
});

function LikeBurst() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
      {SPARKS.map((spark, i) => (
        <motion.span
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-heart"
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: spark.x, y: spark.y, scale: 0.3, opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.19, 1, 0.22, 1] }}
        />
      ))}
      <motion.span
        className="absolute h-8 w-8 rounded-full border-2 border-heart"
        initial={{ scale: 0.3, opacity: 0.9 }}
        animate={{ scale: 1.4, opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
    </span>
  );
}

/**
 * The shop's product card (docs/STOREFRONT_PLAN.md §4.3): a 4:5 photo on the
 * render-backdrop tile, badge top-left, wishlist top-right, colour dots
 * bottom-right, name and price in mono caps below. Mouse: the second photo
 * fades in on hover (or the photo zooms when there is none). Touch: swipe
 * between the two photos. Tapping a colour dot shows that colour's photos.
 * Saving to favourites pops the heart and gives the card a small bounce.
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
  colours,
  fromWishlist = false,
  to,
  eager = false,
  quickAdd = false,
}) {
  const canHover = useCanHover();
  const reduce = useReducedMotion();
  const card = useAnimationControls();
  const heart = useAnimationControls();
  const [slide, setSlide] = useState(0);
  const [burst, setBurst] = useState(0);
  const swipe = useRef(null);

  // Real colours ({ code, name, hex }) when the list gives them, else just the codes.
  const swatches = colours?.length ? colours : (colors ?? []).map((code) => ({ code }));
  const moreColours = Math.max(0, swatches.length - 5);
  const defaultColour = swatches[0]?.code ?? null;
  const [colour, setColour] = useState(defaultColour);
  const [colourPhotos, setColourPhotos] = useState({}); // code -> image URLs, loaded on first pick

  // The photos for the chosen colour; the list's own photos for the first one.
  const picked = colour && colour !== defaultColour ? colourPhotos[colour] : null;
  const mainImage = picked?.[0] ?? image;
  const secondImage = picked ? picked[1] ?? null : hoverImage;
  const photos = [mainImage, secondImage].filter(Boolean);

  const base = to ?? `/product/${id}`;
  // Open the product page on the colour chosen here.
  const href = colour && colour !== defaultColour && !to ? `${base}?colour=${encodeURIComponent(colour)}` : base;
  const onSale = mrp > price;
  const discount = discountPercentage || (onSale ? Math.round(((mrp - price) / mrp) * 100) : 0);
  const soldOut = badge === "sold-out";
  // Cards don't show "New" or the sale percentage (the struck-through price
  // already says it); other tags, like Sold out, still show.
  const cardBadge = badge === "new" || badge === "sale" ? null : badge;

  // A new colour starts on its first photo.
  useEffect(() => {
    setSlide(0);
    swipe.current?.scrollTo({ left: 0 });
  }, [mainImage]);

  const pickColour = async (e, code) => {
    e.preventDefault();
    e.stopPropagation();
    setColour(code);
    if (code === defaultColour || colourPhotos[code]) return;
    try {
      const { images } = await getColourImages(id, code);
      if (images?.length) setColourPhotos((prev) => ({ ...prev, [code]: images }));
    } catch {
      /* keep showing the current photo */
    }
  };

  const toggleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Saving (not removing) gets the pop, the sparks and the card bounce.
    if (!like && !fromWishlist && !reduce) {
      setBurst((n) => n + 1);
      heart.start({ scale: [1, 1.45, 0.88, 1.08, 1], transition: { duration: 0.55 } });
      card.start({ scale: [1, 0.97, 1.015, 1], transition: { duration: 0.5, ease: [0.19, 1, 0.22, 1] } });
    }
    onLikeClick?.(e);
  };

  return (
    <Link to={href} id={id} className={`group block w-full ${className}`}>
      <motion.div
        animate={card}
        className={`relative aspect-[4/5] w-full overflow-hidden bg-photo ${soldOut ? "opacity-60" : ""}`}
      >
        {photos.length < 2 ? (
          <Photo
            key={mainImage}
            src={mainImage}
            alt={name}
            eager={eager}
            className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
          />
        ) : canHover ? (
          <>
            <Photo key={mainImage} src={mainImage} alt={name} eager={eager} />
            <Photo
              key={secondImage}
              src={secondImage}
              alt=""
              className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-out-expo group-hover:opacity-100"
            />
          </>
        ) : (
          <>
            {/* Touch: swipe sideways between the photos; a tap still opens the product. */}
            <div
              ref={swipe}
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

        {cardBadge && (
          <BadgeTag badge={cardBadge} discountPercent={discount} className="absolute left-2 top-2 sm:left-3 sm:top-3" />
        )}

        {quickAdd && canHover && !soldOut && <QuickAdd id={id} name={name} colour={colour ?? colors?.[0]} />}

        {/* Colours: a column of dots in the bottom-right corner. Tapping one shows
            that colour. Photos are always light grey, so the outline is always dark. */}
        {swatches.length > 0 && (
          <ul aria-label="Colours" className="absolute bottom-1.5 right-1.5 flex flex-col items-center">
            {swatches.slice(0, 5).map((c) => {
              const selected = c.code === colour;
              return (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={(e) => pickColour(e, c.code)}
                    aria-pressed={selected}
                    aria-label={`Show in ${c.name ?? c.code}`}
                    title={c.name ?? c.code}
                    className="grid h-7 w-7 place-items-center"
                  >
                    <span
                      className={`block h-3.5 w-3.5 rounded-full border border-always-black/40 transition-shadow ${
                        selected && swatches.length > 1 ? "ring-2 ring-always-black ring-offset-2 ring-offset-always-white" : ""
                      } ${c.hex ? "" : colorMap[c.code] ?? "bg-photo"}`}
                      style={c.hex ? { backgroundColor: c.hex } : undefined}
                    />
                  </button>
                </li>
              );
            })}
            {moreColours > 0 && (
              <li className="pb-1 font-mono text-[0.625rem] leading-none text-always-black">+{moreColours}</li>
            )}
          </ul>
        )}

        {onLikeClick && (
          <button
            type="button"
            onClick={toggleLike}
            aria-pressed={fromWishlist ? undefined : Boolean(like)}
            aria-label={fromWishlist ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
            className="absolute right-0 top-0 flex h-tap w-tap items-center justify-center text-always-black transition-colors hover:text-heart"
          >
            {fromWishlist ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
            ) : (
              <>
                <AnimatePresence>{burst > 0 && <LikeBurst key={burst} />}</AnimatePresence>
                <motion.span animate={heart} className="relative grid place-items-center">
                  <Heart className={`h-[18px] w-[18px] ${like ? "fill-heart text-heart" : ""}`} strokeWidth={1.75} />
                </motion.span>
              </>
            )}
          </button>
        )}
      </motion.div>

      <div className="mt-2.5 space-y-1 font-mono text-label uppercase sm:mt-3">
        <h3 className="line-clamp-2 text-ink transition-colors group-hover:text-accent">{name}</h3>
        <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="text-ink">{rupees(price)}</span>
          {onSale && <s className="text-muted">{rupees(mrp)}</s>}
        </p>
      </div>
    </Link>
  );
}
