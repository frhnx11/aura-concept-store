import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { getProduct } from '../data/products.js';
import { load, save } from '../lib/storage.js';

const ShopContext = createContext(null);

const lineId = (productId, colour, size) => `${productId}__${colour}__${size}`;

function bagReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { productId, colour, size, qty = 1 } = action;
      const id = lineId(productId, colour, size);
      const existing = state.find((l) => l.id === id);
      if (existing) return state.map((l) => (l.id === id ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
      return [...state, { id, productId, colour, size, qty }];
    }
    case 'qty':
      return state
        .map((l) => (l.id === action.id ? { ...l, qty: Math.max(0, Math.min(10, action.qty)) } : l))
        .filter((l) => l.qty > 0);
    case 'remove':
      return state.filter((l) => l.id !== action.id);
    case 'clear':
      return [];
    default:
      return state;
  }
}

export function ShopProvider({ children }) {
  const [bag, dispatch] = useReducer(bagReducer, undefined, () => load('aura.bag', []));
  const [wishlist, setWishlist] = useState(() => load('aura.wishlist', []));
  const [code, setCode] = useState(() => load('aura.code', ''));
  const [toast, setToast] = useState(null);

  useEffect(() => save('aura.bag', bag), [bag]);
  useEffect(() => save('aura.wishlist', wishlist), [wishlist]);
  useEffect(() => save('aura.code', code), [code]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Bag lines enriched with product data (price always read from catalogue)
  const lines = useMemo(
    () =>
      bag
        .map((l) => {
          const p = getProduct(l.productId);
          return p ? { ...l, product: p, price: p.price } : null;
        })
        .filter(Boolean),
    [bag],
  );

  const addToBag = useCallback((productId, colour, size, qty = 1) => {
    dispatch({ type: 'add', productId, colour, size, qty });
    const p = getProduct(productId);
    setToast({ message: `${p.name} added to bag`, action: 'bag' });
  }, []);

  const toggleWish = useCallback((productId) => {
    setWishlist((w) => {
      const has = w.includes(productId);
      setToast({ message: has ? 'Removed from wishlist' : 'Saved to wishlist', action: has ? null : 'wishlist' });
      return has ? w.filter((x) => x !== productId) : [...w, productId];
    });
  }, []);

  const value = useMemo(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      addToBag,
      setQty: (id, qty) => dispatch({ type: 'qty', id, qty }),
      removeLine: (id) => dispatch({ type: 'remove', id }),
      clearBag: () => dispatch({ type: 'clear' }),
      wishlist,
      isWished: (id) => wishlist.includes(id),
      toggleWish,
      code,
      setCode,
      toast,
      setToast,
    }),
    [lines, addToBag, wishlist, toggleWish, code, toast],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
