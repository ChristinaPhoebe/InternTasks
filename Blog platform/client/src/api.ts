import axios from "axios";
import { Comment, Post, PostInput, PostPage, User } from "./types";

const TOKEN_KEY = "blog_token";

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5001/api",
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    return data?.message || error.message;
  }
  return "Something went wrong. Please try again.";
};

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; user: User }>("/auth/login", { email, password }).then((r) => r.data),
  register: (name: string, email: string, password: string) =>
    api
      .post<{ token: string; user: User }>("/auth/register", { name, email, password })
      .then((r) => r.data),
  me: () => api.get<User>("/auth/me").then((r) => r.data),
};

export const postApi = {
  list: (params: { page?: number; search?: string; category?: string; limit?: number } = {}) =>
    api.get<PostPage>("/posts", { params }).then((r) => r.data),
  categories: () => api.get<{ categories: string[] }>("/posts/categories").then((r) => r.data.categories),
  detail: (id: string) => api.get<Post>(`/posts/${id}`).then((r) => r.data),
  create: (input: PostInput) => api.post<Post>("/posts", input).then((r) => r.data),
  update: (id: string, input: Partial<PostInput>) =>
    api.put<Post>(`/posts/${id}`, input).then((r) => r.data),
  remove: (id: string) => api.delete(`/posts/${id}`).then((r) => r.data),
};

export const commentApi = {
  list: (postId: string, order?: "asc" | "desc") =>
    api
      .get<{ comments: Comment[] }>(`/posts/${postId}/comments`, { params: { order } })
      .then((r) => r.data.comments),
  add: (postId: string, content: string) =>
    api.post<Comment>(`/posts/${postId}/comments`, { content }).then((r) => r.data),
  update: (postId: string, commentId: string, content: string) =>
    api.put<Comment>(`/posts/${postId}/comments/${commentId}`, { content }).then((r) => r.data),
  remove: (postId: string, commentId: string) =>
    api.delete(`/posts/${postId}/comments/${commentId}`).then((r) => r.data),
};
