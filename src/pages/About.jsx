import useBrandPhoto from "../hooks/useBrandPhoto";
import { sized } from "../lib/images";
import SectionLabel from "../components/ui/SectionLabel";
import { Reveal } from "../components/ui/Reveal";

const PILLARS = [
  {
    title: "Quality assurance",
    text: "We take pride in our streetwear designs that combine urban vibes with contemporary aesthetics, ensuring you look effortlessly cool wherever you go. Each piece is carefully crafted to meet our high standards of quality and style.",
  },
  {
    title: "Our story",
    text: "Monkedition was founded by a team of four passionate individuals who wear many hats – designers, developers, and dreamers. United by a shared vision, we set out to create a brand that resonates with today's youth. Our journey began with an idea, fueled by creativity and hard work.",
  },
  {
    title: "Looking ahead",
    text: "While we currently focus on delivering the best in t-shirt fashion and streetwear, we're excited about the possibilities the future holds. Collaborations with talented artists and designers are on the horizon, and we're eager to grow alongside our community.",
  },
];

/** About (docs/STOREFRONT_PLAN.md §5 step 9). Same words as before, new layout. */
function About() {
  const photo = useBrandPhoto(1);
  return (
    <div className="pb-section">
      <header className="px-site pt-8 sm:pt-12">
        <p className="label text-muted">About</p>
        <h1 className="mt-2 max-w-5xl font-display text-display uppercase">
          Made for the <span className="text-accent">bold</span>
        </h1>
      </header>

      <section className="px-site mt-12 grid gap-10 md:grid-cols-2 md:gap-gutter">
        <div className="aspect-[4/5] overflow-hidden bg-photo">
          {photo && <img src={sized(photo, 1080)} alt="" className="h-full w-full object-cover grayscale contrast-125" />}
        </div>
        <div className="space-y-6 text-base leading-relaxed md:self-center">
          <p>
            Welcome to Monkedition, where style meets comfort and affordability. We&apos;re thrilled to have you here! At
            Monkedition, we believe that fashion should be as unique as the people wearing it. That&apos;s why we specialize in
            creating high-quality t-shirts and streetwear – from classic fits to oversized and acid-washed styles – designed to
            make you stand out.
          </p>
          <p className="text-muted">
            Our collection is tailored for the new generation – the bold, the creative, and the unapologetically stylish.
            Whether you&apos;re an anime enthusiast, a Marvel or DC superfan, or someone who loves trendy, statement-making
            apparel, Monkedition has something for you.
          </p>
          <div className="border-t border-ink pt-6">
            <h2 className="label">Our mission</h2>
            <p className="mt-3 text-muted">
              At Monkedition, our mission is simple: to provide you with unique designs that let your personality shine while
              offering unbeatable comfort and value. With prices starting at just ₹800, we&apos;re committed to bringing you
              exceptional designs without breaking the bank.
            </p>
          </div>
        </div>
      </section>

      <section className="px-site mt-section">
        <SectionLabel index={1}>Why choose us</SectionLabel>
        <div className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.title} delay={i * 0.08} className="bg-canvas p-6 sm:p-8">
              <h3 className="font-display text-h3 uppercase">{pillar.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted">{pillar.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export default About;
