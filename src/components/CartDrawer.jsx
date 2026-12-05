import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";

import { formatPrice } from "../data/products";

export default function CartDrawer() {
  const navigate = useNavigate();

  const {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    closeCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    inventoryLoading,
    inventoryError,
  } = useCart();

  function handleCheckout() {
    if (
      cart.length === 0 ||
      inventoryLoading ||
      inventoryError
    ) {
      return;
    }

    closeCart();
    navigate("/checkout");
  }

  function handleContinueShopping() {
    closeCart();
    navigate("/shop");
  }

  return (
    <AnimatePresence>

      {isCartOpen && (
        <>

          {/* Background Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />

          {/* Cart Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 30,
            }}
            className="fixed top-0 right-0 h-dvh w-full max-w-[500px] bg-ivory z-[101] flex flex-col shadow-2xl"
          >

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-7 border-b border-gray-200">

              <div>

                <p className="text-[10px] uppercase tracking-[0.3em] text-mocha mb-2">
                  Comfort, Elevated.
                </p>

                <h2 className="text-2xl font-bold text-onyx">
                  Your Bag ({cartCount})
                </h2>

              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="p-2 rounded-full hover:bg-sand transition-colors"
              >
                <X size={24} strokeWidth={1.5} />
              </button>

            </div>

            {/* Cart Content */}
            <div className="flex-1 overflow-y-auto px-6">

              {cart.length === 0 ? (

                <div className="h-full flex flex-col items-center justify-center text-center">

                  <div className="w-24 h-24 rounded-full bg-sand flex items-center justify-center mb-6">

                    <ShoppingBag
                      size={38}
                      strokeWidth={1.2}
                      className="text-mocha"
                    />

                  </div>

                  <h3 className="text-xl font-semibold">
                    Your bag is empty.
                  </h3>

                  <p className="text-sm text-gray-400 mt-3 max-w-xs">
                    Discover everyday essentials
                    made for your comfort.
                  </p>

                  <button
                    type="button"
                    onClick={handleContinueShopping}
                    className="bg-onyx text-white px-6 py-3.5 rounded-lg mt-7 text-sm"
                  >
                    Explore Collection
                  </button>

                </div>

              ) : (

                <div className="divide-y divide-gray-200">

                  {cart.map((item) => {
                    const stock =
                      Number(item.availableStock) || 0;

                    const reachedLimit =
                      item.quantity >= stock;

                    return (
                      <div
                        key={item.id}
                        className="flex gap-4 py-6"
                      >

                        {/* Product Image */}
                        <div className="w-24 h-28 bg-sand rounded-lg overflow-hidden shrink-0">

                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />

                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">

                          <div className="flex justify-between gap-3">

                            <div>

                              <p className="text-[10px] uppercase tracking-wider text-gray-400">
                                {item.collection}
                              </p>

                              <h3 className="font-semibold text-onyx mt-1">
                                {item.name}
                              </h3>

                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                removeFromCart(item.id)
                              }
                              aria-label={`Remove ${item.name}`}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <Trash2 size={17} />
                            </button>

                          </div>

                          <p className="text-xs text-gray-500 mt-2">
                            Size: {item.size}
                          </p>

                          <p className="text-sm font-medium mt-2">
                            {formatPrice(item.price)}
                          </p>

                          <div className="flex items-center justify-between gap-3 mt-4">

                            {/* Quantity Controls */}
                            <div className="flex items-center border border-gray-200 rounded-lg">

                              <button
                                type="button"
                                disabled={
                                  inventoryLoading ||
                                  Boolean(inventoryError)
                                }
                                onClick={() =>
                                  decreaseQuantity(item.id)
                                }
                                aria-label="Decrease quantity"
                                className="p-2.5 hover:bg-sand disabled:opacity-30"
                              >
                                <Minus size={14} />
                              </button>

                              <span className="text-sm w-7 text-center">
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                disabled={
                                  reachedLimit ||
                                  inventoryLoading ||
                                  Boolean(inventoryError)
                                }
                                onClick={() =>
                                  increaseQuantity(item.id)
                                }
                                aria-label="Increase quantity"
                                className="p-2.5 hover:bg-sand disabled:opacity-30"
                              >
                                <Plus size={14} />
                              </button>

                            </div>

                            <p className="text-sm font-semibold whitespace-nowrap">
                              {formatPrice(
                                item.price * item.quantity
                              )}
                            </p>

                          </div>

                          {reachedLimit && (
                            <p className="text-[11px] text-mocha mt-2">
                              Maximum available quantity reached.
                            </p>
                          )}

                        </div>

                      </div>
                    );
                  })}

                </div>

              )}

            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (

              <div className="border-t border-gray-200 p-6 bg-ivory">

                <div className="flex justify-between items-center">

                  <span className="text-sm text-gray-500">
                    Subtotal
                  </span>

                  <span className="text-xl font-semibold">
                    {formatPrice(cartTotal)}
                  </span>

                </div>

                <p className="text-xs text-gray-400 mt-3">
                  Shipping fees calculated at checkout.
                </p>

                {inventoryLoading && (
                  <p className="text-xs text-gray-500 mt-3">
                    Checking product availability...
                  </p>
                )}

                {inventoryError && (
                  <p className="text-xs text-red-600 mt-3">
                    Unable to verify stock availability.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={
                    inventoryLoading ||
                    Boolean(inventoryError)
                  }
                  className="w-full flex items-center justify-center gap-3 bg-onyx text-white py-4 rounded-lg mt-6 text-sm font-medium hover:bg-mocha transition-colors disabled:opacity-40"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </button>

                <button
                  type="button"
                  onClick={handleContinueShopping}
                  className="w-full border border-gray-200 py-3.5 rounded-lg mt-3 text-sm hover:bg-sand transition-colors"
                >
                  Continue Shopping
                </button>

                <p className="text-center text-[10px] uppercase tracking-[0.2em] text-gray-400 mt-6">
                  Good days start from the sole.
                </p>

              </div>

            )}

          </motion.aside>

        </>
      )}

    </AnimatePresence>
  );
}