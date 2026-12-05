import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ShoppingBag,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import useProducts from "../hooks/useProducts";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../data/products";

const SIZES = ["S", "M", "L"];

// PRODUCT CARD

export function ProductCard({ product, index = 0 }) {
  const [selectedSize, setSelectedSize] = useState("");

  const { addToCart, cart } = useCart();

  const totalStock = SIZES.reduce(
    (total, size) =>
      total + (Number(product.stock?.[size]) || 0),
    0
  );

  const selectedStock = selectedSize
    ? Number(product.stock?.[selectedSize]) || 0
    : 0;

  const cartQuantity = (cart || [])
    .filter(
      (item) =>
        item.productId === product.id &&
        item.size === selectedSize
    )
    .reduce(
      (total, item) => total + item.quantity,
      0
    );

  const availableStock = Math.max(
    selectedStock - cartQuantity,
    0
  );

  const canAddToCart =
    selectedSize && availableStock > 0;

  function handleAddToCart() {
    if (!canAddToCart) return;

    addToCart({
      ...product,
      productId: product.id,
      id: `${product.id}-${selectedSize}`,
      size: selectedSize,
      availableStock: selectedStock,
    });
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.1, 0.4),
      }}
      className="group flex flex-col h-full min-w-0"
    >

      {/* PRODUCT IMAGE */}

      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/5] overflow-hidden bg-sand"
      >

        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* STOCK BADGE */}

        {totalStock === 0 ? (

          <span className="absolute top-4 left-4 bg-onyx text-white px-3 py-2 text-[10px] uppercase tracking-wider">

            Sold Out

          </span>

        ) : totalStock <= 5 ? (

          <span className="absolute top-4 left-4 bg-white text-mocha px-3 py-2 text-[10px] uppercase tracking-wider">

            Limited Stock

          </span>

        ) : (

          <span className="absolute top-4 left-4 bg-white/90 text-onyx px-3 py-2 text-[10px] uppercase tracking-wider">

            Available

          </span>

        )}

        {/* PRODUCT DETAILS BUTTON */}

        <div className="absolute bottom-4 right-4 w-11 h-11 bg-white text-onyx flex items-center justify-center transition-colors group-hover:bg-onyx group-hover:text-white">

          <ArrowUpRight
            size={21}
            strokeWidth={1.6}
          />

        </div>

      </Link>

      {/* PRODUCT INFORMATION */}

      <div className="flex flex-col flex-1 pt-6">

        {/* COLLECTION NAME */}

        <p className="text-[11px] uppercase tracking-[0.2em] text-mocha mb-3 truncate">

          {product.collection || "SOLEVE Collection"}

        </p>

        {/* PRODUCT NAME AND PRICE */}

        <div className="flex justify-between items-start gap-3 min-h-[32px]">

          <Link
            to={`/product/${product.id}`}
            className="min-w-0"
          >

            <h3 className="text-xl font-semibold text-onyx truncate hover:text-mocha transition-colors">

              {product.name}

            </h3>

          </Link>

          <p className="text-lg font-medium text-onyx whitespace-nowrap">

            {formatPrice(product.price)}

          </p>

        </div>

        {/* FIXED DESCRIPTION HEIGHT */}

        <div className="h-[48px] mt-2 overflow-hidden">

          <p className="text-sm text-gray-500 leading-6 line-clamp-2">

            {product.description || "\u00A0"}

          </p>

        </div>

        {/* SIZE SELECTOR AND ADD TO BAG */}

        <div className="mt-auto pt-4">

          <p className="text-xs uppercase tracking-wider text-mocha mb-4">

            Select Size

          </p>

          <div className="flex flex-wrap gap-2 mb-6">

            {SIZES.map((size) => {

              const stock =
                Number(product.stock?.[size]) || 0;

              const isUnavailable = stock <= 0;

              const isSelected =
                selectedSize === size &&
                !isUnavailable;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={isUnavailable}
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedSize(size)
                  }
                  className={`w-14 h-13 min-h-[52px] border text-sm transition-all duration-200 ${
                    isUnavailable
                      ? "border-gray-200 text-gray-300 line-through cursor-not-allowed"
                      : isSelected
                      ? "bg-onyx border-onyx text-white"
                      : "border-gray-300 text-onyx hover:border-onyx"
                  }`}
                >

                  {size}

                </button>
              );
            })}

          </div>

          {/* ADD TO BAG BUTTON */}

          <button
            type="button"
            disabled={!canAddToCart}
            onClick={handleAddToCart}
            className={`w-full h-[56px] flex items-center justify-center gap-3 text-sm font-medium transition-all duration-300 ${
              canAddToCart
                ? "bg-onyx text-white hover:bg-mocha"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >

            <ShoppingBag
              size={19}
              strokeWidth={1.6}
            />

            {totalStock === 0
              ? "Sold Out"
              : !selectedSize
              ? "Select a Size"
              : availableStock <= 0
              ? "No More Stock Available"
              : "Add to Bag"}

          </button>

        </div>

      </div>

    </motion.article>
  );
}


// COLLECTIONS SECTION

export default function Collections() {
  const {
    products,
    loading,
    error,
  } = useProducts();

  return (
    <section
      id="collections"
      className="bg-ivory py-20 md:py-28 px-6 md:px-12"
    >

      <div className="max-w-7xl mx-auto">

        {/* SECTION HEADER */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >

          <div>

            <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-4">

              Everyday Essentials

            </p>

            <h2 className="text-4xl md:text-6xl font-bold text-onyx tracking-tight">

              Our Collections.

            </h2>

            <p className="text-sm md:text-base text-gray-500 mt-5 max-w-lg leading-relaxed">

              Designed for comfort. Made for everyday.
              Discover essentials that move with you.

            </p>

          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-3 text-sm font-medium text-onyx hover:text-mocha transition-colors"
          >

            View All Products

            <ArrowUpRight
              size={20}
              strokeWidth={1.6}
            />

          </Link>

        </motion.div>

        {/* LOADING STATE */}

        {loading ? (

          <div className="flex flex-col items-center justify-center py-24 gap-4">

            <LoaderCircle
              size={32}
              className="animate-spin text-mocha"
            />

            <p className="text-sm text-gray-500">

              Loading collections...

            </p>

          </div>

        ) : error ? (

          <div className="text-center py-24">

            <AlertCircle
              size={36}
              className="mx-auto text-mocha mb-4"
            />

            <h3 className="text-lg font-semibold text-onyx">

              Unable to load products.

            </h3>

            <p className="text-sm text-gray-500 mt-3">

              Please try again later.

            </p>

          </div>

        ) : products.length === 0 ? (

          <div className="text-center py-24">

            <ShoppingBag
              size={40}
              strokeWidth={1.3}
              className="mx-auto text-mocha mb-5"
            />

            <h3 className="text-xl font-semibold text-onyx">

              Coming Soon.

            </h3>

            <p className="text-sm text-gray-500 mt-3">

              New everyday essentials are on the way.

            </p>

          </div>

        ) : (

          /* ALIGNED PRODUCT GRID */

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 items-stretch">

            {products.map((product, index) => (

              <ProductCard
                key={product.id}
                product={product}
                index={index}
              />

            ))}

          </div>

        )}

      </div>

    </section>
  );
}