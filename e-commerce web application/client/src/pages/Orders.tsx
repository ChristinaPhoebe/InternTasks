import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { orderApi } from "../api";
import { Order, formatPrice } from "../types";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import { Spinner } from "../components/Spinner";
import { Alert } from "../components/Alert";
import { secondaryButtonClass } from "../components/ui";

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    orderApi
      .mine()
      .then((res) => setOrders(res.orders))
      .catch(() => setError("Failed to load your orders"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
      <p className="mt-1 text-sm text-slate-500">Track the status of everything you&apos;ve ordered.</p>

      {error && (
        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 py-16 text-center">
          <p className="text-slate-500">You haven&apos;t placed any orders yet.</p>
          <Link to="/" className={`${secondaryButtonClass} mt-4`}>
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((order) => (
            <li key={order._id}>
              <Link
                to={`/orders/${order._id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 transition hover:shadow-md"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                    {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-slate-900">
                    {formatPrice(order.totalAmount)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}