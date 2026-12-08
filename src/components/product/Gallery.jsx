import { useState } from "react";
import { sized, srcSetFor } from "../../lib/images";

const SIZES_PHONE = "100vw";
const SIZES_WIDE = "(min-width: 1024px) 30vw, 50vw";

/**
 * The product photos. Phones: one photo at a time, swiped sideways, with a
 * `2 / 6` counter. Tablet: stacked in a column. Desktop: a two-column grid.
 * Tapping a photo opens it full screen (`onOpen(index)`).
 */
export default function Gallery({ images, name, onOpen }) {
  const [index, setIndex] = useState(0);
  const count = images.length;

  if (!count) return <div className="aspect-[4/5] bg-photo" />;

  const photo = (src, i, sizes) => (
    <img
      src={sized(src, 1080)}
      srcSet={srcSetFor(src, [540, 720, 1080, 1440])}
      sizes={sizes}
      alt={i === 0 ? name : `${name}, photo ${i + 1}`}
      loading={i === 0 ? "eager" : "lazy"}
      decoding="async"
      className="h-full w-full object-cover"
    />
  );

  return (
    <>
      {/* Phones: swipe. Bleeds to the screen edges. */}
      <div className="relative -mx-gutter md:hidden">
        <div
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`View photo ${i + 1} of ${count} full screen`}
              className="aspect-[4/5] w-full shrink-0 snap-center bg-photo"
            >
              {photo(src, i, SIZES_PHONE)}
            </button>
          ))}
        </div>
        {count > 1 && (
          <span
            aria-live="polite"
            className="absolute bottom-3 right-3 bg-always-white px-2 py-1 font-mono text-label tabular-nums text-always-black"
          >
            {index + 1} / {count}
          </span>
        )}
      </div>

      {/* Tablet and up: every photo, stacked. */}
      <div className="hidden gap-2 md:grid lg:grid-cols-2">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`View photo ${i + 1} of ${count} full screen`}
            className="group aspect-[4/5] cursor-zoom-in overflow-hidden bg-photo"
          >
            <div className="h-full w-full transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]">
              {photo(src, i, SIZES_WIDE)}
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
