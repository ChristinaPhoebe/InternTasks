import { Link } from "react-router-dom";
import { authorName, formatDate, Post } from "../types";

export const PostCard = ({ post }: { post: Post }) => (
  <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
      <span className="font-medium text-slate-700">{authorName(post.author)}</span>
      {post.category && (
        <Link
          to={`/?category=${encodeURIComponent(post.category)}`}
          className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-600 hover:bg-indigo-100"
        >
          {post.category}
        </Link>
      )}
      <span>{formatDate(post.createdAt)}</span>
    </div>

    <Link to={`/posts/${post._id}`} className="mt-2 block">
      <h2 className="text-xl font-bold text-slate-900 hover:text-indigo-700">{post.title}</h2>
    </Link>

    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{post.content}</p>

    {post.tags.length > 0 && (
      <div className="mt-4 flex flex-wrap gap-1.5">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
          >
            #{tag}
          </span>
        ))}
      </div>
    )}
  </article>
);
