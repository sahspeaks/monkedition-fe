import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart, Menu, Search, User } from "lucide-react";
import SiteSearch from "./SiteSearch";
import SiteMenu from "./SiteMenu";
import CartSlider from "./CartSlider";
import ThemeToggle from "../ui/ThemeToggle";
import { useCartContext } from "../../context/CartContext";
import { useWishlist } from "../../context/WhislistContext";
import { useCollections } from "../../context/CollectionsContext";
import { useAuth } from "../../context/NewAuthContext";
import { genderPath, shopAllPath } from "../../lib/shopLinks";
import { CountDot, iconButton, navLink, Wordmark } from "./navParts";

const icon = "h-[18px] w-[18px]";

/**
 * The shop header: one row at every size.
 * Desktop: wordmark · SHOP ALL / MEN / WOMEN / ABOUT · theme, search, favourites, account, BAG (n).
 * Phone: menu · wordmark · search, BAG (n). Everything else is in the drawer.
 */
function Navbar() {
  const location = useLocation();
  const { getCartCount } = useCartContext();
  const { wishlistItems } = useWishlist();
  const { CollectionsData, fetchCollections } = useCollections();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartVisible, setCartVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef(null);

  const bagCount = getCartCount();
  const favouriteCount = wishlistItems?.length ?? 0;

  const links = [
    { label: "Shop all", to: shopAllPath(CollectionsData) },
    ...Object.keys(CollectionsData ?? {}).map((gender) => ({ label: gender, to: genderPath(CollectionsData, gender) })),
    { label: "About", to: "/about" },
  ].filter((link) => link.to);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  // A new page closes the drawer.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-canvas transition-colors duration-300 ${
          scrolled ? "border-line" : "border-transparent"
        }`}
      >
        <div className="px-site flex h-14 items-center gap-1 sm:h-16 lg:gap-8">
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            className={`${iconButton} -ml-3 lg:hidden`}
          >
            <Menu className={icon} strokeWidth={1.75} />
          </button>

          <Link to="/" aria-label="Monkedition, home" className="group shrink-0 text-ink">
            <Wordmark className="block text-[1.5rem] sm:text-[1.75rem] lg:text-[2rem]" />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 justify-center gap-8 lg:flex">
            {links.map((link) => (
              <Link key={link.label} to={link.to} className={navLink}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center lg:ml-0">
            <ThemeToggle className="hidden lg:grid" />
            <SiteSearch
              onPhone
              label={<Search className={icon} strokeWidth={1.75} aria-hidden="true" />}
              triggerClassName={(active) => `${iconButton} ${active ? "text-accent" : ""}`}
            />
            <Link to="/wishlist" aria-label={`Favourites, ${favouriteCount} items`} className={`${iconButton} hidden sm:grid`}>
              <Heart className={icon} strokeWidth={1.75} />
              <CountDot n={favouriteCount} />
            </Link>
            <Link
              to={user ? "/profile" : "/login"}
              aria-label={user ? "Your account" : "Log in"}
              className={`${iconButton} hidden lg:grid`}
            >
              <User className={icon} strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={() => setCartVisible(true)}
              className={`${navLink} -mr-1 ml-2 px-1 tabular-nums`}
            >
              Bag ({bagCount})
            </button>
          </div>
        </div>
      </header>

      <SiteMenu open={menuOpen} onClose={closeMenu} favouriteCount={favouriteCount} />
      <CartSlider cartVisible={cartVisible} setCartVisible={setCartVisible} />
    </>
  );
}

export default Navbar;
