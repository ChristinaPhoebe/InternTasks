import { formatPrice } from "../types";
import type { CartItem as CartItemType } from "../types";

export const CartItem = ({
  item,
  onQuantityChange,
  onRemove,
  updating,
}: {
  item: CartItemType;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  updating: boolean;
}) => {
  const { product, quantity } = item;

  return (
    <li className="flex gap-4 border-b border-slate-200 py-4 last:border-0">
      <img
        src={product.imageUrl}
        alt={product.name}
        className="h-20 w-20 shrink-0 rounded-lg object-cover bg-slate-100"
        onError={(e) => {
          e.currentTarget.src =
            "data:image/svg+xml;base64," +
            btoa(
              `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><rect width='100%' height='100%' fill='#e2e8f0'/></svg>`
            );
        }}
      />
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-900">{product.name}</p>
            <p className="text-xs text-slate-500">{product.category}</p>
          </div>
          <p className="text-sm font-bold text-slate-900">
            {formatPrice(product.price * quantity)}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-300">
            <button
              type="button"
              disabled={updating || quantity <= 1}
              onClick={() => onQuantityChange(product._id, quantity - 1)}
              className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="min-w-8 text-center text-sm font-medium">{quantity}</span>
            <button
              type="button"
              disabled={updating || quantity >= product.stock}
              onClick={() => onQuantityChange(product._id, quantity + 1)}
              className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={() => onRemove(product._id)}
            className="text-sm font-medium text-red-600 hover:text-red-700"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
};