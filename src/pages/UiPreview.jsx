// Dev-only preview of the storefront foundation (docs/STOREFRONT_PLAN.md §4),
// at /__ui. Not routed in production builds.
import { useEffect, useState } from "react";
import { getFeaturedProducts } from "../api/catalog";
import { ProductItem } from "../components/ProductItem";
import BracketButton from "../components/ui/BracketButton";
import CountLink from "../components/ui/CountLink";
import SectionLabel from "../components/ui/SectionLabel";
import Tag, { BadgeTag } from "../components/ui/Tag";
import { PillMarquee, TextMarquee } from "../components/ui/Marquee";
import { Reveal, SplitReveal } from "../components/ui/Reveal";
import { Sticker, TornEdge } from "../components/ui/Torn";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

const BADGES = ["new", "staff-pick", "sale", "top-rated", "low-stock", "sold-out"];

export default function UiPreview() {
  const [products, setProducts] = useState(null);
  const [liked, setLiked] = useState(new Set());

  useEffect(() => {
    getFeaturedProducts().then(setProducts).catch(() => setProducts([]));
  }, []);

  // Show every badge on the real products, whatever the data says.
  const cards = (products ?? []).slice(0, 8).map((p, i) => ({
    ...p,
    badge: BADGES[i % BADGES.length],
    hoverImage: p.hoverImage ?? (products[(i + 1) % products.length]?.image || null),
  }));
  const pills = (products ?? []).slice(0, 8).map((p) => ({ label: p.name.replace(/^Dummy /, ""), to: `/product/${p._id}`, image: p.image }));

  return (
    <div className="bg-canvas pb-section">
      <div className="px-site pt-10">
        <p className="label text-muted">Phase 0 · foundation preview</p>
        <h1 className="mt-4 font-display text-display uppercase">Monk Edition</h1>
        <SplitReveal
          as="p"
          text="Where calm meets chaos. Oversized tees for loud minds."
          className="mt-4 max-w-3xl font-display text-h2 uppercase"
        />
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
          Body copy is Schibsted Grotesk. Headings are Anton. Every label, link and price is JetBrains Mono in
          small caps.
        </p>
      </div>

      <section className="px-site mt-section space-y-6">
        <SectionLabel index={1}>Buttons &amp; links</SectionLabel>
        <div className="flex flex-wrap items-center gap-4">
          <BracketButton>See collection</BracketButton>
          <BracketButton variant="accent">Shop all</BracketButton>
          <BracketButton variant="solid" size="lg">Add to bag</BracketButton>
          <BracketButton variant="dark" size="lg">Checkout</BracketButton>
        </div>
        <div className="flex flex-wrap gap-6">
          <CountLink label="Bag" count={2} onClick={() => {}} />
          <CountLink label="Favourites" count={liked.size} onClick={() => {}} />
          <CountLink label="Search" onClick={() => {}} />
        </div>
        <div className="max-w-md">
          <BracketButton variant="solid" size="lg" full>Add to bag (full width, phones)</BracketButton>
        </div>
      </section>

      <section className="px-site mt-section space-y-6">
        <SectionLabel index={2}>Tags</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {BADGES.map((b) => (
            <BadgeTag key={b} badge={b} discountPercent={b === "sale" ? 20 : 0} />
          ))}
          <Tag color="green">Oversized</Tag>
        </div>
      </section>

      <section className="mt-section space-y-6">
        <div className="px-site">
          <SectionLabel index={3}>Marquees</SectionLabel>
        </div>
        <PillMarquee items={pills} />
        <TextMarquee
          items={["Free shipping over ₹999", "New drop every Friday", "Made to order"]}
          className="border-y border-ink"
        />
      </section>

      <section className="px-site mt-section space-y-6">
        <SectionLabel index={4} action={<BracketButton variant="accent">View all</BracketButton>}>
          Product cards
        </SectionLabel>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4">
          {products === null
            ? Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)
            : cards.map((item, i) => (
                <Reveal key={item._id} delay={(i % 4) * 0.06}>
                  <ProductItem
                    id={item._id}
                    name={item.name}
                    image={item.image}
                    hoverImage={item.hoverImage}
                    badge={item.badge}
                    mrp={item.badge === "sale" ? Math.round(item.price * 1.25) : item.mrp}
                    price={item.price}
                    colors={item.color}
                    colours={item.colours}
                    like={liked.has(item._id)}
                    onLikeClick={() =>
                      setLiked((s) => {
                        const next = new Set(s);
                        next.has(item._id) ? next.delete(item._id) : next.add(item._id);
                        return next;
                      })
                    }
                  />
                </Reveal>
              ))}
        </div>
      </section>

      <section className="mt-section">
        <TornEdge seed={11} className="text-ink" />
        <div className="bg-ink px-gutter py-section text-paper">
          <div className="mx-auto flex max-w-site flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display text-h1 uppercase">
              Subscribe <span className="text-h3">(latest drops)</span>
            </h2>
            <Sticker className="bg-accent text-on-accent">Discount</Sticker>
          </div>
        </div>
        <TornEdge seed={23} side="bottom" className="text-ink" fibre="text-canvas" />
      </section>
    </div>
  );
}
