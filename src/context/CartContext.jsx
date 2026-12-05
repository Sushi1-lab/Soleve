import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";

import useProducts from "../hooks/useProducts";

const CartContext = createContext(null);

const STORAGE_KEY = "soleve-cart";

export function CartProvider({ children }) {
  const { products, loading, error } = useProducts();

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      return Array.isArray(savedCart)
        ? savedCart.filter(
            (item) =>
              item.productId &&
              ["S", "M", "L"].includes(item.size) &&
              Number.isInteger(item.quantity) &&
              item.quantity > 0
          )
        : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(cart)
    );
  }, [cart]);

  // Synchronize cart with Firebase inventory
  useEffect(() => {
    if (loading || error) return;

    setCart((previousCart) =>
      previousCart
        .map((item) => {
          const product = products.find(
            (p) => p.id === item.productId
          );

          if (!product) return null;

          const availableStock =
            product.stock?.[item.size] || 0;

          return {
            ...item,
            name: product.name,
            image: product.image,
            price: product.price,
            stock: product.stock,
            availableStock,
            quantity: Math.min(
              item.quantity,
              availableStock
            ),
          };
        })
        .filter(
          (item) => item && item.quantity > 0
        )
    );
  }, [products, loading, error]);

  // Open and close cart
  const openCart = () => setIsCartOpen(true);

  const closeCart = () => setIsCartOpen(false);

  const toggleCart = () =>
    setIsCartOpen((previous) => !previous);

  // Add product to cart
  const addToCart = (product, quantity = 1) => {
    if (loading || error) return;

    const size = product.size;

    if (!["S", "M", "L"].includes(size)) return;

    const productId = product.productId || product.id;

    const currentProduct = products.find(
      (p) => p.id === productId
    );

    if (!currentProduct) return;

    const availableStock =
      currentProduct.stock?.[size] || 0;

    if (availableStock <= 0) return;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return;
    }

    const cartId = `${productId}-${size}`;

    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => item.id === cartId
      );

      if (existingItem) {
        return previousCart.map((item) =>
          item.id === cartId
            ? {
                ...item,
                availableStock,
                quantity: Math.min(
                  item.quantity + quantity,
                  availableStock
                ),
              }
            : item
        );
      }

      return [
        ...previousCart,
        {
          ...currentProduct,
          id: cartId,
          productId,
          size,
          availableStock,
          quantity: Math.min(
            quantity,
            availableStock
          ),
        },
      ];
    });

    openCart();
  };

  // Increase item quantity
  const increaseQuantity = (id) => {
    if (loading || error) return;

    setCart((previousCart) =>
      previousCart.map((item) => {
        if (item.id !== id) return item;

        const product = products.find(
          (p) => p.id === item.productId
        );

        const availableStock =
          product?.stock?.[item.size] || 0;

        return {
          ...item,
          availableStock,
          quantity: Math.min(
            item.quantity + 1,
            availableStock
          ),
        };
      }).filter((item) => item.quantity > 0)
    );
  };

  // Decrease item quantity
  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Set a specific quantity
  const updateQuantity = (id, quantity) => {
    if (loading || error) return;

    const newQuantity = Number(quantity);

    if (!Number.isInteger(newQuantity)) return;

    setCart((previousCart) =>
      previousCart
        .map((item) => {
          if (item.id !== id) return item;

          const product = products.find(
            (p) => p.id === item.productId
          );

          const availableStock =
            product?.stock?.[item.size] || 0;

          return {
            ...item,
            availableStock,
            quantity: Math.max(
              0,
              Math.min(
                newQuantity,
                availableStock
              )
            ),
          };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove an item
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => item.id !== id
      )
    );
  };

  // Clear all cart items
  const clearCart = () => setCart([]);

  // Calculate total quantity
  const cartCount = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + item.quantity,
        0
      ),
    [cart]
  );

  // Calculate total price
  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + item.price * item.quantity,
        0
      ),
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems: cart,

        isCartOpen,
        setIsCartOpen,
        openCart,
        closeCart,
        toggleCart,

        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        updateQuantity,
        clearCart,

        cartCount,
        cartTotal,

        totalItems: cartCount,
        totalPrice: cartTotal,
        subtotal: cartTotal,

        inventoryLoading: loading,
        inventoryError: error,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within CartProvider"
    );
  }

  return context;
}

export default CartContext;