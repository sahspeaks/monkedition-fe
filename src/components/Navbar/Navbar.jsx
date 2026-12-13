import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart, Home, LayoutGrid, Search, ShoppingBag, User, UserRound } from "lucide-react";
import SiteSearch from "./SiteSearch";
import ProfileSheet from "./ProfileSheet";
import CartSlider from "./CartSlider";
import CollectionsSheet from "./CollectionsSheet";
import ThemeToggle from "../ui/ThemeToggle";
import { useCartContext } from "../../context/CartContext";
import { useWishlist } from "../../context/WhislistContext";
import { useCollections } from "../../context/CollectionsContext";
import { useAuth } from "../../context/NewAuthContext";
import { genderPath, shopAllPath } from "../../lib/shopLinks";
import { CountDot, LogoMark, iconButton, navLink, Wordmark } from "./navParts";

const icon = "h-[18px] w-[18px]";

/** One button in the bottom bar: icon over a small label; the current page is marked in the accent. */
const tab = (active) =>
  `relative flex h-14 flex-1 flex-col items-center justify-center gap-1 font-mono text-[0.625rem] uppercase tracking-[0.04em] transition-colors ${
    active
      ? "text-accent before:absolute before:inset-x-5 before:top-0 before:h-0.5 before:bg-accent"
      : "text-ink hover:text-accent"
  }`;

/**
 * The shop's navigation.
 * Desktop: one row on top: wordmark · SHOP ALL / MEN / WOMEN / ABOUT · theme, search,
 * favourites, account, BAG (n).
 * Phones and tablets: a slim top row (wordmark · favourites, theme) and a bar
 * fixed to the bottom of the screen, in thumb reach: HOME · SHOP · SEARCH · BAG · PROFILE.
 * SHOP opens the collections sheet; PROFILE opens account, orders and log out.
 */
function Navbar() {
  const location = useLocation();
  const { getCartCount } = useCartContext();
  const { wishlistItems } = useWishlist();
  const { CollectionsData, fetchCollections } = useCollections();
  const { user } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [cartVisible, setCartVisible] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const bagCount = getCartCount();
  const favouriteCount = wishlistItems?.length ?? 0;
  const shopAll = shopAllPath(CollectionsData);
  const path = location.pathname;

  const links = [
    { label: "Shop all", to: shopAll },
    ...Object.keys(CollectionsData ?? {}).map((gender) => ({ label: gender, to: genderPath(CollectionsData, gender) })),
    { label: "About", to: "/about" },
  ].filter((link) => link.to);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  // A new page closes the drawer.
  useEffect(() => {
    setProfileOpen(false);
    setShopOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-canvas transition-colors duration-300 ${
          scrolled ? "border-line" : "border-transparent"
        }`}
      >
        <div className="px-site flex h-14 items-center gap-1 sm:h-16 lg:gap-8">
          <Link to="/" aria-label="Monkedition, home" className="group flex shrink-0 items-center gap-2 text-ink sm:gap-2.5">
            <LogoMark className="h-6 sm:h-7 lg:h-8" />
            <Wordmark className="block text-[1.5rem] sm:text-[1.75rem] lg:text-[2rem]" />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 justify-center gap-8 lg:flex">
            {links.map((link) => (
              <Link key={link.label} to={link.to} className={navLink}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="-mr-3 ml-auto flex items-center lg:mr-0 lg:ml-0">
            <ThemeToggle />
            <span className="hidden lg:block">
              <SiteSearch
                label={<Search className={icon} strokeWidth={1.75} aria-hidden="true" />}
                triggerClassName={(active) => `${iconButton} ${active ? "text-accent" : ""}`}
              />
            </span>
            <Link to="/wishlist" aria-label={`Favourites, ${favouriteCount} items`} className={iconButton}>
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
              className={`${navLink} -mr-1 ml-2 hidden px-1 tabular-nums lg:inline-flex`}
            >
              Bag ({bagCount})
            </button>
          </div>
        </div>
      </header>

      {/* Phones and tablets: the main actions, fixed to the bottom of the screen. */}
      <nav
        aria-label="Shop"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas pb-[var(--safe-bottom)] lg:hidden"
      >
        <div className="mx-auto flex max-w-2xl">
          <Link to="/" className={tab(path === "/")} aria-current={path === "/" ? "page" : undefined}>
            <Home className={icon} strokeWidth={1.75} aria-hidden="true" />
            Home
          </Link>
          <button
            type="button"
            onClick={() => setShopOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={shopOpen}
            className={tab(shopOpen || path.startsWith("/collection"))}
          >
            <LayoutGrid className={icon} strokeWidth={1.75} aria-hidden="true" />
            Shop
          </button>
          <SiteSearch
            onPhone
            label={
              <>
                <Search className={icon} strokeWidth={1.75} aria-hidden="true" />
                Search
              </>
            }
            triggerClassName={(active) => tab(active || path === "/search")}
          />
          <button type="button" onClick={() => setCartVisible(true)} className={tab(cartVisible || path === "/cart")}>
            <span className="relative">
              <ShoppingBag className={icon} strokeWidth={1.75} aria-hidden="true" />
              {bagCount > 0 && (
                <span className="absolute -right-2.5 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[0.5625rem] leading-none text-on-accent tabular-nums">
                  {bagCount > 99 ? "99+" : bagCount}
                </span>
              )}
            </span>
            Bag
            <span className="sr-only">, {bagCount} items</span>
          </button>
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={profileOpen}
            className={tab(profileOpen || path === "/profile" || path === "/orders")}
          >
            <UserRound className={icon} strokeWidth={1.75} aria-hidden="true" />
            Profile
          </button>
        </div>
      </nav>

      <ProfileSheet open={profileOpen} onClose={() => setProfileOpen(false)} />
      <CollectionsSheet open={shopOpen} onClose={() => setShopOpen(false)} />
      <CartSlider cartVisible={cartVisible} setCartVisible={setCartVisible} />
    </>
  );
}

export default Navbar;
