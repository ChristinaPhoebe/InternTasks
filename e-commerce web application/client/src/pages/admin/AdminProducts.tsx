import { FormEvent, useEffect, useState } from "react";
import { productApi, getApiError } from "../../api";
import { Product, ProductInput, formatPrice } from "../../types";
import { AdminNav } from "../../components/AdminNav";
import { Spinner } from "../../components/Spinner";
import { Alert } from "../../components/Alert";
import { FormField, inputClass, primaryButtonClass, secondaryButtonClass } from "../../components/ui";

const emptyForm: ProductInput = {
  name: "",
  description: "",
  category: "",
  price: 0,
  stock: 0,
  imageUrl: "",
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await productApi.list({ limit: 100 });
      setProducts(data.products);
    } catch {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const setField = (key: keyof ProductInput, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
    });
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const input: ProductInput = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };
    if (!input.name || !input.category || !input.imageUrl) {
      setFormError("Name, category and image URL are required");
      return;
    }
    if (!Number.isFinite(input.price) || input.price < 0) {
      setFormError("Price must be a non-negative number");
      return;
    }
    if (!Number.isFinite(input.stock) || input.stock < 0) {
      setFormError("Stock must be a non-negative number");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await productApi.update(editing._id, input);
      } else {
        await productApi.create(input);
      }
      setShowForm(false);
      await loadProducts();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await productApi.remove(product._id);
      await loadProducts();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Admin-only: create, update and delete products.
          </p>
        </div>
        <button onClick={openCreate} className={primaryButtonClass}>
          + New product
        </button>
      </div>

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editing ? `Edit: ${editing.name}` : "Create product"}
          </h2>
          {formError && (
            <div className="mb-4">
              <Alert>{formError}</Alert>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormField
                label="Name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Wireless Mouse"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">Description</span>
                <textarea
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  rows={3}
                  className={inputClass}
                  placeholder="Short product description"
                />
              </label>
            </div>
            <FormField
              label="Category"
              value={form.category}
              onChange={(e) => setField("category", e.target.value)}
              placeholder="Electronics"
              required
            />
            <FormField
              label="Image URL"
              value={form.imageUrl}
              onChange={(e) => setField("imageUrl", e.target.value)}
              placeholder="https://..."
              required
            />
            <FormField
              label="Price ($)"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setField("price", e.target.value)}
              required
            />
            <FormField
              label="Stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(e) => setField("stock", e.target.value)}
              required
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={saving} className={primaryButtonClass}>
              {saving ? "Saving..." : editing ? "Save changes" : "Create product"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-10 w-10 rounded object-cover bg-slate-100"
                        onError={(e) => {
                          e.currentTarget.src =
                            "data:image/svg+xml;base64," +
                            btoa(
                              `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='100%' height='100%' fill='#e2e8f0'/></svg>`
                            );
                        }}
                      />
                      <span className="font-medium text-slate-900">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{product.category}</td>
                  <td className="px-4 py-3 text-slate-900">{formatPrice(product.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-medium ${
                        product.stock === 0 ? "text-red-600" : "text-slate-700"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(product)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}