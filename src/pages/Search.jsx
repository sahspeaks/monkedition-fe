import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { Search as SearchIcon } from "lucide-react";
import { searchProducts } from "../api/catalog";
import { ProductItem } from "../components/ProductItem";
import useLikes from "../hooks/useLikes";
import { useCollections } from "../context/CollectionsContext";
import { shopAllPath } from "../lib/shopLinks";
import BracketButton from "../components/ui/BracketButton";
import Choice from "../components/ui/Choice";
import Sheet from "../components/ui/Sheet";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { ActiveTag, FilterGroup, Notice } from "../components/shop/ShopBits";
import {
  PRICE_BANDS,
  SORTS,
  filterProducts,
  formatPrice,
  parsePrice,
  priceLabel,
  sizesIn,
  sortProducts,
  withFilters,
} from "../utils/collectionFilters";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4";
const sameRange = (a, b) => Boolean(a && b) && a[0] === b[0] && a[1] === b[1];

/**
 * Search results (docs/STOREFRONT_PLAN.md §5 step 7). The words, size, price
 * and sort all live in the URL, like the shop page.
 */
function Search() {
  const [params, setParams] = useSearchParams();
  const { isLiked, toggleLike } = useLikes();
  const { CollectionsData } = useCollections();
  const q = (params.get("q") ?? "").trim();
  const size = params.get("size") || null;
  const price = parsePrice(params.get("price"));
  const sort = SORTS.some((option) => option.value === params.get("sort")) ? params.get("sort") : null;

  const [text, setText] = useState(q);
  const [panel, setPanel] = useState(null); // "filter", "sort" or null
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(Boolean(q));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => setText(q), [q]);

  useEffect(() => {
    if (!q) {
      setProducts([]);
      setLoading(false);
      setFailed(false);
      return undefined;
    }
    let stale = false;
    setLoading(true);
    setFailed(false);
    searchProducts(q)
      .then((items) => {
        if (!stale) setProducts(items);
      })
      .catch(() => {
        if (!stale) {
          setProducts([]);
          setFailed(true);
        }
      })
      .finally(() => {
        if (!stale) setLoading(false);
      });
    return () => {
      stale = true;
    };
  }, [q, attempt]);

  // The server already matched the words, so only size, price and sort apply here.
  const visible = useMemo(() => sortProducts(filterProducts(products, { size, price }), sort), [products, size, price, sort]);
  const sizes = useMemo(() => sizesIn(products, size), [products, size]);
  const hasFilters = Boolean(size || price);
  const filterCount = (size ? 1 : 0) + (price ? 1 : 0);

  const update = (changes) =>
    setParams(withFilters(new URLSearchParams(window.location.search), changes), { replace: true });
  const clear = () => update({ size: null, price: null });

  const submit = (e) => {
    e.preventDefault();
    const words = text.trim();
    if (words) setParams({ q: words });
  };

  const results = () => {
    if (!q) {
      return (
        <Notice title="What are you after?">Search by product name, character or collection.</Notice>
      );
    }
    if (loading) {
      return (
        <div className={GRID}>
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      );
    }
    if (failed) {
      return (
        <Notice title="Search is down" action={<BracketButton variant="accent" onClick={() => setAttempt((n) => n + 1)}>Try again</BracketButton>}>
          We couldn&apos;t search right now.
        </Notice>
      );
    }
    if (!products.length) {
      return (
        <Notice title="No matches" action={<BracketButton to={shopAllPath(CollectionsData) ?? "/"} variant="accent">Shop all</BracketButton>}>
          Nothing found for &ldquo;{q}&rdquo;. Try a shorter or different word.
        </Notice>
      );
    }
    if (!visible.length) {
      return (
        <Notice title="No matches" action={<BracketButton variant="accent" onClick={clear}>Clear filters</BracketButton>}>
          Nothing for &ldquo;{q}&rdquo; matches those filters.
        </Notice>
      );
    }
    return (
      <div className={GRID}>
        {visible.map((item, i) => (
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
    );
  };

  const barButton = "inline-flex min-h-tap items-center font-mono text-label uppercase text-ink hover:text-accent";

  return (
    <div className="pb-section">
      <ToastContainer />
      <header className="px-site pt-8 sm:pt-12">
        <p className="label text-muted">Search</p>
        <form onSubmit={submit} role="search" className="mt-2 flex items-center gap-3 border-b border-ink">
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={100}
            enterKeyHint="search"
            aria-label="Search products"
            placeholder="Search products"
            className="min-w-0 flex-1 bg-transparent py-2 font-display text-h1 uppercase text-ink placeholder:text-line focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="submit" aria-label="Search" className="grid h-tap w-tap shrink-0 place-items-center hover:text-accent">
            <SearchIcon className="h-6 w-6" strokeWidth={1.75} />
          </button>
        </form>
        {q && (
          <p className="mt-3 font-mono text-label uppercase text-muted" aria-live="polite">
            {loading ? "Searching…" : failed ? "" : `${visible.length} ${visible.length === 1 ? "result" : "results"} for “${q}”`}
          </p>
        )}
      </header>

      {products.length > 0 && (
        <div className="sticky top-14 z-30 mt-6 border-y border-line bg-canvas sm:top-16">
          <div className="px-site flex h-12 items-center justify-between">
            <button type="button" onClick={() => setPanel("filter")} className={barButton}>
              Filter{filterCount > 0 && <span className="ml-1 tabular-nums">({filterCount})</span>}
              {" +"}
            </button>
            <button type="button" onClick={() => setPanel("sort")} className={barButton}>
              <span className="mr-1 hidden text-muted sm:inline">Sort:</span>
              {SORTS.find((option) => option.value === sort)?.label}
              {" +"}
            </button>
          </div>
        </div>
      )}

      <div className="px-site">
        {hasFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {size && <ActiveTag onRemove={() => update({ size: null })}>Size: {size}</ActiveTag>}
            {price && <ActiveTag onRemove={() => update({ price: null })}>{priceLabel(price)}</ActiveTag>}
            <button type="button" onClick={clear} className="ml-1 min-h-9 font-mono text-label uppercase text-muted underline hover:text-accent">
              Clear all
            </button>
          </div>
        )}
        <div className="mt-6 sm:mt-8">{results()}</div>
      </div>

      <Sheet
        open={panel === "filter"}
        onClose={() => setPanel(null)}
        title="Filter"
        footer={
          <div className="flex items-center justify-between gap-4">
            <BracketButton onClick={clear} disabled={!hasFilters}>
              Clear
            </BracketButton>
            <BracketButton variant="solid" onClick={() => setPanel(null)}>
              Show {visible.length} products
            </BracketButton>
          </div>
        }
      >
        {sizes.length > 0 && (
          <FilterGroup title="Size">
            {sizes.map((value) => (
              <Choice key={value} selected={size === value} onClick={() => update({ size: size === value ? null : value })}>
                {value}
              </Choice>
            ))}
          </FilterGroup>
        )}
        <FilterGroup title="Price">
          {PRICE_BANDS.map((band) => (
            <Choice
              key={band.join("-")}
              selected={sameRange(price, band)}
              onClick={() => update({ price: sameRange(price, band) ? null : formatPrice(band) })}
            >
              {priceLabel(band)}
            </Choice>
          ))}
        </FilterGroup>
      </Sheet>

      <Sheet open={panel === "sort"} onClose={() => setPanel(null)} title="Sort">
        <ul role="radiogroup" aria-label="Sort by" className="-mt-2">
          {SORTS.map((option) => {
            const selected = sort === option.value;
            return (
              <li key={option.label} className="border-b border-line">
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    update({ sort: option.value });
                    setPanel(null);
                  }}
                  className={`flex min-h-[3.25rem] w-full items-center justify-between font-mono text-label uppercase hover:text-accent ${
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

export default Search;
