// The sections under the home hero (docs/STOREFRONT_PLAN.md §5 step 2).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategoryTree, getNewProducts } from "../../api/catalog";
import { useCollections } from "../../context/CollectionsContext";
import useLikes from "../../hooks/useLikes";
import useRecentlyViewed from "../../hooks/useRecentlyViewed";
import { fandomPath, genderPath, shopAllPath } from "../../lib/shopLinks";
import { ProductItem } from "../ProductItem";
import BracketButton from "../ui/BracketButton";
import SectionLabel from "../ui/SectionLabel";
import { PillMarquee, TextMarquee } from "../ui/Marquee";
import { Reveal } from "../ui/Reveal";
import { ProductCardSkeleton } from "../ui/Skeleton";

/** Loads a product list; `null` while loading, `[]` when it fails. */
function useProducts(load) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    let live = true;
    load()
      .then((list) => live && setItems(list))
      .catch(() => live && setItems([]));
    return () => {
      live = false;
    };
  }, [load]);
  return items;
}

function Card({ item, eager }) {
  const { isLiked, toggleLike } = useLikes();
  return (
    <ProductItem
      id={item._id}
      name={item.name}
      image={item.image}
      hoverImage={item.hoverImage}
      badge={item.badge}
      mrp={item.mrp}
      price={item.price}
      colors={item.color}
      colours={item.colours}
      eager={eager}
      like={isLiked(item._id)}
      onLikeClick={() => toggleLike(item._id)}
    />
  );
}

// A row that swipes sideways, with the next card peeking in.
const ROW =
  "flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-gutter px-gutter pb-2 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden";
const ROW_CARD = "w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[22%] xl:w-[18%]";

export function ProductRow({ items }) {
  return (
    <div className={`${ROW} mx-auto max-w-site`}>
      {items === null
        ? Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={ROW_CARD}>
              <ProductCardSkeleton />
            </div>
          ))
        : items.map((item) => (
            <div key={item._id} className={ROW_CARD}>
              <Card item={item} />
            </div>
          ))}
    </div>
  );
}

/** Every collection as a moving pill with its picture. */
export function CategoryPills() {
  const { CollectionsData } = useCollections();
  const pills = Object.entries(CollectionsData ?? {}).flatMap(([gender, items]) =>
    items.map((item) => ({ label: item.name, to: fandomPath(gender, item), image: item.thumbnail })),
  );
  // one collection (the rest hidden in the dashboard) would just repeat itself: keep the spacing only
  if (pills.length < 2) return <div className="h-20 sm:h-32" aria-hidden="true" />;
  return (
    <nav aria-label="Collections" className="pt-6 sm:pt-10">
      <PillMarquee items={pills} />
    </nav>
  );
}

/** 01. The newest products, in a grid. */
export function JustDropped() {
  const items = useProducts(getNewProducts);
  const { CollectionsData } = useCollections();
  const all = shopAllPath(CollectionsData);
  if (items?.length === 0) return null;
  return (
    <section className="px-site mt-14 sm:mt-20">
      <SectionLabel index={1} action={all && <BracketButton to={all} variant="accent">View all</BracketButton>}>
        Just dropped
      </SectionLabel>
      {/* 2 columns on phones, 3 on tablets (6 shown), 4 on desktop (8 shown). */}
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-8 md:grid-cols-3 md:gap-x-4 lg:grid-cols-4 md:[&>*:nth-child(n+7)]:hidden lg:[&>*:nth-child(n+7)]:block">
        {items === null
          ? Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)
          : items.map((item, i) => (
              <Reveal key={item._id} delay={(i % 4) * 0.06}>
                <Card item={item} eager={i < 2} />
              </Reveal>
            ))}
      </div>
    </section>
  );
}

/** Top-level category name → its own thumbnail, set in Dashboard › Categories. */
function useCategoryPhotos() {
  const [photos, setPhotos] = useState({});
  useEffect(() => {
    let live = true;
    getCategoryTree()
      .then((tree) => {
        if (live) setPhotos(Object.fromEntries(tree.filter((top) => top.thumbnail).map((top) => [top.name, top.thumbnail])));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return photos;
}

/** The top-level categories, as big photo tiles. */
export function GenderTiles() {
  const { CollectionsData } = useCollections();
  const ownPhotos = useCategoryPhotos();
  const genders = Object.keys(CollectionsData ?? {}).filter((g) => CollectionsData[g]?.length);
  if (!genders.length) return null;
  return (
    <section className="px-site mt-section grid gap-3 sm:gap-4 md:grid-cols-2">
      {genders.map((gender) => {
        // The category's own picture, else the first of its collections'.
        const photo = ownPhotos[gender] ?? CollectionsData[gender].find((item) => item.thumbnail)?.thumbnail;
        return (
          <Link
            key={gender}
            to={genderPath(CollectionsData, gender)}
            className="group relative isolate block aspect-[4/5] overflow-hidden bg-photo sm:aspect-[16/11] md:aspect-[4/5]"
          >
            {photo && (
              <img
                src={photo}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover grayscale transition duration-700 ease-out-expo group-hover:scale-[1.03] group-hover:grayscale-0"
              />
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgb(0_0_0/0.65)] via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-gutter">
              <h2 className="font-display text-h1 uppercase text-always-white transition-colors group-hover:text-accent-bright">
                {gender}
              </h2>
              <span className="mb-1 font-mono text-label uppercase text-always-white">[ Shop {gender} ]</span>
            </div>
          </Link>
        );
      })}
    </section>
  );
}

/** What the shop promises, as a moving band. */
export function PromiseBand() {
  return (
    <div className="mt-section border-y border-ink">
      <TextMarquee
        items={["Free shipping on prepaid orders", "7-day returns on defects", "Printed to order", "Secure payments"]}
      />
    </div>
  );
}

/** 02. What this visitor opened lately; hidden until they have opened something. */
export function RecentlyViewed({ index = 3, excludeId }) {
  const items = useRecentlyViewed(excludeId);
  if (!items.length) return null;
  return (
    <section className="mt-section">
      <div className="px-site">
        <SectionLabel index={index}>Recently viewed</SectionLabel>
      </div>
      <div className="mt-6 sm:mt-8">
        <ProductRow items={items} />
      </div>
    </section>
  );
}
