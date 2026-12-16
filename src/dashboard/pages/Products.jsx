import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { admin, query } from "../api";
import { useAuth } from "../../context/NewAuthContext";
import { CHARGES, GST, costPrice, monkCharges, rupeesExact, withGst } from "../margin";
import { LinkButton, Badge, Button, Card, Notice, Page, Pagination, SearchBox, Spinner, Table, useAction, useLoad } from "../ui";

const Products = () => {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useLoad(() => admin.get(`/products${query({ q, page })}`), [q, page]);
  const { busy, error: deleteError, run } = useAction();
  // only admins see what Qikink charges
  const isAdmin = Boolean(useAuth().user?.roles?.includes("ADMIN"));
  const dash = <span className="text-gray-400">—</span>;
  const costColumns = isAdmin
    ? [
        {
          label: "Base price",
          className: "text-right",
          render: (p) => (p.baseCost != null ? rupeesExact(p.baseCost) : <span className="text-gray-400" title="Open the product and add its base price">—</span>),
        },
        // Qikink's per-order charges, each with GST
        ...CHARGES.map((charge) => ({
          label: charge.label,
          className: "text-right whitespace-nowrap",
          render: () => <span title={`₹${charge.amount} + ${GST * 100}% GST`}>{rupeesExact(withGst(charge.amount))}</span>,
        })),
        {
          label: "Total CP",
          className: "text-right whitespace-nowrap",
          render: (p) => {
            const cp = costPrice(p.baseCost);
            if (cp == null) return dash;
            return (
              <span className={`font-semibold ${cp > p.price ? "text-red-700" : ""}`} title="Base price + charges with GST">
                {rupeesExact(cp)}
              </span>
            );
          },
        },
        {
          label: "MonkEdition charges",
          className: "text-right whitespace-nowrap",
          render: (p) => {
            const { items, total } = monkCharges(p.price);
            const breakdown = items.map((c) => `${c.label}: ${c.percent}% of ₹${p.price} = ${rupeesExact(c.amount)}`).join("\n");
            return (
              <span className="cursor-help underline decoration-dotted underline-offset-4" title={breakdown}>
                {rupeesExact(total)}
              </span>
            );
          },
        },
        {
          label: "Profit",
          className: "text-right whitespace-nowrap",
          render: (p) => {
            const cp = costPrice(p.baseCost);
            if (cp == null) return dash;
            const profit = p.price - cp - monkCharges(p.price).total;
            return (
              <span className={profit < 0 ? "text-red-700 font-medium" : "text-green-800 font-medium"} title="Selling price minus Total CP and MonkEdition charges">
                {rupeesExact(profit)}
                <span className="ml-1 text-xs text-gray-500">{Math.round((profit / p.price) * 100)}%</span>
              </span>
            );
          },
        },
      ]
    : [];

  const remove = (product) => {
    if (!window.confirm(`Delete "${product.name}" for good? Its stock, reviews and wishlist entries go too. This can't be undone.`)) return;
    run(async () => {
      await admin.delete(`/products/${product.id}`);
      // The last product on a page: step back so the list isn't empty.
      if (data?.items?.length === 1 && page > 1) setPage(page - 1);
      else reload();
    });
  };

  return (
    <Page
      title="Products"
      actions={<LinkButton to="/dashboard/products/new" variant="accent">Add product</LinkButton>}
    >
      <Card>
        <div className="mb-4">
          <SearchBox placeholder="Search products" onSearch={(value) => { setQ(value); setPage(1); }} />
        </div>
        <Notice>{error || deleteError}</Notice>
        {loading && !data ? (
          <Spinner />
        ) : (
          <>
            <Table
              rows={data?.items}
              rowKey={(product) => product.id}
              onRowClick={(product) => navigate(`/dashboard/products/${product.id}`)}
              empty="No products match."
              columns={[
                {
                  label: "Product",
                  render: (p) => (
                    <span className="flex items-center gap-3 min-w-[14rem]">
                      {p.image ? (
                        <img src={p.image} alt="" className="h-12 w-12 rounded-lg object-cover bg-gray-100" />
                      ) : (
                        <span className="h-12 w-12 rounded-lg bg-gray-100" />
                      )}
                      <span className="font-medium">{p.name}</span>
                    </span>
                  ),
                },
                { label: "Status", render: (p) => <Badge value={p.status} /> },
                { label: "Price", render: (p) => `₹${p.price}`, className: "text-right" },
                { label: "MRP", render: (p) => (p.mrp != null ? `₹${p.mrp}` : "—"), className: "text-right" },
                ...costColumns,
                {
                  label: "In stock",
                  render: (p) => <span className={p.available <= 10 ? "text-orange-700 font-medium" : ""}>{p.available}</span>,
                  className: "text-right",
                },
                {
                  label: "",
                  className: "text-right",
                  render: (p) => (
                    <Button
                      variant="danger"
                      disabled={busy}
                      aria-label={`Delete ${p.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(p);
                      }}
                    >
                      Delete
                    </Button>
                  ),
                },
              ]}
            />
            <Pagination page={data?.page} onChange={setPage} />
          </>
        )}
      </Card>
    </Page>
  );
};

export default Products;
