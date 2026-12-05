import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  Check,
} from "lucide-react";

import useProducts from "../hooks/useProducts";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../data/products";
import { ProductCard } from "../components/Collections";

export default function ProductDetails() {
  const { id } = useParams();
  const { products, loading, error } = useProducts();

  if (loading) {
    return (
      <main className="min-h-screen bg-ivory flex items-center justify-center">
        <p className="text-mocha animate-pulse">
          Loading product...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-5">
        <h2 className="text-2xl font-semibold">
          Unable to load product.
        </h2>

        <Link to="/shop" className="underline">
          Return to Shop
        </Link>
      </main>
    );
  }

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <main className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-5">
        <ShoppingBag size={40} />

        <h2 className="text-2xl font-semibold">
          Product not found.
        </h2>

        <Link
          to="/shop"
          className="bg-onyx text-white px-8 py-4"
        >
          Explore Collection
        </Link>
      </main>
    );
  }

  return (
    <ProductContent
      key={product.id}
      product={product}
      products={products}
    />
  );
}

function ProductContent({ product, products }) {
  const {
    addToCart,
    cart,
    inventoryLoading,
    inventoryError,
  } = useCart();

  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const sizes = ["S", "M", "L"];

  const stock = selectedSize
    ? product.stock?.[selectedSize] || 0
    : 0;

  const totalStock = sizes.reduce(
    (total, size) =>
      total + (product.stock?.[size] || 0),
    0
  );

  const quantityInCart =
    cart.find(
      (item) =>
        item.productId === product.id &&
        item.size === selectedSize
    )?.quantity || 0;

  const remainingStock = Math.max(
    0,
    stock - quantityInCart
  );

  const safeQuantity = Math.min(
    quantity,
    remainingStock
  );

  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const handleSelectSize = (size) => {
    setSelectedSize(size);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (
      !selectedSize ||
      safeQuantity <= 0 ||
      inventoryLoading ||
      inventoryError
    ) {
      return;
    }

    addToCart(
      {
        ...product,
        productId: product.id,
        size: selectedSize,
        availableStock: stock,
      },
      safeQuantity
    );
  };

  return (
    <main className="min-h-screen bg-ivory">

      <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 pt-12 pb-24">

        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-10">
          <Link to="/" className="hover:text-onyx">
            Home
          </Link>

          <span>/</span>

          <Link to="/shop" className="hover:text-onyx">
            Shop
          </Link>

          <span>/</span>

          <span className="text-onyx">
            {product.name}
          </span>
        </div>

        {/* Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20">

          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative aspect-[4/5] bg-sand overflow-hidden group"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />

            <span className="absolute top-5 left-5 bg-ivory text-onyx px-4 py-2 text-[10px] uppercase tracking-widest">
              {totalStock === 0
                ? "Sold Out"
                : "The Everyday Edit"}
            </span>
          </motion.div>

          {/* Product Information */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col justify-center"
          >

            <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-4">
              {product.collection || "SOLEVE Collection"}
            </p>

            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-onyx">
              {product.name}
              <span className="text-mocha">.</span>
            </h1>

            <p className="mt-5 text-2xl font-medium text-onyx">
              {formatPrice(product.price)}
            </p>

            <p className="mt-6 text-gray-600 leading-relaxed">
              {product.description}
            </p>

            <div className="my-8 border-t border-gray-200" />

            {/* Size Selection */}
            <div>
              <div className="flex justify-between items-center mb-4">

                <p className="text-xs uppercase tracking-widest text-onyx font-medium">
                  Select Size
                </p>

                {selectedSize && (
                  <p className="text-sm text-mocha">
                    Selected: {selectedSize}
                  </p>
                )}

              </div>

              <div className="flex gap-3">

                {sizes.map((size) => {
                  const unavailable =
                    (product.stock?.[size] || 0) <= 0;

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={unavailable}
                      aria-pressed={selectedSize === size}
                      onClick={() => handleSelectSize(size)}
                      className={`w-16 h-14 border text-sm transition-all duration-300 ${
                        unavailable
                          ? "border-gray-200 text-gray-300 line-through cursor-not-allowed"
                          : selectedSize === size
                          ? "bg-onyx border-onyx text-white"
                          : "border-gray-300 text-onyx hover:border-onyx"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}

              </div>

              {/* Stock Information */}
              {selectedSize && (
                <div className="mt-4 flex items-center gap-2">

                  <span
                    className={`w-2 h-2 rounded-full ${
                      stock > 5
                        ? "bg-green-600"
                        : stock > 0
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                  />

                  <p className="text-sm text-gray-500">
                    {stock === 0
                      ? "Out of stock"
                      : stock <= 5
                      ? `Only ${stock} left in stock`
                      : `${stock} available in stock`}
                  </p>

                </div>
              )}

              {quantityInCart > 0 && (
                <p className="mt-2 text-xs text-mocha">
                  {quantityInCart} already in your bag
                </p>
              )}
            </div>

            {/* Quantity Selection */}
            <div className="mt-8">

              <p className="text-xs uppercase tracking-widest text-onyx font-medium mb-4">
                Quantity
              </p>

              <div className="inline-flex items-center border border-gray-300">

                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={safeQuantity <= 1}
                  onClick={() =>
                    setQuantity(
                      Math.max(1, safeQuantity - 1)
                    )
                  }
                  className="w-12 h-12 flex items-center justify-center hover:bg-sand disabled:opacity-30"
                >
                  <Minus size={17} />
                </button>

                <span className="w-14 text-center text-sm">
                  {selectedSize ? safeQuantity : 1}
                </span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={
                    !selectedSize ||
                    safeQuantity >= remainingStock
                  }
                  onClick={() =>
                    setQuantity(
                      Math.min(
                        safeQuantity + 1,
                        remainingStock
                      )
                    )
                  }
                  className="w-12 h-12 flex items-center justify-center hover:bg-sand disabled:opacity-30"
                >
                  <Plus size={17} />
                </button>

              </div>

            </div>

            {/* Add to Bag */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={
                !selectedSize ||
                remainingStock <= 0 ||
                inventoryLoading ||
                Boolean(inventoryError)
              }
              className="mt-8 w-full bg-onyx text-white py-5 px-6 flex justify-between items-center hover:bg-mocha transition-colors duration-300 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >

              <span className="flex items-center gap-3">
                <ShoppingBag size={19} />

                {totalStock === 0
                  ? "Sold Out"
                  : !selectedSize
                  ? "Select a Size"
                  : inventoryLoading
                  ? "Checking Stock..."
                  : inventoryError
                  ? "Stock Unavailable"
                  : remainingStock === 0
                  ? "Maximum Stock in Bag"
                  : "Add to Bag"}
              </span>

              <span>
                {formatPrice(
                  product.price *
                    (selectedSize ? safeQuantity : 1)
                )}
              </span>

            </button>

            {/* Product Highlights */}
            <div className="mt-8 pt-8 border-t border-gray-200 space-y-4">

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Check size={18} className="text-mocha" />
                Designed for everyday comfort
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Truck size={18} className="text-mocha" />
                Shipping calculated at checkout
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-600">
                <ShieldCheck size={18} className="text-mocha" />
                Stock availability updated in real time
              </div>

            </div>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 text-sm text-mocha hover:text-onyx"
            >
              <ArrowLeft size={16} />
              Back to Collection
            </Link>

          </motion.div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-gray-200 py-20">

          <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">

            <div className="flex flex-wrap justify-between items-end gap-5 mb-10">

              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
                  Complete your everyday edit
                </p>

                <h2 className="text-3xl md:text-4xl font-bold text-onyx">
                  You May Also Like.
                </h2>
              </div>

              <Link
                to="/shop"
                className="flex items-center gap-2 text-sm border-b border-onyx pb-2"
              >
                View All Products
                <ArrowUpRight size={17} />
              </Link>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

              {relatedProducts.map((item, index) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  index={index}
                />
              ))}

            </div>

          </div>
        </section>
      )}

    </main>
  );
}