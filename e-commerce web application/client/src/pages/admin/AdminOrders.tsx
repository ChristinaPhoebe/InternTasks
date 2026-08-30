import { ChangeEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { orderApi, getApiError } from "../../api";
import { Order, OrderStatus, ORDER_STATUS_LABELS, formatPrice } from "../../types";
import { AdminNav } from "../../components/AdminNav";
import { OrderStatusBadge } from "../../components/OrderStatusBadge";
import { Pagination } from "../../components/Pagination";
import { Spinner } from "../../components/Spinner";
import { Alert } from "../../components/Alert";
import { selectClass } from "../../components/ui";

const LIMIT = 10;

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const load = async (p: number, status: OrderStatus | "") => {
    setLoading(true);
    setError("");
    try {
      const data = await orderApi.all({ page: p, status, limit: LIMIT });
      setOrders(data.orders);
      setPages(data.pages);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page, statusFilter);
  }, [page, statusFilter]);

  const handleStatusChange = async (e: ChangeEvent<HTMLSelectElement>) => {
    const orderId = e.target.dataset.orderId;
    const status = e.target.value as OrderStatus;
    if (!orderId) return;
    setUpdatingId(orderId);
    try {
      await orderApi.updateStatus(orderId, status);
      await load(page, statusFilter);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setUpdatingId("");
    }
  };

  const handleFilter = (e: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value as OrderStatus | "");
    setPage(1);
  };

  return (
    <div>
      <AdminNav />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Orders</h1>
          <p className="mt-1 text-sm text-slate-500">
            View and update order statuses across all customers.
          </p>
        </div>
        <select value={statusFilter} onChange={handleFilter} className={`${selectClass} sm:w-52`}>
          <option value="">All statuses</option>
          {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const customer =
                  typeof order.user === "string" ? order.user : order.user?.name ?? "-";
                return (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/orders/${order._id}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        #{order._id.slice(-8).toUpperCase()}
                      </Link>
                      <p className="text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{customer}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        data-order-id={order._id}
                        value={order.status}
                        onChange={handleStatusChange}
                        disabled={updatingId === order._id}
                        className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}