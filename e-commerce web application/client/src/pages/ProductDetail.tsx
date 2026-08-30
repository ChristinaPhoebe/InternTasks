import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { productApi } from "../api";
import { formatPrice, Product } from "../types";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Spinner } from "../components/Spinner";
import { Alert } from "../components/Alert";
import { primaryButtonClass, secondaryButtonClass } from "../components/ui";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productApi
      .detail(id)
      .then(setProduct)
      .catch(() => setError("Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    if (!user) {
      navigate("/login", { state: { from: `/products/${product._id}` } });
      return;
    }
    setAdding(true);
    setNotice("");
    try {
      await addItem(product._id, quantity);
      setNotice(`${product.name} added to your cart`);
    } catch (err) {
      setNotice("Could not add to cart");
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Spinner />;
  if (error || !product) return <Alert>{error || "Product not found"}</Alert>;

  const outOfStock = product.stock === 0;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-80 w-full object-cover md:h-full"
          onError={(e) => {
            e.currentTarget.src =
              "data:image/svg+xml;base64," +
              btoa(
                `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='500'><rect width='100%' height='100%' fill='#e2e8f0'/></svg>`
              );
          }}
        />
      </div>

      <div className="flex flex-col gap-4">
        <Link to="/" className="text-sm text-slate-500 hover:text-indigo-600">
          ← Back to products
        </Link>

        <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {product.category}
        </span>

        <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
        <p className="text-3xl font-bold text-indigo-600">
          {formatPrice(product.price)}
        </p>
        <p className="leading-relaxed text-slate-600">{product.description}</p>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-700">
            {outOfStock
              ? "Currently out of stock"
              : product.stock <= 5
              ? `Only ${product.stock} left in stock`
              : `In stock: ${product.stock}`}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!outOfStock && (
              <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100 transition"
                >
                  −
                </button>
                <span className="min-w-10 text-center font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100 transition"
                >
                  +
                </button>
              </div>
            )}

            <button
              onClick={handleAdd}
              disabled={outOfStock || adding}
              className={primaryButtonClass}
            >
              {adding ? "Adding..." : outOfStock ? "Out of stock" : "Add to cart"}
            </button>
          </div>

          {notice && (
            <p
              className={`mt-3 text-sm ${notice.includes("Could") ? "text-red-600" : "text-green-600"}`}
            >
              {notice}
            </p>
          )}
        </div>

        {user?.role === "admin" && (
          <div className="flex gap-2">
            <Link to="/admin/products" className={secondaryButtonClass}>
              Manage products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}