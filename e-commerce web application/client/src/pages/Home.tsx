import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { productApi } from "../api";
import { ProductPage } from "../types";
import { ProductCard } from "../components/ProductCard";
import { Pagination } from "../components/Pagination";
import { Spinner } from "../components/Spinner";
import { selectClass } from "../components/ui";

const LIMIT = 8;

export default function Home() {
  const [data, setData] = useState<ProductPage | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    productApi
      .categories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    productApi
      .list({ page, search: appliedSearch, category, limit: LIMIT })
      .then(setData)
      .catch(() => setError("Failed to load products"))
      .finally(() => setLoading(false));
  }, [page, appliedSearch, category]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const handleCategory = (e: ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value);
    setPage(1);
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">All Products</h1>
        <p className="mt-1 text-sm text-slate-500">
          {data ? `${data.total} product${data.total === 1 ? "" : "s"} across ${categories.length} categories` : "Browse our catalog"}
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
          >
            Search
          </button>
        </form>

        <select value={category} onChange={handleCategory} className={`${selectClass} sm:w-56`}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <Spinner />
      ) : data && data.products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 py-16 text-center text-slate-500">
          No products found. Try a different search or category.
        </div>
      )}
    </div>
  );
}