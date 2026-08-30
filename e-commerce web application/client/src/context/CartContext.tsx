import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { cartApi } from "../api";
import { Cart, CartItem } from "../types";
import { useAuth } from "./AuthContext";

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  loading: boolean;
  addItem: (productId: string, quantity: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearLocalCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const EMPTY: Cart = { items: [], totalQuantity: 0, subtotal: 0 };

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setCart(EMPTY);
      return;
    }
    setLoading(true);
    cartApi
      .get()
      .then(setCart)
      .catch(() => setCart(EMPTY))
      .finally(() => setLoading(false));
  }, [user]);

  const addItem = useCallback(async (productId: string, quantity: number) => {
    const next = await cartApi.add(productId, quantity);
    setCart(next);
  }, []);

  const updateQuantity = useCallback(async (productId: string, quantity: number) => {
    const next = await cartApi.update(productId, quantity);
    setCart(next);
  }, []);

  const removeItem = useCallback(async (productId: string) => {
    const next = await cartApi.remove(productId);
    setCart(next);
  }, []);

  const clearLocalCart = useCallback(() => setCart(EMPTY), []);

  return (
    <CartContext.Provider
      value={{
        items: cart.items,
        totalQuantity: cart.totalQuantity,
        subtotal: cart.subtotal,
        loading,
        addItem,
        updateQuantity,
        removeItem,
        clearLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};