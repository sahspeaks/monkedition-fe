import { Link } from "react-router-dom";

// A track holds its content twice and slides by half its width, so the loop is
// seamless. It pauses on hover and keyboard focus. With reduced motion the
// global rule stops it and the row scrolls by hand instead.

function Track({ children, reverse = false, seconds }) {
  return (
    <div className="group flex overflow-hidden motion-reduce:overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div
        className={`flex w-max shrink-0 ${reverse ? "animate-marquee-ltr" : "animate-marquee-rtl"} group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]`}
        style={{ "--marquee-duration": `${seconds}s` }}
      >
        {children(false)}
        {children(true)}
      </div>
    </div>
  );
}

const PILL_COLOURS = {
  green: "bg-tag-green",
  pink: "bg-tag-pink",
  blue: "bg-tag-blue",
  accent: "bg-accent",
  paper: "bg-paper border border-line",
};
const CYCLE = ["green", "pink", "blue", "paper"];

function PillSet({ list, duplicate }) {
  return (
    <ul className="flex shrink-0 gap-2 pr-2 sm:gap-3 sm:pr-3" aria-hidden={duplicate || undefined}>
      {list.map((item, i) => (
        <li key={`${item.to}-${i}`}>
          <Link
            to={item.to}
            tabIndex={duplicate ? -1 : undefined}
            className={`flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-ink transition-transform duration-500 ease-jitter hover:scale-[1.04] sm:gap-3 sm:py-2 sm:pl-2 sm:pr-6 ${
              PILL_COLOURS[item.color ?? CYCLE[i % CYCLE.length]]
            }`}
          >
            {item.image && (
              <img
                src={item.image}
                alt=""
                loading="lazy"
                className="h-9 w-9 rounded-full bg-photo object-cover sm:h-14 sm:w-14"
              />
            )}
            <span className="whitespace-nowrap font-display text-lg uppercase leading-none sm:text-3xl">
              {item.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * VS/Goods-style rows of pills, each a round thumbnail + label, moving in
 * opposite directions. One row on phones, two from tablet up.
 * @param {{ items: { label: string, to: string, image?: string, color?: string }[], rows?: number }} props
 */
export function PillMarquee({ items, rows = 2, className = "" }) {
  if (!items?.length) return null;
  const seconds = Math.max(20, items.length * 5);
  const half = Math.ceil(items.length / 2);
  const rowItems = rows > 1 && items.length > 3 ? [items.slice(0, half), items.slice(half)] : [items];

  if (rowItems.length === 1) {
    return (
      <div className={className}>
        <Track seconds={seconds}>{(dup) => <PillSet list={items} duplicate={dup} />}</Track>
      </div>
    );
  }
  return (
    <div className={className}>
      {/* Phones: one row with everything. */}
      <div className="md:hidden">
        <Track seconds={seconds}>{(dup) => <PillSet list={items} duplicate={dup} />}</Track>
      </div>
      {/* Tablet up: two rows, opposite directions. */}
      <div className="hidden flex-col gap-3 md:flex">
        {rowItems.map((list, row) => (
          <Track key={row} reverse={row === 1} seconds={seconds}>
            {(dup) => <PillSet list={list} duplicate={dup} />}
          </Track>
        ))}
      </div>
    </div>
  );
}

/** One band of large repeating text, e.g. "FREE SHIPPING ✺ NEW DROP ✺". */
export function TextMarquee({ items, reverse = false, className = "", seconds = 30 }) {
  if (!items?.length) return null;
  const renderSet = (duplicate) => (
    <p className="flex shrink-0 items-center" aria-hidden={duplicate || undefined}>
      {items.map((text, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-4 sm:px-6">{text}</span>
          <span aria-hidden="true" className="text-accent">✺</span>
        </span>
      ))}
    </p>
  );
  return (
    <div className={`py-3 font-display text-3xl uppercase leading-none sm:py-4 sm:text-5xl ${className}`}>
      <Track reverse={reverse} seconds={seconds}>
        {renderSet}
      </Track>
    </div>
  );
}
