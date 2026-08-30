import { useCallback, useEffect, useState, FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getApiError, postApi } from "../api";
import { PostCard } from "../components/PostCard";
import { Pagination } from "../components/Pagination";
import { Spinner } from "../components/Spinner";
import { Alert } from "../components/Alert";
import { inputClass, selectClass } from "../components/ui";
import { PostPage } from "../types";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(Number(searchParams.get("page")) || 1, 1);
  const category = searchParams.get("category") ?? "";

  const [search, setSearch] = useState("");
  const [data, setData] = useState<PostPage | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState("");

  const updateParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams);
      if (value) next.set(key, value);
      else next.delete(key);
      setSearchParams(next, { replace: false });
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    postApi
      .list({ page, category })
      .then(setData)
      .catch((err) => setError(getApiError(err)));
  }, [page, category]);

  useEffect(() => {
    postApi.categories().then(setCategories).catch(() => {});
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!search.trim()) {
      updateParam("category", "");
      return;
    }
    updateParam("category", search.trim());
    setSearch("");
  };

  const changePage = (p: number) => {
    updateParam("page", String(p));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Latest posts</h1>
          <p className="mt-1 text-sm text-slate-500">Read, write and discuss ideas</p>
        </div>
        {user ? (
          <Link
            to="/posts/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
          >
            Write a post
          </Link>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
          >
            Sign in to write
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by category keyword..."
            className={inputClass}
          />
          <button
            type="submit"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Apply
          </button>
        </form>
        <select
          value={category}
          onChange={(e) => updateParam("category", e.target.value)}
          className={`${selectClass} sm:w-56`}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert>{error}</Alert>}

      {!data ? (
        <Spinner label="Loading posts..." />
      ) : data.posts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
          No posts found. Try a different filter or be the first to publish.
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {data.posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={changePage} />
        </>
      )}
    </div>
  );
}
