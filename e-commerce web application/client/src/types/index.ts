export interface User {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user";
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  createdAt?: string;
}

export interface ProductPage {
  products: Product[];
  page: number;
  pages: number;
  total: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered";

export const ORDER_FLOW: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
};

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
}

export interface OrderListPage {
  orders: Order[];
  page: number;
  pages: number;
  total: number;
}

export interface ProductInput {
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export const formatPrice = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);