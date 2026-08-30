import axios from "axios";
import { Cart, Order, OrderListPage, OrderStatus, Product, ProductInput, ProductPage, User } from "./types";

const TOKEN_KEY = "ecommerce_token";

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5000/api",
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

export const productApi = {
  list: (params: { page?: number; search?: string; category?: string; limit?: number } = {}) =>
    api.get<ProductPage>("/products", { params }).then((r) => r.data),
  categories: () => api.get<{ categories: string[] }>("/products/categories").then((r) => r.data.categories),
  detail: (id: string) => api.get<Product>(`/products/${id}`).then((r) => r.data),
  create: (input: ProductInput) => api.post<Product>("/products", input).then((r) => r.data),
  update: (id: string, input: Partial<ProductInput>) =>
    api.put<Product>(`/products/${id}`, input).then((r) => r.data),
  remove: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),
};

export const cartApi = {
  get: () => api.get<Cart>("/cart").then((r) => r.data),
  add: (productId: string, quantity: number) =>
    api.post<Cart>("/cart", { productId, quantity }).then((r) => r.data),
  update: (productId: string, quantity: number) =>
    api.put<Cart>(`/cart/${productId}`, { quantity }).then((r) => r.data),
  remove: (productId: string) => api.delete<Cart>(`/cart/${productId}`).then((r) => r.data),
};

export interface CreateOrderInput {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  paymentMethod: string;
}

export const orderApi = {
  create: (input: CreateOrderInput) => api.post<Order>("/orders", input).then((r) => r.data),
  mine: (params: { page?: number } = {}) =>
    api.get<{ orders: Order[] }>("/orders", { params }).then((r) => r.data),
  all: (params: { page?: number; limit?: number; status?: OrderStatus | "" } = {}) =>
    api
      .get<OrderListPage>("/orders/all", { params })
      .then((r) => r.data),
  detail: (id: string) => api.get<Order>(`/orders/${id}`).then((r) => r.data),
  updateStatus: (id: string, status: OrderStatus) =>
    api.put<Order>(`/orders/${id}/status`, { status }).then((r) => r.data),
};