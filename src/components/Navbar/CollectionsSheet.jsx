import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useCollections } from "../../context/CollectionsContext";
import { fandomPath, genderPath, shopAllPath } from "../../lib/shopLinks";
import { EASE_OUT_EXPO } from "../../lib/motion";
import Sheet from "../ui/Sheet";
import BracketButton from "../ui/BracketButton";

/** A collection's picture, or its first letter when there is none (or it fails to load). */
function Thumb({ src, name }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden bg-photo">
      {src && !broken ? (
        <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true" className="font-display text-2xl uppercase text-muted">
          {name?.[0]}
        </span>
      )}
    </span>
  );
}

/** Men / Women: a header that opens to its collections. */
function Group({ gender, items, collections, open, onToggle, onPick }) {
  const reduce = useReducedMotion();
  const id = `collections-${gender.toLowerCase()}`;
  return (
    <section className="border-b border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className="flex min-h-[4rem] w-full items-center justify-between gap-4 text-left"
      >
        <span>
          <span className={`block font-display text-2xl uppercase leading-none ${open ? "text-accent" : "text-ink"}`}>
            {gender}
          </span>
          <span className="mt-1 block font-mono text-label uppercase text-muted">
            {items.length} {items.length === 1 ? "collection" : "collections"}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180 text-accent" : "text-ink"}`}
          strokeWidth={1.75}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            {items.map((item) => (
              <li key={item.id ?? item.name}>
                <Link
                  to={fandomPath(gender, item)}
                  onClick={onPick}
                  className="group flex min-h-[4.5rem] items-center gap-4 py-2 transition-colors"
                >
                  <Thumb src={item.thumbnail} name={item.name} />
                  <span className="font-mono text-label uppercase text-ink group-hover:text-accent">{item.name}</span>
                </Link>
              </li>
            ))}
            <li className="pb-4 pt-1">
              <Link
                to={genderPath(collections, gender) ?? "/"}
                onClick={onPick}
                className="inline-flex min-h-tap items-center font-mono text-label uppercase text-accent underline hover:text-ink"
              >
                All {gender}
              </Link>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </section>
  );
}

/**
 * The bottom bar's SHOP: picks a collection before going to the shop.
 * A sheet from the bottom on phones, a panel from the right on tablets.
 */
export default function CollectionsSheet({ open, onClose }) {
  const { CollectionsData, isLoading } = useCollections();
  const genders = Object.keys(CollectionsData ?? {}).filter((g) => CollectionsData[g]?.length);
  const total = genders.reduce((sum, g) => sum + CollectionsData[g].length, 0);
  const [openGender, setOpenGender] = useState(null);

  // Each time it opens, start with the first group open.
  useEffect(() => {
    if (open) setOpenGender(genders[0] ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} title="Collections">
      <div className="-mt-2 flex items-center justify-between gap-4">
        <p className="font-mono text-label uppercase text-muted">
          {genders.length} {genders.length === 1 ? "category" : "categories"} · {total} collections
        </p>
        <BracketButton to={shopAllPath(CollectionsData) ?? "/"} onClick={onClose} variant="accent" className="-mr-2">
          Shop all
        </BracketButton>
      </div>

      {isLoading && !genders.length && (
        <div className="mt-4 space-y-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse bg-photo" />
          ))}
        </div>
      )}

      <div className="mt-4 border-t border-line">
        {genders.map((gender) => (
          <Group
            key={gender}
            gender={gender}
            items={CollectionsData[gender]}
            collections={CollectionsData}
            open={openGender === gender}
            onToggle={() => setOpenGender((current) => (current === gender ? null : gender))}
            onPick={onClose}
          />
        ))}
      </div>
    </Sheet>
  );
}
