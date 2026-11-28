import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import sliderService from "../../context/sliderService";
import { useCollections } from "../../context/CollectionsContext";
import { shopAllPath } from "../../lib/shopLinks";
import { tearClipPath } from "../../lib/torn";
import { EASE_OUT_EXPO } from "../../lib/motion";
import useMediaQuery from "../../hooks/useMediaQuery";
import BracketButton from "../ui/BracketButton";

const SLIDE_MS = 7000;
const SWIPE_PX = 50;
const pad = (n) => String(n).padStart(2, "0");

/** "Moonsflare Collection" → white "MOONSFLARE", orange "COLLECTION". */
function Headline({ text }) {
  const words = String(text ?? "").trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : null;
  return (
    <h1 className="max-w-[14ch] font-display text-display uppercase text-always-white">
      {words.join(" ")}
      {last && (
        <>
          {" "}
          <span className="text-accent-bright">{last}</span>
        </>
      )}
    </h1>
  );
}

/**
 * One photo, torn in two: colour on one side, greyscale on the other, with a
 * strip of white paper along the tear. Phones tear across (colour on top),
 * wider screens tear down the middle (colour on the left).
 */
function TornPhoto({ slide, seed, wide }) {
  const clips = useMemo(() => {
    const axis = wide ? "vertical" : "horizontal";
    const at = wide ? 52 : 56;
    return {
      fringe: tearClipPath(seed, { axis, at: at - (wide ? 0.7 : 0.9), amplitude: 2, keep: "end" }),
      grey: tearClipPath(seed, { axis, at, amplitude: 2, keep: "end" }),
    };
  }, [seed, wide]);

  const picture = (className) => (
    <picture>
      {slide.mobile && <source media="(max-width: 767px)" srcSet={slide.mobile} />}
      <img src={slide.desktop || slide.mobile} alt="" className={`absolute inset-0 h-full w-full object-cover ${className}`} />
    </picture>
  );

  return (
    <>
      {picture("")}
      <div aria-hidden="true" className="absolute inset-0 bg-always-white" style={{ clipPath: clips.fringe }} />
      <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: clips.grey }}>
        {picture("grayscale contrast-125")}
      </div>
    </>
  );
}

/**
 * The home hero (docs/STOREFRONT_PLAN.md §5 step 2): the active slides from
 * the dashboard, one at a time, each torn into colour and greyscale. Moves on
 * every 7 seconds unless the visitor is pointing at it, focused in it, has
 * the tab hidden, or prefers reduced motion. Swipe on touch screens.
 */
export default function HomeHero() {
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const { CollectionsData } = useCollections();
  const [slides, setSlides] = useState(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set());
  const swipeStart = useRef(null);

  useEffect(() => {
    let live = true;
    sliderService
      .getActiveSliders()
      .then((res) => live && setSlides(res.data ?? []))
      .catch(() => live && setSlides([]));
    return () => {
      live = false;
    };
  }, []);

  const count = slides?.length ?? 0;
  const slide = count ? slides[index % count] : null;

  const go = useCallback((step) => setIndex((i) => (count ? (i + step + count) % count : 0)), [count]);

  // One impression per slide per visit.
  useEffect(() => {
    if (slide && !seen.current.has(slide.id)) {
      seen.current.add(slide.id);
      sliderService.trackImpression(slide.id);
    }
  }, [slide]);

  useEffect(() => {
    if (count < 2 || paused || reduce) return undefined;
    const timer = setTimeout(() => {
      if (!document.hidden) go(1);
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, count, paused, reduce, go]);

  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse") swipeStart.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (swipeStart.current == null) return;
    const distance = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) > SWIPE_PX) go(distance < 0 ? 1 : -1);
  };

  const fallbackLink = shopAllPath(CollectionsData) ?? "/";
  const cta = (() => {
    if (!slide) return { label: "Shop all", to: fallbackLink };
    const link = slide.ctaLink && slide.ctaLink !== "#" ? slide.ctaLink : fallbackLink;
    const onClick = () => sliderService.trackClick(slide.id);
    return link.startsWith("http")
      ? { label: slide.cta || "Explore", href: link, target: "_blank", rel: "noopener noreferrer", onClick }
      : { label: slide.cta || "Explore", to: link, onClick };
  })();
  const { label: ctaLabel, ...ctaProps } = cta;

  const fade = reduce ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT_EXPO };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      className="relative isolate h-[calc(100svh-3.5rem)] max-h-[56rem] min-h-[34rem] touch-pan-y overflow-hidden bg-always-black sm:h-[calc(100svh-4rem)]"
    >
      {slides === null && <div className="absolute inset-0 animate-pulse bg-photo" />}

      <AnimatePresence initial={false}>
        {slide && (
          <motion.div
            key={slide.id}
            initial={reduce ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="absolute inset-0"
          >
            <TornPhoto slide={slide} seed={7 + (index % count) * 13} wide={wide} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Darkens the bottom so the white headline reads on any photo. */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[rgb(0_0_0/0.7)] to-transparent" />

      <div className="px-site relative flex h-full flex-col justify-end pb-8 sm:pb-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide?.id ?? "fallback"}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE_OUT_EXPO }}
          >
            {slide?.subtitle && (
              <p className="mb-4 max-w-md font-mono text-label uppercase text-always-white/80">{slide.subtitle}</p>
            )}
            <Headline text={slide?.title ?? "Calm minds, loud tees"} />
            <BracketButton variant="photo" size="lg" className="-ml-3 mt-6" {...ctaProps}>
              {ctaLabel}
            </BracketButton>
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <div className="mt-8 flex items-center gap-4 font-mono text-label uppercase text-always-white sm:absolute sm:bottom-12 sm:right-gutter sm:mt-0">
            <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="min-h-tap px-1 hover:text-accent-bright">
              [ ← ]
            </button>
            <span aria-live="polite" className="tabular-nums">
              {pad((index % count) + 1)} / {pad(count)}
            </span>
            <button type="button" onClick={() => go(1)} aria-label="Next slide" className="min-h-tap px-1 hover:text-accent-bright">
              [ → ]
            </button>
          </div>
        )}
      </div>

      {/* Time until the next slide. */}
      {count > 1 && !reduce && (
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-always-white/15">
          <div
            key={`${index}-${paused}`}
            className="h-full origin-left bg-accent"
            style={{
              animation: paused ? "none" : `hero-progress ${SLIDE_MS}ms linear forwards`,
              transform: paused ? "scaleX(0)" : undefined,
            }}
          />
        </div>
      )}
    </section>
  );
}
