import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { orderApi, getApiError } from "../api";
import { Alert } from "../components/Alert";
import { FormField, inputClass, primaryButtonClass, secondaryButtonClass } from "../components/ui";
import { formatPrice } from "../types";

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clearLocalCart } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const order = await orderApi.create({
        fullName,
        address,
        city,
        postalCode,
        country,
        paymentMethod,
      });
      clearLocalCart();
      navigate(`/orders/${order._id}`, {
        state: { placed: true, paymentMethod },
      });
    } catch (err) {
      setError(getApiError(err));
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 py-16 text-center">
        <p className="text-slate-500">
          Your cart is empty — add some products before checking out.
        </p>
        <Link to="/" className={`${secondaryButtonClass} mt-4`}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
          <p className="mt-1 text-sm text-slate-500">
            No real payment is processed — this is a simulated checkout.
          </p>
        </div>

        {error && <Alert>{error}</Alert>}

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Shipping Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <FormField
              label="Postal code"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              required
            />
            <div className="sm:col-span-2">
              <FormField
                label="Street address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Market Street"
                required
              />
            </div>
            <FormField
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
            <FormField
              label="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
            />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Payment</h2>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 has-[:checked]:border-indigo-500 has-[:checked]:ring-1 has-[:checked]:ring-indigo-500">
              <input
                type="radio"
                name="payment"
                value="card"
                checked={paymentMethod === "card"}
                onChange={() => setPaymentMethod("card")}
                className="accent-indigo-600"
              />
              <span className="text-sm font-medium text-slate-700">Card (simulated)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 has-[:checked]:border-indigo-500 has-[:checked]:ring-1 has-[:checked]:ring-indigo-500">
              <input
                type="radio"
                name="payment"
                value="cash_on_delivery"
                checked={paymentMethod === "cash_on_delivery"}
                onChange={() => setPaymentMethod("cash_on_delivery")}
                className="accent-indigo-600"
              />
              <span className="text-sm font-medium text-slate-700">Cash on delivery</span>
            </label>
          </div>
          {paymentMethod === "card" && (
            <input
              className={`${inputClass} mt-4`}
              placeholder="4242 4242 4242 4242  (simulated, any numbers work)"
              inputMode="numeric"
            />
          )}
        </section>
      </div>

      <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
        <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.product._id} className="flex items-center gap-3 text-sm">
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                className="h-10 w-10 rounded object-cover bg-slate-100"
              />
              <span className="flex-1 truncate text-slate-700">
                {item.product.name}
                <span className="block text-xs text-slate-400">
                  × {item.quantity}
                </span>
              </span>
              <span className="font-medium text-slate-900">
                {formatPrice(item.product.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Subtotal</dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Shipping</dt>
            <dd className="font-medium text-green-600">Free</dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-bold">{formatPrice(subtotal)}</dd>
          </div>
        </dl>
        <button type="submit" disabled={submitting} className={`${primaryButtonClass} mt-5 w-full`}>
          {submitting ? "Placing order..." : "Place order"}
        </button>
      </aside>
    </form>
  );
}