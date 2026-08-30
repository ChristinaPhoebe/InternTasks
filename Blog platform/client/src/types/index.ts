export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Post {
  _id: string;
  title: string;
  content: string;
  author: User | string;
  tags: string[];
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostPage {
  posts: Post[];
  page: number;
  pages: number;
  total: number;
}

export interface Comment {
  _id: string;
  post: string;
  author: User | string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostInput {
  title: string;
  content: string;
  tags: string[];
  category: string;
}

export const authorName = (value: User | string | undefined): string =>
  typeof value === "object" ? value?.name ?? "Unknown" : "Unknown";

export const authorId = (value: User | string | undefined): string =>
  typeof value === "object" ? value?._id ?? "" : typeof value === "string" ? value : "";

export const formatDate = (value?: string): string =>
  value ? new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";
