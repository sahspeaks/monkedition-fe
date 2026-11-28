import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useAuth } from "../../context/NewAuthContext";
import { useCollections } from "../../context/CollectionsContext";
import { fandomPath, genderPath, shopAllPath } from "../../lib/shopLinks";
import { EASE_OUT_EXPO } from "../../lib/motion";
import ThemeToggle from "../ui/ThemeToggle";
import { iconButton, Wordmark } from "./navParts";

const rowLink =
  "flex min-h-[3.25rem] w-full items-center justify-between font-display text-[1.75rem] uppercase leading-none text-ink transition-colors hover:text-accent";
const smallLink =
  "inline-flex min-h-tap items-center font-mono text-label uppercase text-ink transition-colors hover:text-accent";

/** Men / Women: the name opens all of it; + shows its collections. */
function GenderRow({ gender, collections }) {
  const [open, setOpen] = useState(false);
  const items = collections[gender];
  const id = `menu-${gender.toLowerCase()}`;
  return (
    <li className="border-b border-line">
      <div className="flex items-center">
        <Link to={genderPath(collections, gender)} className={rowLink}>
          {gender}
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? "Hide" : "Show"} ${gender} collections`}
          className={`${iconButton} -mr-3 font-mono text-xl`}
        >
          <span aria-hidden="true">{open ? "−" : "+"}</span>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            {items.map((item) => (
              <li key={item.id ?? item.name}>
                <Link to={fandomPath(gender, item)} className={`${smallLink} pl-1`}>
                  {item.name}
                </Link>
              </li>
            ))}
            <li className="h-3" aria-hidden="true" />
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}

/**
 * The menu: a drawer from the right, full width on phones and 26rem on larger
 * screens. Shop links, account links, and the theme switch.
 */
export default function SiteMenu({ open, onClose, favouriteCount }) {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { CollectionsData } = useCollections();
  const closeButton = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const genders = Object.keys(CollectionsData ?? {}).filter((g) => CollectionsData[g]?.length);
  const shopAll = shopAllPath(CollectionsData);

  // While open: Escape closes, the page behind can't scroll, focus starts on close.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = previous;
    };
  }, [open]);

  // Keep Tab inside the drawer.
  const trapFocus = (e) => {
    if (e.key !== "Tab") return;
    const items = e.currentTarget.querySelectorAll("a[href], button:not([disabled])");
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const logOut = () => {
    logout();
    onClose();
    navigate("/login");
  };

  const slide = reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT_EXPO };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={slide}
            className="absolute inset-0 bg-[rgb(0_0_0/0.5)]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={trapFocus}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={slide}
            className="absolute inset-y-0 right-0 flex h-[100dvh] w-full flex-col bg-canvas sm:w-[26rem] sm:border-l sm:border-line"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-gutter sm:h-16">
              <Link to="/" onClick={onClose} aria-label="Monkedition, home" className="group text-ink">
                <Wordmark className="block text-[1.5rem] sm:text-[1.75rem]" />
              </Link>
              <button ref={closeButton} type="button" onClick={onClose} aria-label="Close menu" className={`${iconButton} -mr-3`}>
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <nav aria-label="Menu" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter pt-4">
              <ul>
                {shopAll && (
                  <li className="border-b border-line">
                    <Link to={shopAll} className={rowLink}>
                      Shop all
                    </Link>
                  </li>
                )}
                {genders.map((gender) => (
                  <GenderRow key={gender} gender={gender} collections={CollectionsData} />
                ))}
                <li className="border-b border-line">
                  <Link to="/wishlist" className={rowLink}>
                    Favourites
                    <span className="font-mono text-label tabular-nums text-muted">({favouriteCount})</span>
                  </Link>
                </li>
                <li className="border-b border-line">
                  <Link to="/about" className={rowLink}>
                    About
                  </Link>
                </li>
                <li className="border-b border-line">
                  <Link to="/contact" className={rowLink}>
                    Contact
                  </Link>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap gap-x-6">
                {user ? (
                  <>
                    <Link to="/profile" className={smallLink}>
                      Account
                    </Link>
                    <Link to="/orders" className={smallLink}>
                      Orders
                    </Link>
                    <button type="button" onClick={logOut} className={`${smallLink} text-muted`}>
                      Log out
                    </button>
                  </>
                ) : (
                  <Link to="/login" className={smallLink}>
                    Log in / Sign up
                  </Link>
                )}
              </div>
            </nav>

            <div className="flex shrink-0 items-center justify-between border-t border-line px-gutter pb-[var(--safe-bottom)]">
              <span className="font-mono text-label uppercase text-muted">Theme</span>
              <ThemeToggle className="-mr-3" />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
