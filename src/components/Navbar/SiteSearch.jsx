// Search across the whole shop, from the navbar. Suggestions appear while
// typing; Enter opens the full results.
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { getProductSuggestions } from "../../api/catalog";
import { useCollections } from "../../context/CollectionsContext";
import { fandomPath } from "../../lib/shopLinks";

const MIN_LENGTH = 2;
// The search row (h-16) plus the list's padding.
const PHONE_LIST_OFFSET = 96;

/**
 * A full-width panel that drops from the top of the screen, where a phone's
 * keyboard cannot cover it.
 * @param {{ onPhone?: boolean, triggerClassName?: (active: boolean) => string, onOpenChange?: (open: boolean) => void }} props
 *   onPhone: the button is the phone header's.
 *   label: text for the button in place of the magnifier icon.
 *   onOpenChange: called when the panel opens or closes.
 */
function SiteSearch({ onPhone = false, triggerClassName, onOpenChange, label }) {
  const listId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [status, setStatus] = useState("idle"); // idle, loading, done or failed
  const [active, setActive] = useState(-1);
  const box = useRef(null);
  const input = useRef(null);
  const triggerButton = useRef(null);
  const query = text.trim();
  const { CollectionsData } = useCollections();
  const pills = Object.entries(CollectionsData ?? {}).flatMap(([gender, items]) =>
    items.map((item) => ({ label: item.name, to: fandomPath(gender, item) })),
  );

  const [showList, setShowList] = useState(false);
  const onResults = location.pathname === "/search";
  const searched = onResults ? params.get("q") ?? "" : "";

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  // Every page change closes it; on the results page it remembers the words.
  useEffect(() => {
    setShowList(false);
    setSuggestions([]);
    setStatus("idle");
    setActive(-1);
    if (onResults) setText(searched);
    setOpen(false);
  }, [location.pathname, location.search, onResults, searched]);

  useEffect(() => {
    if (open) {
      // preventScroll: otherwise Safari shifts the page to "reveal" the box.
      input.current?.focus({ preventScroll: true });
      setShowList(true);
    }
    onOpenChange?.(open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // How much of the screen the keyboard leaves, so suggestions end above it. Read
  // on the keyboard opening and closing only: positions reported during a scroll
  // arrive late on iPhones and make anything that follows them jump.
  const [visibleHeight, setVisibleHeight] = useState(null);
  useEffect(() => {
    if (!open || !onPhone) return undefined;
    const viewport = window.visualViewport;
    const measure = () => setVisibleHeight(viewport ? viewport.height : window.innerHeight);
    measure();
    viewport?.addEventListener("resize", measure);
    return () => viewport?.removeEventListener("resize", measure);
  }, [open, onPhone]);

  // A swipe on the page means they are done searching: the box closes and the
  // page is theirs again. Swipes inside the suggestions scroll the suggestions.
  useEffect(() => {
    if (!open || !onPhone) return undefined;
    const onTouchMove = (e) => {
      if (box.current?.contains(e.target)) return;
      setShowList(false);
      close();
    };
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => document.removeEventListener("touchmove", onTouchMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, onPhone]);

  useEffect(() => {
    if (!open) return undefined;
    const onClickAway = (e) => {
      // The search button closes it by itself.
      if (!box.current?.contains(e.target) && !triggerButton.current?.contains(e.target)) {
        setShowList(false);
        close();
      }
    };
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, [open]);

  // A newer word makes older answers irrelevant, however late they arrive.
  useEffect(() => {
    setActive(-1);
    if (!showList || query.length < MIN_LENGTH) {
      setSuggestions([]);
      setStatus("idle");
      return undefined;
    }
    let stale = false;
    setStatus("loading");
    const timer = setTimeout(() => {
      getProductSuggestions(query)
        .then((items) => {
          if (stale) return;
          setSuggestions(items);
          setStatus("done");
        })
        .catch(() => {
          if (!stale) setStatus("failed");
        });
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, showList]);

  const openProduct = (item) => {
    setShowList(false);
    close();
    navigate(`/product/${item._id}`);
  };

  const seeAll = () => {
    if (query.length === 0) return;
    setShowList(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setShowList(false);
      close();
    } else if (e.key === "ArrowDown" && suggestions.length) {
      e.preventDefault();
      setActive((index) => (index + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length) {
      e.preventDefault();
      setActive((index) => (index <= 0 ? suggestions.length : index) - 1);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (active >= 0 && suggestions[active]) {
      openProduct(suggestions[active]);
    } else {
      seeAll();
    }
  };

  const trigger = (
    <button
      ref={triggerButton}
      type="button"
      aria-label="Search products"
      onClick={() => (open ? close() : setOpen(true))}
      className={triggerClassName ? triggerClassName(open || onResults) : "flex items-center"}
    >
      {label ?? <Search className={onPhone ? "w-6 h-6" : "w-5 h-5 text-gray-700"} aria-hidden="true" />}
    </button>
  );

  if (!open) return trigger;

  const listVisible = showList && query.length >= MIN_LENGTH;

  const listStyle =
    onPhone && visibleHeight
      ? { maxHeight: `${Math.max(120, visibleHeight - PHONE_LIST_OFFSET)}px` }
      : undefined;

  // A full-width panel from the top: one big field, then instant results
  // (rows on phones, tiles from tablet up). Empty, it suggests collections.
  const panel = (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-[59] bg-[rgb(0_0_0/0.5)]" />
      <div ref={box} className="fixed inset-x-0 top-0 z-[60] border-b border-ink bg-canvas text-ink">
        <form onSubmit={submit} role="search" className="px-site flex h-16 items-center gap-3 sm:h-20">
          <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={input}
            type="search"
            value={text}
            maxLength={100}
            name="site-search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            enterKeyHint="search"
            role="combobox"
            aria-label="Search products"
            aria-expanded={listVisible}
            aria-controls={listId}
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            placeholder="Search products"
            onChange={(e) => {
              setText(e.target.value);
              setShowList(true);
            }}
            onFocus={() => setShowList(true)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent font-display text-[1.75rem] uppercase leading-none text-ink caret-accent placeholder:text-line focus:outline-none sm:text-[2.5rem] [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={() => {
              setText("");
              setShowList(false);
              close();
            }}
            className="-mr-3 grid h-tap w-tap place-items-center hover:text-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>

        {!listVisible && suggestions.length === 0 && pills.length > 0 && (
          <div className="px-site pb-5">
            <p className="label mb-2 text-muted">Collections</p>
            <div className="flex flex-wrap gap-2">
              {pills.map((pill) => (
                <button
                  key={pill.to}
                  type="button"
                  onClick={() => {
                    close();
                    navigate(pill.to);
                  }}
                  className="inline-flex min-h-tap items-center rounded-full border border-line px-4 font-mono text-label uppercase hover:border-ink hover:text-accent"
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {listVisible && (
          <div
            id={listId}
            role="listbox"
            aria-label="Suggestions"
            style={listStyle}
            className="px-site max-h-[70vh] overflow-y-auto overscroll-contain border-t border-line pb-5 pt-4"
          >
            <div className="grid gap-1 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {suggestions.map((item, index) => (
                <button
                  key={item._id}
                  id={`${listId}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  onClick={() => openProduct(item)}
                  className={`group flex items-center gap-3 p-1 text-left transition-colors sm:flex-col sm:items-stretch sm:gap-2 ${
                    index === active ? "bg-ink/5 outline outline-1 outline-ink" : "hover:bg-ink/5"
                  }`}
                >
                  <span className="block w-14 shrink-0 sm:w-full">
                    <span className="block aspect-[4/5] overflow-hidden bg-photo">
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2 font-mono text-label uppercase">
                    <span className="truncate group-hover:text-accent">{item.name}</span>
                    <span className="shrink-0 tabular-nums text-muted">₹{item.price}</span>
                  </span>
                </button>
              ))}
            </div>
            {status === "loading" && suggestions.length === 0 && (
              <p className="py-2 font-mono text-label uppercase text-muted">Searching…</p>
            )}
            {status === "done" && suggestions.length === 0 && (
              <p className="py-2 font-mono text-label uppercase text-muted">No products found for “{query}”</p>
            )}
            {status === "failed" && (
              <p className="py-2 font-mono text-label uppercase text-accent">Search isn&apos;t available right now. Press Enter to try again.</p>
            )}
            {suggestions.length > 0 && (
              <button type="button" onClick={seeAll} className="mt-4 inline-flex min-h-tap items-center font-mono text-label uppercase hover:text-accent">
                [ See all results for “{query}” ]
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );

  // A parent with a backdrop blur or transform would trap a fixed panel
  // inside it, so the panel renders at the top of the page instead.
  return (
    <>
      {trigger}
      {createPortal(panel, document.body)}
    </>
  );
}

export default SiteSearch;
