import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { X } from "lucide-react";
import { ProductItem } from "../components/ProductItem";
import { useCollections } from "../context/CollectionsContext";
import useLikes from "../hooks/useLikes";
import { getProductsInSubcategory } from "../api/catalog";
import BracketButton from "../components/ui/BracketButton";
import Choice from "../components/ui/Choice";
import Sheet from "../components/ui/Sheet";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import {
  PRICE_BANDS,
  SORTS,
  filterProducts,
  formatPrice,
  priceLabel,
  readFilters,
  sizesIn,
  slugOf,
  sortProducts,
  toggleFandom,
  toggleGender,
  uniqueProducts,
  withFilters,
} from "../utils/collectionFilters";

const sameRange = (a, b) => Boolean(a && b) && a[0] === b[0] && a[1] === b[1];

function FilterGroup({ title, children }) {
  return (
    <fieldset className="mb-8">
      <legend className="label mb-3 text-muted">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** A removable active filter: `SIZE: M ✕`. */
function ActiveTag({ children, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-ink px-3 font-mono text-label uppercase text-ink transition-colors hover:bg-ink hover:text-paper"
    >
      {children}
      <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">(remove)</span>
    </button>
  );
}

function Notice({ title, children, action }) {
  return (
    <div className="flex flex-col items-start gap-4 py-16 sm:py-24">
      <p className="font-display text-h2 uppercase">{title}</p>
      {children && <p className="max-w-md text-muted">{children}</p>}
      {action}
    </div>
  );
}

/**
 * The shop page (docs/STOREFRONT_PLAN.md §5 step 3). Everything it shows comes
 * from the URL (utils/collectionFilters.js), so refresh, back and shared links
 * all give the same page.
 */
function Collection() {
  const { categoryName, subCategoryName } = useParams();
  const [params, setParams] = useSearchParams();
  const { CollectionsData, fetchCollections, error: categoriesError } = useCollections();
  const { isLiked, toggleLike } = useLikes();

  const [panel, setPanel] = useState(null); // "filter", "sort" or null
  const [products, setProducts] = useState([]);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [productsFailed, setProductsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // The URL is the only record of the filters.
  const filters = useMemo(
    () => readFilters(params, categoryName, subCategoryName),
    [params, categoryName, subCategoryName],
  );

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const genderNames = Object.keys(CollectionsData);
  const categoriesReady = genderNames.length > 0;
  const nameOfGender = (slug) => genderNames.find((name) => slugOf(name) === slug);
  const fandomsOf = (gender) =>
    (CollectionsData[gender] ?? []).map((item) => ({ ...item, gender, key: `${slugOf(gender)}:${slugOf(item.name)}` }));
  const allFandoms = genderNames.flatMap(fandomsOf);
  const selectedGenderNames = filters.genders.map(nameOfGender).filter(Boolean);
  const availableFandoms = selectedGenderNames.flatMap(fandomsOf);
  const routeExists =
    !categoriesReady ||
    (Boolean(nameOfGender(slugOf(categoryName))) &&
      CollectionsData[nameOfGender(slugOf(categoryName))].some(
        (item) => slugOf(item.name) === slugOf(subCategoryName),
      ));

  // Loads the selected fandoms. A newer selection makes older responses
  // irrelevant, however late they arrive.
  const fandomsKey = filters.fandoms.join(",");
  useEffect(() => {
    let stale = false;
    setIsProductsLoading(true);
    setProductsFailed(false);
    const keys = fandomsKey ? fandomsKey.split(",") : [];
    Promise.allSettled(
      keys.map((key) => {
        const [gender, fandom] = key.split(":");
        return getProductsInSubcategory(gender, fandom);
      }),
    ).then((results) => {
      if (stale) return;
      setProducts(
        uniqueProducts(results.flatMap((result) => (result.status === "fulfilled" ? result.value : []))),
      );
      setProductsFailed(results.some((result) => result.status === "rejected"));
      setIsProductsLoading(false);
    });
    return () => {
      stale = true;
    };
  }, [fandomsKey, attempt]);

  const visibleProducts = useMemo(
    () => sortProducts(filterProducts(products, filters), filters.sort),
    [products, filters],
  );
  const sizes = useMemo(() => sizesIn(products, filters.size), [products, filters.size]);

  // Read from the address bar itself, so a change never undoes a recent one.
  const updateFilters = (changes) =>
    setParams(withFilters(new URLSearchParams(window.location.search), changes), { replace: true });

  const hasRefinements = Boolean(filters.size || filters.price);
  const clearRefinements = () => updateFilters({ size: null, price: null });
  const refinementCount = (filters.size ? 1 : 0) + (filters.price ? 1 : 0);

  // What the page is: one fandom, one whole gender, everything, or a mix.
  const isAll = allFandoms.length > 0 && allFandoms.every((f) => filters.fandoms.includes(f.key));
  const oneFandom = filters.fandoms.length === 1 ? allFandoms.find((f) => f.key === filters.fandoms[0]) : null;
  const wholeGender =
    selectedGenderNames.length === 1 &&
    fandomsOf(selectedGenderNames[0]).every((f) => filters.fandoms.includes(f.key)) &&
    filters.fandoms.length === fandomsOf(selectedGenderNames[0]).length
      ? selectedGenderNames[0]
      : null;
  const title = isAll ? "Shop all" : oneFandom ? oneFandom.name : wholeGender ?? "Your picks";
  const eyebrow = oneFandom ? oneFandom.gender : null;
  // A hand-picked mix of collections shows each one as a removable tag.
  const mixedFandoms =
    isAll || oneFandom || wholeGender ? [] : availableFandoms.filter((f) => filters.fandoms.includes(f.key));

  const showOnly = (fandom) => updateFilters({ genders: [slugOf(fandom.gender)], fandoms: [fandom.key] });
  const showAll = () =>
    updateFilters({ genders: genderNames.map(slugOf), fandoms: allFandoms.map((f) => f.key) });

  const sortLabel = SORTS.find((option) => option.value === filters.sort)?.label ?? SORTS[0].label;
  const loaded = !isProductsLoading;

  const renderProducts = () => {
    if (isProductsLoading) {
      return (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      );
    }
    if (productsFailed && products.length === 0) {
      return (
        <Notice
          title="Couldn't load these"
          action={<BracketButton variant="accent" onClick={() => setAttempt((n) => n + 1)}>Try again</BracketButton>}
        >
          Check your connection and try again.
        </Notice>
      );
    }
    if (!routeExists) {
      return (
        <Notice title="Collection not found" action={<BracketButton to="/" variant="accent">Back to home</BracketButton>}>
          This collection may have moved or been retired.
        </Notice>
      );
    }
    if (filters.fandoms.length === 0) {
      return (
        <Notice title="Pick a collection" action={<BracketButton variant="accent" onClick={showAll}>Show everything</BracketButton>}>
          Choose one or more collections above to see their products.
        </Notice>
      );
    }
    if (products.length === 0) {
      return <Notice title="Nothing here yet">New drops land here first. Check back soon.</Notice>;
    }
    if (visibleProducts.length === 0) {
      return (
        <Notice title="No matches" action={<BracketButton variant="accent" onClick={clearRefinements}>Clear filters</BracketButton>}>
          Nothing in this collection matches those filters.
        </Notice>
      );
    }
    return (
      <>
        {productsFailed && (
          <p role="alert" className="mb-6 font-mono text-label uppercase text-accent">
            Some products couldn&apos;t load.{" "}
            <button type="button" className="underline" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          </p>
        )}
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4">
          {visibleProducts.map((item, i) => (
            <ProductItem
              key={item._id}
              id={item._id}
              name={item.name}
              image={item.image}
              hoverImage={item.hoverImage}
              badge={item.badge}
              mrp={item.mrp}
              price={item.price}
              colors={item.color || []}
              eager={i < 4}
              quickAdd
              like={isLiked(item._id)}
              onLikeClick={() => toggleLike(item._id)}
            />
          ))}
        </div>
      </>
    );
  };

  const pill = (selected) =>
    `inline-flex min-h-tap shrink-0 items-center whitespace-nowrap rounded-full border px-4 font-mono text-label uppercase transition-colors ${
      selected ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-ink"
    }`;

  return (
    <div className="pb-section">
      <ToastContainer />

      {/* Title: MEN [ 48 ] */}
      <header className="px-site pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="label flex gap-2 text-muted">
          <Link to="/" className="hover:text-accent">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink">{eyebrow ? `${eyebrow} / ${title}` : title}</span>
        </nav>
        <h1 className="mt-3 font-display text-h1 uppercase">
          {title}{" "}
          <span className="align-top font-mono text-label tabular-nums text-muted sm:text-base">
            [ {loaded ? visibleProducts.length : "…"} ]
          </span>
        </h1>
      </header>

      {/* Collections as pills: tap one to see just it. */}
      <nav aria-label="Collections" className="mt-6 sm:mt-8">
        <div className="mx-auto flex max-w-site gap-2 overflow-x-auto px-gutter pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {!categoriesReady && !categoriesError
            ? Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="h-tap w-28 shrink-0 animate-pulse rounded-full bg-photo" />
              ))
            : (
              <>
                <button type="button" onClick={showAll} aria-pressed={isAll} className={pill(isAll)}>
                  All
                </button>
                {allFandoms.map((fandom) => {
                  const selected = oneFandom?.key === fandom.key;
                  return (
                    <button
                      key={fandom.key}
                      type="button"
                      onClick={() => showOnly(fandom)}
                      aria-pressed={selected}
                      className={pill(selected)}
                    >
                      {fandom.name}
                      {genderNames.length > 1 && <span className="ml-2 opacity-50">{fandom.gender}</span>}
                    </button>
                  );
                })}
              </>
            )}
          {categoriesError && !categoriesReady && (
            <button type="button" className={pill(false)} onClick={fetchCollections}>
              Couldn&apos;t load collections. Try again
            </button>
          )}
        </div>
      </nav>

      {/* FILTER + · SORT +, stuck under the header while scrolling. */}
      <div className="sticky top-14 z-30 mt-4 border-y border-line bg-canvas sm:top-16">
        <div className="px-site flex h-12 items-center justify-between">
          <button
            type="button"
            onClick={() => setPanel("filter")}
            className="inline-flex min-h-tap items-center font-mono text-label uppercase text-ink hover:text-accent"
          >
            Filter{refinementCount > 0 && <span className="ml-1 tabular-nums">({refinementCount})</span>}
            {" +"}
          </button>
          <button
            type="button"
            onClick={() => setPanel("sort")}
            className="inline-flex min-h-tap items-center font-mono text-label uppercase text-ink hover:text-accent"
          >
            <span className="mr-1 hidden text-muted sm:inline">Sort:</span>
            {sortLabel}
            {" +"}
          </button>
        </div>
      </div>

      <div className="px-site">
        {(hasRefinements || mixedFandoms.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {mixedFandoms.map((f) => (
              <ActiveTag key={f.key} onRemove={() => updateFilters(toggleFandom(filters, f.key))}>
                {f.name}
              </ActiveTag>
            ))}
            {filters.size && <ActiveTag onRemove={() => updateFilters({ size: null })}>Size: {filters.size}</ActiveTag>}
            {filters.price && <ActiveTag onRemove={() => updateFilters({ price: null })}>{priceLabel(filters.price)}</ActiveTag>}
            {hasRefinements && (
              <button type="button" onClick={clearRefinements} className="ml-1 min-h-9 font-mono text-label uppercase text-muted underline hover:text-accent">
                Clear all
              </button>
            )}
          </div>
        )}

        <div className="mt-6 sm:mt-8">{renderProducts()}</div>
      </div>

      <Sheet
        open={panel === "filter"}
        onClose={() => setPanel(null)}
        title="Filter"
        footer={
          <div className="flex items-center justify-between gap-4">
            <BracketButton onClick={clearRefinements} disabled={!hasRefinements}>
              Clear
            </BracketButton>
            <BracketButton variant="solid" onClick={() => setPanel(null)}>
              Show {loaded ? visibleProducts.length : ""} products
            </BracketButton>
          </div>
        }
      >
        <FilterGroup title="Gender">
          {genderNames.map((gender) => (
            <Choice
              key={gender}
              selected={filters.genders.includes(slugOf(gender))}
              onClick={() => updateFilters(toggleGender(filters, slugOf(gender)))}
            >
              {gender}
            </Choice>
          ))}
        </FilterGroup>
        {availableFandoms.length > 0 && (
          <FilterGroup title="Collections">
            {availableFandoms.map((fandom) => (
              <Choice
                key={fandom.key}
                selected={filters.fandoms.includes(fandom.key)}
                onClick={() => updateFilters(toggleFandom(filters, fandom.key))}
              >
                {fandom.name}
              </Choice>
            ))}
          </FilterGroup>
        )}
        {sizes.length > 0 && (
          <FilterGroup title="Size">
            {sizes.map((size) => (
              <Choice
                key={size}
                selected={filters.size === size}
                onClick={() => updateFilters({ size: filters.size === size ? null : size })}
              >
                {size}
              </Choice>
            ))}
          </FilterGroup>
        )}
        <FilterGroup title="Price">
          {PRICE_BANDS.map((band) => (
            <Choice
              key={band.join("-")}
              selected={sameRange(filters.price, band)}
              onClick={() => updateFilters({ price: sameRange(filters.price, band) ? null : formatPrice(band) })}
            >
              {priceLabel(band)}
            </Choice>
          ))}
        </FilterGroup>
      </Sheet>

      <Sheet open={panel === "sort"} onClose={() => setPanel(null)} title="Sort">
        <ul role="radiogroup" aria-label="Sort by" className="-mt-2">
          {SORTS.map((option) => {
            const selected = filters.sort === option.value;
            return (
              <li key={option.label} className="border-b border-line">
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    updateFilters({ sort: option.value });
                    setPanel(null);
                  }}
                  className={`flex min-h-[3.25rem] w-full items-center justify-between font-mono text-label uppercase transition-colors hover:text-accent ${
                    selected ? "text-ink" : "text-muted"
                  }`}
                >
                  {option.label}
                  <span aria-hidden="true">{selected ? "●" : "○"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Sheet>
    </div>
  );
}

export default Collection;
