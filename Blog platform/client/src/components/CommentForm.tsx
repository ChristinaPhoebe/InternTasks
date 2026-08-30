import { FormEvent, useState } from "react";
import { commentApi, getApiError } from "../api";
import { Alert } from "./Alert";
import { primaryButtonClass } from "./ui";
import { useAuth } from "../context/AuthContext";
import { Comment } from "../types";

export const CommentForm = ({
  postId,
  onAdded,
}: {
  postId: string;
  onAdded: (comment: Comment) => void;
}) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setError("");
    setSubmitting(true);
    try {
      const comment = await commentApi.add(postId, content);
      setContent("");
      onAdded(comment);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      {error && <Alert>{error}</Alert>}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your thoughts..."
        rows={3}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        required
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className={primaryButtonClass}
        >
          {submitting ? "Posting..." : "Add comment"}
        </button>
      </div>
    </form>
  );
};
