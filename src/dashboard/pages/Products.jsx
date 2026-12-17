// Products: tabs by status with counts, search and sort, one row per product
// with its colours, price and stock at a glance, and a menu of actions per
// row. Admins also see cost price and profit, with breakdowns on hover.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Archive, ArchiveRestore, ExternalLink, MoreHorizontal, Package, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { admin, query } from "../api";
import { useAuth } from "../../context/NewAuthContext";
import { COLOURS } from "../colours";
import { CHARGES, GST, costPrice, monkCharges, rupeesExact, withGst } from "../margin";
import { LinkButton, Notice, Page, Pagination, SearchBox, useAction, useLoad } from "../ui";

const TABS = [
  { key: "", label: "All" },
  { key: "ACTIVE", label: "In shop" },
  { key: "DRAFT", label: "Drafts" },
  { key: "ARCHIVED", label: "Removed" },
];

const SORTS = [
  ["-createdAt", "Newest first"],
  ["createdAt", "Oldest first"],
  ["name", "Name A–Z"],
  ["-name", "Name Z–A"],
  ["price", "Price: low to high"],
  ["-price", "Price: high to low"],
];

const LOW_STOCK = 10;
const colourByCode = new Map(COLOURS.map((c) => [c.code, c]));
const inr = (n) => `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const STATUS = {
  ACTIVE: ["In shop", "bg-green-100 text-green-800"],
  DRAFT: ["Draft", "bg-yellow-100 text-yellow-800"],
  ARCHIVED: ["Removed", "bg-gray-100 text-gray-600"],
};
const StatusPill = ({ status }) => {
  const [label, tone] = STATUS[status] ?? [status, "bg-gray-100 text-gray-700"];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{label}</span>;
};

/** Up to 6 colour dots, then "+N". */
const ColourDots = ({ codes = [] }) => {
  if (!codes.length) return null;
  const shown = codes.slice(0, 6);
  return (
    <span className="mt-1 flex items-center gap-1" aria-label={`${codes.length} colour${codes.length > 1 ? "s" : ""}`}>
      {shown.map((code) => {
        const c = colourByCode.get(code);
        return <span key={code} title={c?.name ?? code} className="h-3 w-3 rounded-full ring-1 ring-black/15" style={{ background: c?.hex ?? "#ddd" }} />;
      })}
      {codes.length > shown.length && <span className="text-xs text-gray-500">+{codes.length - shown.length}</span>}
    </span>
  );
};

const StockChip = ({ n }) => {
  if (n <= 0) return <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Out of stock</span>;
  if (n <= LOW_STOCK)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">
        {n} · Low
      </span>
    );
  return <span className="tabular-nums">{n}</span>;
};

/** A number with a breakdown that opens on hover or keyboard focus. Fixed, so the table's scroll never clips it. */
const Breakdown = ({ children, lines, total, className = "" }) => {
  const ref = useRef(null);
  const [at, setAt] = useState(null);
  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setAt({ top: r.bottom + 6, right: window.innerWidth - r.right });
  };
  return (
    <span
      ref={ref}
      tabIndex={0}
      onMouseEnter={show}
      onMouseLeave={() => setAt(null)}
      onFocus={show}
      onBlur={() => setAt(null)}
      onClick={(e) => e.stopPropagation()}
      className={`cursor-help underline decoration-dotted decoration-gray-400 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded ${className}`}
    >
      {children}
      {at && (
        <span role="tooltip" style={{ top: at.top, right: at.right }} className="fixed z-50 w-64 rounded-xl border border-gray-200 bg-white p-3 text-left text-xs font-normal text-gray-700 shadow-lg no-underline">
          {lines.map(([label, value, note]) => (
            <span key={label} className="flex justify-between gap-3 py-0.5">
              <span>
                {label}
                {note && <span className="ml-1 text-gray-400">{note}</span>}
              </span>
              <span className="tabular-nums">{value}</span>
            </span>
          ))}
          <span className="mt-1 flex justify-between gap-3 border-t border-gray-200 pt-1.5 font-semibold text-gray-900">
            <span>{total[0]}</span>
            <span className="tabular-nums">{total[1]}</span>
          </span>
        </span>
      )}
    </span>
  );
};

/** The ⋯ menu on each row. */
const RowMenu = ({ product, busy, onStatus, onDelete }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const item = "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 disabled:opacity-50";
  const act = (fn) => (e) => {
    e.stopPropagation();
    setOpen(false);
    fn();
  };
  return (
    <div ref={ref} className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={`Actions for ${product.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-1 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
          <Link role="menuitem" to={`/dashboard/products/${product.id}`} className={item}>
            <Pencil className="h-4 w-4 text-gray-500" /> Edit
          </Link>
          {product.status === "ACTIVE" && (
            <a role="menuitem" href={`/product/${product.id}`} target="_blank" rel="noreferrer" className={item} onClick={(e) => e.stopPropagation()}>
              <ExternalLink className="h-4 w-4 text-gray-500" /> View in shop
            </a>
          )}
          {product.status === "ACTIVE" ? (
            <button role="menuitem" type="button" disabled={busy} className={item} onClick={act(() => onStatus(product, "ARCHIVED"))}>
              <Archive className="h-4 w-4 text-gray-500" /> Remove from shop
            </button>
          ) : (
            <button role="menuitem" type="button" disabled={busy} className={item} onClick={act(() => onStatus(product, "ACTIVE"))}>
              <ArchiveRestore className="h-4 w-4 text-gray-500" /> Put back in shop
            </button>
          )}
          <div className="my-1 border-t border-gray-100" />
          <button role="menuitem" type="button" disabled={busy} className={`${item} text-red-700 hover:bg-red-50`} onClick={act(() => onDelete(product))}>
            <Trash2 className="h-4 w-4" /> Delete…
          </button>
        </div>
      )}
    </div>
  );
};

const SkeletonRows = ({ cols }) =>
  Array.from({ length: 5 }, (_, i) => (
    <tr key={i} className="border-b border-gray-100">
      <td className="px-4 py-3">
        <span className="flex items-center gap-3">
          <span className="h-14 w-14 animate-pulse rounded-lg bg-gray-200" />
          <span className="h-4 w-40 animate-pulse rounded bg-gray-200" />
        </span>
      </td>
      {Array.from({ length: cols - 1 }, (_, j) => (
        <td key={j} className="px-4 py-3">
          <span className="ml-auto block h-4 w-14 animate-pulse rounded bg-gray-200" />
        </td>
      ))}
    </tr>
  ));

const Products = () => {
  const navigate = useNavigate();
  const isAdmin = Boolean(useAuth().user?.roles?.includes("ADMIN"));
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);

  const list = useLoad(() => admin.get(`/products${query({ q, status, sort, page })}`), [q, status, sort, page]);
  // one tiny request per tab, for the counts
  const counts = useLoad(
    () =>
      Promise.all(TABS.map((t) => admin.get(`/products${query({ q, status: t.key, size: 1 })}`).then((r) => [t.key, r.page?.totalItems ?? 0]))).then(Object.fromEntries),
    [q],
  );
  const { busy, error: actionError, run } = useAction();

  const refresh = () => {
    list.reload();
    counts.reload();
  };
  const changeStatus = (product, next) =>
    run(async () => {
      await admin.patch(`/products/${product.id}/status`, { status: next });
      refresh();
    });
  const remove = (product) => {
    if (!window.confirm(`Delete "${product.name}" for good? Its stock, reviews and wishlist entries go too. This can't be undone.\n\nTo just hide it, use "Remove from shop" instead.`)) return;
    run(async () => {
      await admin.delete(`/products/${product.id}`);
      if (list.data?.items?.length === 1 && page > 1) setPage(page - 1);
      refresh();
    });
  };

  const rows = list.data?.items ?? [];
  const tabs = TABS.filter((t) => t.key !== "DRAFT" || (counts.data?.DRAFT ?? 0) > 0);
  const colCount = 4 + (isAdmin ? 4 : 0) + 1;
  const th = "px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500 whitespace-nowrap";
  const td = "px-4 py-3 align-middle";

  return (
    <Page
      title="Products"
      subtitle={counts.data ? `${counts.data[""]} product${counts.data[""] === 1 ? "" : "s"} · ${counts.data.ACTIVE ?? 0} in the shop` : undefined}
      actions={
        <span className="flex gap-2">
          <LinkButton to="/studio">
            <Sparkles className="mr-1.5 inline h-4 w-4 align-[-2px]" /> Make in Studio
          </LinkButton>
          <LinkButton to="/dashboard/products/new" variant="accent">
            <Plus className="mr-1 inline h-4 w-4 align-[-2px]" /> Add product
          </LinkButton>
        </span>
      }
    >
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200 px-3" role="tablist" aria-label="Filter by status">
          {tabs.map((t) => {
            const active = status === t.key;
            return (
              <button
                key={t.key || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatus(t.key);
                  setPage(1);
                }}
                className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm ${active ? "border-orange-500 font-medium text-gray-900" : "border-transparent text-gray-500 hover:text-gray-900"}`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 text-xs tabular-nums ${active ? "bg-orange-100 text-orange-800" : "bg-gray-100 text-gray-600"}`}>{counts.data?.[t.key] ?? "·"}</span>
              </button>
            );
          })}
        </div>

        {/* toolbar */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchBox
            placeholder="Search by name"
            onSearch={(value) => {
              setQ(value);
              setPage(1);
            }}
          />
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Sort
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {SORTS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="px-4">
          <Notice>{list.error || actionError}</Notice>
        </div>

        {/* table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-y border-gray-200 bg-gray-50 text-left">
              <tr>
                <th scope="col" className={th}>Product</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} text-right`}>Price</th>
                <th scope="col" className={`${th} text-right`}>Stock</th>
                {isAdmin && (
                  <>
                    <th scope="col" className={`${th} text-right`}>Base price</th>
                    <th scope="col" className={`${th} text-right`}>Total CP</th>
                    <th scope="col" className={`${th} text-right`}>MonkEdition</th>
                    <th scope="col" className={`${th} text-right`}>Profit</th>
                  </>
                )}
                <th scope="col" className={th}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.loading && !list.data ? (
                <SkeletonRows cols={colCount} />
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={colCount} className="px-4 py-14 text-center">
                    <Package className="mx-auto h-8 w-8 text-gray-300" aria-hidden="true" />
                    <p className="mt-2 font-medium text-gray-900">{q ? `Nothing matches "${q}"` : status ? "No products here" : "No products yet"}</p>
                    <p className="mt-1 text-sm text-gray-500">{q ? "Try a shorter or different name." : "Make one in the Studio, or add it by hand."}</p>
                    {!q && !status && (
                      <div className="mt-4 flex justify-center gap-2">
                        <LinkButton to="/studio">Make in Studio</LinkButton>
                        <LinkButton to="/dashboard/products/new" variant="accent">
                          Add product
                        </LinkButton>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                rows.map((p) => {
                  const cp = isAdmin ? costPrice(p.baseCost) : null;
                  const fees = monkCharges(p.price);
                  const profit = cp == null ? null : p.price - cp - fees.total;
                  const off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => navigate(`/dashboard/products/${p.id}`)}
                      className={`cursor-pointer border-b border-gray-100 last:border-0 hover:bg-orange-50/40 ${p.status === "ARCHIVED" ? "text-gray-500" : ""}`}
                    >
                      <td className={td}>
                        <span className="flex min-w-[16rem] items-center gap-3">
                          {p.image ? (
                            <img src={p.image} alt="" loading="lazy" className={`h-14 w-14 shrink-0 rounded-lg bg-gray-100 object-cover ${p.status === "ARCHIVED" ? "opacity-60 grayscale" : ""}`} />
                          ) : (
                            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-gray-100">
                              <Package className="h-5 w-5 text-gray-400" />
                            </span>
                          )}
                          <span className="min-w-0">
                            <Link to={`/dashboard/products/${p.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium text-gray-900 hover:underline">
                              {p.name}
                            </Link>
                            <ColourDots codes={p.colours} />
                          </span>
                        </span>
                      </td>
                      <td className={td}>
                        <StatusPill status={p.status} />
                      </td>
                      <td className={`${td} text-right whitespace-nowrap`}>
                        <span className="font-medium tabular-nums text-gray-900">{inr(p.price)}</span>
                        {off > 0 && (
                          <span className="block text-xs text-gray-500">
                            <s className="tabular-nums">{inr(p.mrp)}</s> · {off}% off
                          </span>
                        )}
                      </td>
                      <td className={`${td} text-right whitespace-nowrap`}>
                        <StockChip n={p.available} />
                      </td>
                      {isAdmin && (
                        <>
                          <td className={`${td} text-right whitespace-nowrap tabular-nums`}>
                            {p.baseCost != null ? rupeesExact(p.baseCost) : <span className="text-gray-400" title="Open the product and add its base price">Not set</span>}
                          </td>
                          <td className={`${td} text-right whitespace-nowrap`}>
                            {cp == null ? (
                              <span className="text-gray-400">—</span>
                            ) : (
                              <Breakdown
                                className={`font-semibold tabular-nums ${cp > p.price ? "text-red-700" : "text-gray-900"}`}
                                lines={[["Base price", rupeesExact(p.baseCost)], ...CHARGES.map((c) => [c.label, rupeesExact(withGst(c.amount)), `₹${c.amount} + ${GST * 100}%`])]}
                                total={["Total CP", rupeesExact(cp)]}
                              >
                                {rupeesExact(cp)}
                              </Breakdown>
                            )}
                          </td>
                          <td className={`${td} text-right whitespace-nowrap`}>
                            <Breakdown className="tabular-nums" lines={fees.items.map((c) => [c.label, rupeesExact(c.amount), `${c.percent}% of ${inr(p.price)}`])} total={["MonkEdition charges", rupeesExact(fees.total)]}>
                              {rupeesExact(fees.total)}
                            </Breakdown>
                          </td>
                          <td className={`${td} text-right whitespace-nowrap`}>
                            {profit == null ? (
                              <span className="text-gray-400">—</span>
                            ) : (
                              <Breakdown
                                className={`font-semibold tabular-nums ${profit < 0 ? "text-red-700" : "text-green-800"}`}
                                lines={[
                                  ["Selling price", rupeesExact(p.price)],
                                  ["Total CP", `− ${rupeesExact(cp)}`],
                                  ["MonkEdition charges", `− ${rupeesExact(fees.total)}`],
                                ]}
                                total={["Profit", `${rupeesExact(profit)} · ${Math.round((profit / p.price) * 100)}%`]}
                              >
                                {rupeesExact(profit)}
                                <span className="ml-1 text-xs font-normal text-gray-500">{Math.round((profit / p.price) * 100)}%</span>
                              </Breakdown>
                            )}
                          </td>
                        </>
                      )}
                      <td className={`${td} text-right`}>
                        <RowMenu product={p} busy={busy} onStatus={changeStatus} onDelete={remove} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4">
          <Pagination page={list.data?.page} onChange={setPage} />
        </div>
      </div>
    </Page>
  );
};

export default Products;
