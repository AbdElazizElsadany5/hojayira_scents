import { createContext, useContext, useEffect, useState } from 'react';
import { useLanguage } from './LanguageContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { siteConfig } = useLanguage() || {};
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('hojayira_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('hojayira_cart', JSON.stringify(items));
  }, [items]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const addToCart = (product, qty = 1, openDrawer = true) => {
    setItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i._id === product._id
            ? { ...i, qty: Math.min(product.stock || 99, i.qty + qty) }
            : i
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock || 25,
          qty,
        },
      ];
    });
    showToast(`Added "${product.name}" to your bag`);
    if (openDrawer) setIsDrawerOpen(true);
  };

  const updateQty = (productId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i._id === productId ? { ...i, qty: Math.min(i.stock || 99, newQty) } : i
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i._id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const freeThreshold = Number(siteConfig?.siteInfo?.freeShippingThreshold ?? 2000);
  const standardFee = Number(siteConfig?.siteInfo?.shippingFee ?? 90);
  const shippingCost = subtotal === 0 || subtotal >= freeThreshold ? 0 : standardFee;
  const totalAmount = subtotal + shippingCost;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        shippingCost,
        totalAmount,
        isDrawerOpen,
        setIsDrawerOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toast,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
