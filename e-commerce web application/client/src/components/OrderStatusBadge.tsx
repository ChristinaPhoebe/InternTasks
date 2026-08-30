import { ORDER_STATUS_LABELS, OrderStatus } from "../types";

const badgeStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  processing: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-violet-100 text-violet-800 border-violet-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
};

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => (
  <span
    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyles[status]}`}
  >
    {ORDER_STATUS_LABELS[status]}
  </span>
);