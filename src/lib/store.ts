// src/lib/store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Location {
  id: string;
  name: string;
  type: string;
}

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

type LocationStore = {
  selectedLocation: Location | null;
  setSelectedLocation: (location: Location | null) => void;
};

type CartStore = {
  items: CartItem[];
  addItem: (product: { id: string; name: string; price: number; }) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
};

// Store for the currently active location/shop
export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      selectedLocation: null,
      setSelectedLocation: (location) => set({ selectedLocation: location }),
    }),
    { name: "location-storage" }
  )
)

// Store for the POS shopping cart
export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (product) => {
    const { items } = get();
    const existingItem = items.find(item => item.productId === product.id);
    if (existingItem) {
      set({
        items: items.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      });
    } else {
      set({ items: [...items, { ...product, quantity: 1, productId: product.id }] });
    }
  },
  removeItem: (productId) => set((state) => ({ items: state.items.filter(item => item.productId !== productId) })),
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      )
    }));
  },
  clearCart: () => set({ items: [] }),
  getTotal: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
}));
