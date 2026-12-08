import React from "react";
import { useAuth } from "../context/NewAuthContext";
import BracketButton from "../components/ui/BracketButton";
import Skeleton from "../components/ui/Skeleton";
import { FormMessage } from "../components/account/AuthUI";
import StatusTimeline from "../components/account/StatusTimeline";
import { checkoutV2Enabled } from "../api/checkout";
import { Link, useLocation } from "react-router-dom";
import OrderReturns from "../components/OrderReturns";
import { payForOrder } from "../api/checkout";
import { cancelOrder, fetchMyOrders, paymentLabel } from "../api/orders";

const Orders = ({ embedded = false }) => {
  const { user, apiCall, logout } = useAuth();
  const [orders, setOrders] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [expandedOrder, setExpandedOrder] = React.useState(null);
  const [cancellingOrder, setCancellingOrder] = React.useState(null);
  const [cancelError, setCancelError] = React.useState(null);

  const location = useLocation();
  const [payingOrder, setPayingOrder] = React.useState(null);
  const [notice, setNotice] = React.useState(location.state?.notice ?? null);

  const handlePay = async (order) => {
    setPayingOrder(order._id);
    setCancelError(null);
    setNotice(null);
    try {
      const paid = await payForOrder({
        orderNumber: order.orderId,
        prefill: {
          name: order.deliveryAddress?.fullName,
          email: order.deliveryAddress?.email,
          contact: order.deliveryAddress?.phone,
        },
      });
      if (paid) {
        setNotice(`Thank you! We received your payment for ${order.orderId}.`);
        setOrders(await fetchMyOrders());
      }
    } catch (err) {
      setCancelError(err.message || "Could not start the payment. Please try again.");
    } finally {
      setPayingOrder(null);
    }
  };

  const handleCancel = async (order) => {
    const refundNote =
      order.paymentMethod === "RAZORPAY" && order.paymentStatus === "PAID"
        ? " Your payment will be refunded."
        : "";
    if (!window.confirm(`Cancel order ${order.orderId}?${refundNote}`)) return;
    setCancellingOrder(order._id);
    setCancelError(null);
    try {
      await cancelOrder(order.orderId);
      setOrders(await fetchMyOrders());
    } catch (err) {
      setCancelError(err.message || "Could not cancel this order. Please try again.");
    } finally {
      setCancellingOrder(null);
    }
  };

  React.useEffect(() => {
    const fetchOrders = async () => {
      if (!user?._id) {
        setError("No user data available");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // With checkout v2 on, orders live in v2 (v1's were copied there).
        if (await checkoutV2Enabled()) {
          setOrders(await fetchMyOrders());
          return;
        }

        const response = await apiCall(`/api/v1/orders/${user._id}`, {
          method: "GET",
        });

        if (response.success) {
          setOrders(response.orders);
        } else {
          throw new Error(response.message || "Failed to fetch orders");
        }
      } catch (err) {
        console.error("Orders fetch error:", err);

        // Handle specific error cases
        if (err.message.includes("token")) {
          setError("Session expired. Please log in again.");
          logout(); // Assuming you have access to the logout function
        } else {
          setError(err.message || "Error connecting to server");
        }

        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user?._id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Rendering below (docs/STOREFRONT_PLAN.md §5 step 8); the handlers above are unchanged.
  const Heading = embedded ? "h2" : "h1";
  const title = (
    <Heading className={embedded ? "font-display text-2xl uppercase leading-none" : "font-display text-h1 uppercase"}>
      Orders{" "}
      {!loading && user && (
        <span className="align-top font-mono text-label tabular-nums text-muted sm:text-base">[ {orders.length} ]</span>
      )}
    </Heading>
  );
  const wrap = (children) =>
    embedded ? <section>{children}</section> : <div className="px-site pb-section pt-8 sm:pt-12">{children}</div>;

  if (!user) {
    return wrap(
      <>
        {title}
        <div className="mt-6">
          <FormMessage tone="ok">Log in to see your orders.</FormMessage>
          <BracketButton to="/login?returnTo=%2Forders" variant="accent" className="-ml-2">
            Log in
          </BracketButton>
        </div>
      </>,
    );
  }

  if (loading) {
    return wrap(
      <>
        {title}
        <div className="mt-6 space-y-3" aria-hidden="true">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </>,
    );
  }

  const row = (label, value, className = "") => (
    <div className={`flex justify-between gap-4 py-1 ${className}`}>
      <dt className="text-muted">{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  );

  return wrap(
    <>
      {title}
      {error && <div className="mt-6"><FormMessage>{error}</FormMessage></div>}
      {notice && <div className="mt-6"><FormMessage tone="ok">{notice}</FormMessage></div>}
      {cancelError && <div className="mt-6"><FormMessage>{cancelError}</FormMessage></div>}

      {orders.length === 0 ? (
        <div className="mt-6">
          <p className="text-muted">No orders yet.</p>
          <BracketButton to="/" variant="accent" className="-ml-2 mt-3">
            Start shopping
          </BracketButton>
        </div>
      ) : (
        // Newest first, as before (the list arrives oldest first).
        <ul className="mt-6 flex flex-col-reverse gap-3">
          {orders.map((order) => {
            const open = expandedOrder === order._id;
            const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <li key={order._id} className="border border-line">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setExpandedOrder(open ? null : order._id)}
                  className="block w-full p-4 text-left transition-colors hover:bg-ink/[0.03] sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 font-mono text-label uppercase">
                    <div>
                      <p>{order.orderId}</p>
                      <p className="mt-1 text-muted">
                        {formatDate(order.createdAt)} · {count} {count === 1 ? "item" : "items"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums">{formatCurrency(order.totalAmount)}</span>
                      <span aria-hidden="true" className="w-[1ch] text-base">{open ? "−" : "+"}</span>
                    </div>
                  </div>
                  <StatusTimeline status={order.status} />
                </button>

                {open && (
                  <div className="space-y-6 border-t border-line p-4 sm:p-5">
                    {(order.canPay || order.canCancel) && (
                      <div className="flex flex-wrap gap-2">
                        {order.canPay && (
                          <BracketButton variant="solid" disabled={payingOrder === order._id} onClick={() => handlePay(order)}>
                            {payingOrder === order._id ? "Opening payment…" : "Pay now"}
                          </BracketButton>
                        )}
                        {order.canCancel && (
                          <BracketButton disabled={cancellingOrder === order._id} onClick={() => handleCancel(order)} className="border border-ink px-4">
                            {cancellingOrder === order._id ? "Cancelling…" : "Cancel order"}
                          </BracketButton>
                        )}
                      </div>
                    )}
                    {order.status === "delivered" && <OrderReturns order={order} />}

                    <div>
                      <h3 className="label mb-2 text-muted">Items</h3>
                      <ul className="divide-y divide-line border-y border-line">
                        {order.items.map((item) => (
                          <li key={item._id} className="flex justify-between gap-4 py-3 font-mono text-label uppercase">
                            <div>
                              <p>{item.productName}</p>
                              <p className="mt-1 text-muted">
                                Qty {item.quantity}
                                {item.size || item.color ? ` · Size ${item.size} · ${item.color}` : item.sku ? ` · ${item.sku}` : ""}
                              </p>
                            </div>
                            <span className="tabular-nums">{formatCurrency(item.price)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <h3 className="label mb-2 text-muted">Delivery address</h3>
                        <address className="text-sm not-italic leading-relaxed">
                          <span className="font-medium">{order.deliveryAddress.fullName}</span>
                          <br />
                          {order.deliveryAddress.doorNo}, {order.deliveryAddress.street}
                          <br />
                          {order.deliveryAddress.city}, {order.deliveryAddress.state} – {order.deliveryAddress.pincode}
                          <br />
                          <span className="text-muted">{order.deliveryAddress.phone} · {order.deliveryAddress.email}</span>
                        </address>
                      </div>
                      <div>
                        <h3 className="label mb-2 text-muted">Summary</h3>
                        <dl className="font-mono text-label uppercase">
                          {row("Payment", order.paymentMethod === "COD" ? "Cash on delivery" : "Online")}
                          {order.paymentStatus && row("Status", paymentLabel(order))}
                          {row("Order ID", order.qikinkOrderId ?? order.orderId)}
                          {order.courier && row("Courier", order.courier)}
                          {order.awbNo && row("AWB", order.awbNo)}
                          {order.razorpayOrderId && row("Razorpay order", order.razorpayOrderId)}
                          {order.paymentId && row("Payment ID", order.paymentId)}
                          {order.subtotal != null && row("Subtotal", formatCurrency(order.subtotal), "mt-2 border-t border-line pt-2")}
                          {order.discount > 0 && row("Discount", <span className="text-accent">−{formatCurrency(order.discount)}</span>)}
                          {order.codFee > 0 && row("COD fee", formatCurrency(order.codFee))}
                          {row("Total", formatCurrency(order.totalAmount), "text-sm")}
                        </dl>
                        <div className="mt-3 flex flex-wrap gap-x-6">
                          {order.trackingUrl && (
                            <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent">
                              Track parcel
                            </a>
                          )}
                          <Link to={`/orders/${order.orderId}/receipt`} className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent">
                            View receipt
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>,
  );
};


export default Orders;
