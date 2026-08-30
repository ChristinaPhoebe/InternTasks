import { useState } from "react";
import { commentApi, getApiError } from "../api";
import { Alert } from "./Alert";
import { EmptyState } from "./Spinner";
import { authorId, authorName, Comment, formatDate } from "../types";
import { useAuth } from "../context/AuthContext";

const CommentItem = ({
  comment,
  onUpdated,
  onDeleted,
}: {
  comment: Comment;
  onUpdated: (comment: Comment) => void;
  onDeleted: (commentId: string) => void;
}) => {
  const { user } = useAuth();
  const isOwner = !!user && user._id === authorId(comment.author);

  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(comment.content);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!content.trim()) return;
    setBusy(true);
    setError("");
    try {
      const updated = await commentApi.update(comment.post, comment._id, content);
      setEditing(false);
      onUpdated(updated);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this comment?")) return;
    setBusy(true);
    setError("");
    try {
      await commentApi.remove(comment.post, comment._id);
      onDeleted(comment._id);
    } catch (err) {
      setError(getApiError(err));
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm">
          <span className="font-semibold text-slate-800">{authorName(comment.author)}</span>
          <span className="ml-2 text-xs text-slate-400">{formatDate(comment.createdAt)}</span>
        </div>
        {isOwner && !editing && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(true)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Edit
            </button>
            <button
              onClick={remove}
              disabled={busy}
              className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {error && <div className="mt-2"><Alert>{error}</Alert></div>}

      {editing ? (
        <div className="mt-3 space-y-2">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setEditing(false);
                setContent(comment.content);
                setError("");
              }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={busy || !content.trim()}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-700">{comment.content}</p>
      )}
    </div>
  );
};

export const CommentList = ({
  comments,
  onUpdated,
  onDeleted,
}: {
  comments: Comment[];
  onUpdated: (comment: Comment) => void;
  onDeleted: (commentId: string) => void;
}) => {
  if (comments.length === 0) {
    return <EmptyState message="No comments yet. Be the first to share your thoughts." />;
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <CommentItem
          key={comment._id}
          comment={comment}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
        />
      ))}
    </div>
  );
};
