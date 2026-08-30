import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { CartItem } from "../components/CartItem";
import { Spinner } from "../components/Spinner";
import { Alert } from "../components/Alert";
import { formatPrice } from "../types";
import { primaryButtonClass, secondaryButtonClass } from "../components/ui";

export default function Cart() {
  const { items, subtotal, loading, updateQuantity, removeItem } = useCart();
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");

  const handleUpdate = async (productId: string, quantity: number) => {
    setUpdating(productId);
    setError("");
    try {
      await updateQuantity(productId, quantity);
    } catch (err) {
      setError("Could not update quantity");
    } finally {
      setUpdating("");
    }
  };

  const handleRemove = async (productId: string) => {
    setError("");
    try {
      await removeItem(productId);
    } catch {
      setError("Could not remove item");
    }
  };

  if (loading) return <Spinner label="Loading cart..." />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        <Link to="/" className={secondaryButtonClass}>
          Continue shopping
        </Link>
      </div>

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 py-16 text-center">
          <p className="text-slate-500">Your cart is empty.</p>
          <Link
            to="/"
            className={`${primaryButtonClass} mt-4 inline-flex`}
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="rounded-xl border border-slate-200 bg-white px-5">
            {items.map((item) => (
              <CartItem
                key={item.product._id}
                item={item}
                updating={updating === item.product._id}
                onQuantityChange={handleUpdate}
                onRemove={handleRemove}
              />
            ))}
          </ul>

          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-medium text-slate-900">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Shipping</dt>
                <dd className="font-medium text-green-600">Free</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-bold text-slate-900">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <Link to="/checkout" className={`${primaryButtonClass} mt-5 w-full`}>
              Proceed to checkout
            </Link>
            <p className="mt-3 text-xs text-slate-400">
              Checkout is simulated — no real payment is taken.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}