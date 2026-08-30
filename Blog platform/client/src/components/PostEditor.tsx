import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { primaryButtonClass, FormField, FormTextarea } from "./ui";
import { PostInput } from "../types";

export const PostEditor = ({
  initial,
  loading = false,
  onSubmit,
  submitLabel = "Publish",
}: {
  initial?: Partial<PostInput>;
  loading?: boolean;
  onSubmit: (input: PostInput) => void;
  submitLabel?: string;
}) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));

  const parseTags = (value: string): string[] =>
    value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  const handleSubmit = () => {
    onSubmit({ title, content, category, tags: parseTags(tagsText) });
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <FormField
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="A compelling title"
        required
      />
      <FormTextarea
        label="Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your post here..."
        rows={12}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="e.g. Programming"
        />
        <FormField
          label="Tags (comma separated)"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          placeholder="react, mongodb"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !title || !content}
          className={primaryButtonClass}
        >
          {loading ? "Saving..." : submitLabel}
        </button>
      </div>
    </div>
  );
};
