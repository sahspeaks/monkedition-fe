import useBrandPhoto from "../hooks/useBrandPhoto";
import { sized } from "../lib/images";

const WHATSAPP = "7569795229";
const EMAIL = "monkedition@gmail.com";

function Row({ label, children }) {
  return (
    <div className="grid gap-1 border-t border-line py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <dt className="label text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const big = "font-display text-h3 uppercase transition-colors hover:text-accent";

/** Contact (docs/STOREFRONT_PLAN.md §5 step 9): the same details, each one a tap away. */
function Contact() {
  const photo = useBrandPhoto(2);
  return (
    <div className="pb-section">
      <header className="px-site pt-8 sm:pt-12">
        <p className="label text-muted">Contact</p>
        <h1 className="mt-2 font-display text-display uppercase">
          Get in <span className="text-accent">touch</span>
        </h1>
      </header>

      <section className="px-site mt-12 grid gap-10 md:grid-cols-2 md:gap-gutter">
        <dl className="md:order-2 md:self-end">
          <Row label="WhatsApp">
            <a href={`https://wa.me/91${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={big}>
              +91 {WHATSAPP}
            </a>
            <p className="mt-1 text-sm text-muted">The fastest way to reach us.</p>
          </Row>
          <Row label="Email">
            <a href={`mailto:${EMAIL}`} className={`${big} break-all`}>
              {EMAIL}
            </a>
          </Row>
          <Row label="Based in">
            <p className="font-display text-h3 uppercase">Tirupati, Andhra Pradesh</p>
            <p className="mt-1 text-sm text-muted">India</p>
          </Row>
          <Row label="Join our team">
            <p className="text-sm text-muted">
              Want to be part of something amazing? Tell us what you do at{" "}
              <a href={`mailto:${EMAIL}?subject=Joining%20Monkedition`} className="text-ink underline hover:text-accent">
                {EMAIL}
              </a>
              .
            </p>
          </Row>
        </dl>
        <div className="aspect-[4/5] overflow-hidden bg-photo md:order-1">
          {photo && <img src={sized(photo, 1080)} alt="" className="h-full w-full object-cover grayscale contrast-125" />}
        </div>
      </section>
    </div>
  );
}

export default Contact;
