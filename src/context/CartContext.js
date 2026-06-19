import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  //hitung total harga dan item
  const totalHarga = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalItem = cart.reduce((sum, item) => sum + item.qty, 0);

  //tambah produk ke keranjang
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        if (existing.qty >= product.sisaStok) return prev; //cek batas stok
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  //tambah qty
  const incrementInCart = (productId) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === productId);
      if (!existing || existing.qty >= existing.sisaStok) return prev;
      return prev.map(i => i.id === productId ? { ...i, qty: i.qty + 1 } : i);
    });
  };

  //kurangi qty
  const decrementFromCart = (productId) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === productId);
      if (!existing) return prev;
      if (existing.qty === 1) return prev.filter(i => i.id !== productId);
      return prev.map(i => i.id === productId ? { ...i, qty: i.qty - 1 } : i);
    });
  };

  //hapus dari keranjang
  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(i => i.id !== productId));
  };

  //reset cart
  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{
      cart,
      totalHarga,
      totalItem,
      addToCart,
      incrementInCart,
      decrementFromCart,
      removeFromCart,
      clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};

//hook shortcut
export const useCart = () => useContext(CartContext);
