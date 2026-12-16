import { Link } from "react-router-dom";
import { useCollections } from "../context/CollectionsContext";
import { genderPath, shopAllPath } from "../lib/shopLinks";
import { TornEdge } from "./ui/Torn";
import ThemeToggle from "./ui/ThemeToggle";
import { LogoMark, Wordmark } from "./Navbar/navParts";

const EMAIL = "monkedition@gmail.com";

const linkClass =
  "inline-flex min-h-tap items-center font-mono text-label uppercase transition-colors hover:text-accent lg:min-h-8";

function LinkColumn({ title, links }) {
  return (
    <div>
      <p className="label text-paper/50">{title}</p>
      <ul className="mt-3">
        {links.map(({ label, to, href }) => (
          <li key={label}>
            {to ? (
              <Link to={to} className={linkClass}>
                {label}
              </Link>
            ) : (
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className={linkClass}
              >
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The shop footer: torn edge, wordmark, link columns, then © and the theme switch. */
function Footer() {
  const { CollectionsData } = useCollections();

  const shop = [
    { label: "Shop all", to: shopAllPath(CollectionsData) },
    ...Object.keys(CollectionsData ?? {}).map((gender) => ({ label: gender, to: genderPath(CollectionsData, gender) })),
    { label: "Favourites", to: "/wishlist" },
  ].filter((link) => link.to);

  return (
    <footer className="inverse-surface mt-section bg-ink text-paper">
      {/* The tear is drawn in the page colour over the footer, so nothing shows below it. */}
      <TornEdge seed={31} side="bottom" className="text-canvas" fibre="text-ink" />
      <div className="px-site grid gap-12 pb-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-gutter lg:pb-16 lg:pt-16">
        <div className="lg:col-span-5">
          <Link to="/" aria-label="Monkedition, home" className="group inline-flex items-center gap-3">
            <LogoMark className="h-[0.9em] text-h2" />
            <Wordmark className="text-h2" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/60">
            Oversized tees and streetwear, designed in-house and printed to order.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-gutter gap-y-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
          <LinkColumn title="Shop" links={shop} />
          <LinkColumn
            title="Help"
            links={[
              { label: "Shipping", to: "/shipping" },
              { label: "Returns", to: "/return" },
              { label: "Contact", to: "/contact" },
              { label: "About", to: "/about" },
            ]}
          />
          <LinkColumn
            title="Follow"
            links={[
              { label: "Instagram", href: "https://instagram.com/moonsflaredotcom" },
              { label: "Facebook", href: "https://facebook.com/moonsflaredotcom" },
              { label: "Email us", href: `mailto:${EMAIL}` },
            ]}
          />
        </nav>
      </div>

      <div className="border-t border-paper/15 pb-[calc(3.5rem+var(--safe-bottom))] lg:pb-[var(--safe-bottom)]">
        <div className="px-site flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 font-mono text-label uppercase text-paper/60">
          <p>© {new Date().getFullYear()} Monkedition</p>
          <div className="flex items-center gap-x-5">
            <Link to="/privacy" className="inline-flex min-h-tap items-center hover:text-accent">
              Privacy
            </Link>
            <Link to="/terms" className="inline-flex min-h-tap items-center hover:text-accent">
              Terms
            </Link>
            <ThemeToggle className="-mr-3 !text-paper hover:!text-accent" />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
