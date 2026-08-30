import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { orderApi } from "../api";
import { Order, formatPrice } from "../types";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import { StatusTimeline } from "../components/StatusTimeline";
import { Spinner } from "../components/Spinner";
import { Alert } from "../components/Alert";
import { secondaryButtonClass } from "../components/ui";

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const placed = (location.state as { placed?: boolean } | null)?.placed;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    orderApi
      .detail(id)
      .then(setOrder)
      .catch(() => setError("Order not found or you are not authorized to view it"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (error || !order) return <Alert>{error || "Order not found"}</Alert>;

  return (
    <div className="space-y-6">
      {placed && (
        <Alert type="success">
          Order placed successfully 🎉 Your payment was confirmed (simulated). We&apos;ve
          reserved your items — track them below.
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Order status
        </h2>
        <StatusTimeline status={order.status} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Items
          </h2>
          <ul className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.product} className="flex items-center gap-4 py-3">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg object-cover bg-slate-100"
                  onError={(e) => {
                    e.currentTarget.src =
                      "data:image/svg+xml;base64," +
                      btoa(
                        `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='100%' height='100%' fill='#e2e8f0'/></svg>`
                      );
                  }}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Shipping address
            </h2>
            <p className="text-sm text-slate-700">{order.shippingAddress.fullName}</p>
            <p className="mt-1 text-sm text-slate-500">
              {order.shippingAddress.address}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Payment
            </h2>
            <p className="text-sm text-slate-700 capitalize">
              {order.paymentMethod.replace("_", " ")}
            </p>
            <dl className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Total</dt>
                <dd className="font-bold text-slate-900">
                  {formatPrice(order.totalAmount)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <Link to="/orders" className={secondaryButtonClass}>
        ← Back to my orders
      </Link>
    </div>
  );
}