import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { commentApi, getApiError, postApi } from "../api";
import { Spinner } from "../components/Spinner";
import { Alert } from "../components/Alert";
import { CommentForm } from "../components/CommentForm";
import { CommentList } from "../components/CommentList";
import { secondaryButtonClass } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { authorId, authorName, Comment, formatDate, Post } from "../types";

export default function PostDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [order, setOrder] = useState<"desc" | "asc">("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComments = useCallback(
    (postId: string, o: "desc" | "asc") => {
      commentApi.list(postId, o).then(setComments).catch(() => setComments([]));
    },
    []
  );

  useEffect(() => {
    setLoading(true);
    setError("");
    postApi
      .detail(id)
      .then((p) => {
        setPost(p);
        loadComments(id, order);
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleOrderChange = (o: "desc" | "asc") => {
    setOrder(o);
    loadComments(id, o);
  };

  const isAuthor = !!post && !!user && user._id === authorId(post.author);

  const handleDelete = async () => {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    try {
      await postApi.remove(id);
      navigate("/");
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) return <Spinner label="Loading post..." />;
  if (error && !post)
    return (
      <div className="mx-auto max-w-md space-y-4 text-center">
        <Alert>{error}</Alert>
        <Link to="/" className="text-sm text-indigo-600 hover:text-indigo-700">
          Back to posts
        </Link>
      </div>
    );
  if (!post) return null;

  return (
    <article className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link to="/" className="text-indigo-600 hover:text-indigo-700">
            ← All posts
          </Link>
          {post.category && (
            <Link
              to={`/?category=${encodeURIComponent(post.category)}`}
              className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-600 hover:bg-indigo-100"
            >
              {post.category}
            </Link>
          )}
        </div>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">{post.title}</h1>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
          <div>
            By <span className="font-semibold text-slate-700">{authorName(post.author)}</span>
            <span className="mx-2">·</span>
            {formatDate(post.createdAt)}
          </div>
          {isAuthor && (
            <div className="flex gap-2">
              <Link to={`/posts/${post._id}/edit`} className={secondaryButtonClass}>
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {post.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="prose-simple text-slate-800">{post.content}</p>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Comments <span className="text-sm font-normal text-slate-500">({comments.length})</span>
          </h2>
          <div className="flex items-center gap-1 text-sm">
            <span className="text-slate-500">Order:</span>
            <button
              onClick={() => handleOrderChange("desc")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                order === "desc" ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              Newest
            </button>
            <button
              onClick={() => handleOrderChange("asc")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                order === "asc" ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              Oldest
            </button>
          </div>
        </div>

        <CommentForm
          postId={id}
          onAdded={(comment) => setComments((prev) => (order === "desc" ? [comment, ...prev] : [...prev, comment]))}
        />

        {!user && (
          <p className="text-sm text-slate-500">
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
              Log in
            </Link>{" "}
            to join the discussion.
          </p>
        )}

        <CommentList
          comments={comments}
          onUpdated={(updated) =>
            setComments((prev) => prev.map((c) => (c._id === updated._id ? updated : c)))
          }
          onDeleted={(commentId) => setComments((prev) => prev.filter((c) => c._id !== commentId))}
        />
      </section>
    </article>
  );
}
