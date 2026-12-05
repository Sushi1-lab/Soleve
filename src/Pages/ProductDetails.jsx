import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Minus,
  Plus,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Truck,
  ShieldCheck,
  Package,
} from "lucide-react";

import useProducts from "../hooks/useProducts";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../data/products";
import { ProductCard } from "../components/Collections";

const SIZES = ["S", "M", "L"];
const LOW_STOCK_THRESHOLD = 5;

function ProductContent({ product, products }) {
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const { cart, addToCart } = useCart();

  const totalStock = SIZES.reduce(
    (total, size) =>
      total + (Number(product.stock?.[size]) || 0),
    0
  );

  const stock = selectedSize
    ? Number(product.stock?.[selectedSize]) || 0
    : 0;

  const cartQuantity = (cart || [])
    .filter(
      (item) =>
        item.productId === product.id &&
        item.size === selectedSize
    )
    .reduce(
      (total, item) => total + Number(item.quantity),
      0
    );

  const remainingStock = Math.max(
    stock - cartQuantity,
    0
  );

  const safeQuantity = Math.min(
    quantity,
    remainingStock
  );

  const canAddToCart =
    selectedSize &&
    remainingStock > 0 &&
    safeQuantity > 0;

  const relatedProducts = products
    .filter((item) => item.id !== product.id)
    .slice(0, 3);

  function handleSizeSelect(size) {
    setSelectedSize(size);
    setQuantity(1);
  }

  function increaseQuantity() {
    if (safeQuantity < remainingStock) {
      setQuantity(safeQuantity + 1);
    }
  }

  function decreaseQuantity() {
    if (safeQuantity > 1) {
      setQuantity(safeQuantity - 1);
    }
  }

  function handleAddToCart() {
    if (!canAddToCart) return;

    addToCart(
      {
        ...product,
        productId: product.id,
        id: `${product.id}-${selectedSize}`,
        size: selectedSize,
        availableStock: stock,
      },
      safeQuantity
    );
  }

  return (
    <div className="bg-ivory min-h-screen">
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-20">

        {/* BREADCRUMBS */}

        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-8">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20">

          {/* PRODUCT IMAGE */}

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative aspect-[4/5] bg-sand overflow-hidden"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />

            {totalStock === 0 ? (
              <span className="absolute top-5 left-5 bg-onyx text-white px-4 py-2 text-xs uppercase tracking-wider">
                Sold Out
              </span>
            ) : totalStock <= LOW_STOCK_THRESHOLD ? (
              <span className="absolute top-5 left-5 bg-amber-50 text-amber-800 px-4 py-2 text-xs uppercase tracking-wider">
                Only {totalStock} Left
              </span>
            ) : null}
          </motion.div>

          {/* PRODUCT DETAILS */}

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-4">
              {product.collection || "SOLEVE Collection"}
            </p>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-onyx">
              {product.name}
            </h1>

            <p className="text-2xl font-medium text-onyx mt-5">
              {formatPrice(product.price)}
            </p>

            <p className="text-gray-500 leading-relaxed mt-6">
              {product.description ||
                "Designed for comfort. Made for everyday."}
            </p>

            <div className="border-t border-gray-200 my-8" />

            {/* SIZE SELECTION */}

            <div>
              <p className="text-xs uppercase tracking-wider text-mocha mb-4">
                Select Size
              </p>

              <div className="flex flex-wrap gap-3">
                {SIZES.map((size) => {
                  const sizeStock =
                    Number(product.stock?.[size]) || 0;

                  const soldOut = sizeStock <= 0;

                  const lowStock =
                    sizeStock > 0 &&
                    sizeStock <= LOW_STOCK_THRESHOLD;

                  return (
                    <div
                      key={size}
                      className="flex flex-col items-center gap-2"
                    >
                      <button
                        type="button"
                        disabled={soldOut}
                        aria-pressed={selectedSize === size}
                        aria-label={`Size ${size}, ${sizeStock} in stock`}
                        onClick={() => handleSizeSelect(size)}
                        className={`relative w-[72px] h-[60px] border transition-all ${
                          soldOut
                            ? "border-gray-200 text-gray-300 line-through cursor-not-allowed"
                            : selectedSize === size
                            ? "bg-onyx border-onyx text-white"
                            : lowStock
                            ? "border-amber-500 text-onyx hover:border-onyx"
                            : "border-gray-300 text-onyx hover:border-onyx"
                        }`}
                      >
                        {size}

                        {lowStock && (
                          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500" />
                        )}
                      </button>

                      <span
                        className={`text-[10px] ${
                          soldOut
                            ? "text-gray-400"
                            : lowStock
                            ? "text-amber-700 font-medium"
                            : "text-gray-500"
                        }`}
                      >
                        {soldOut
                          ? "Sold out"
                          : lowStock
                          ? `${sizeStock} left`
                          : "In stock"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* STOCK WARNING */}

            <div
              aria-live="polite"
              className="mt-5 min-h-[64px]"
            >
              {totalStock === 0 ? (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
                  <AlertCircle size={18} />
                  This product is currently sold out.
                </div>
              ) : !selectedSize ? (
                <div className="text-sm text-gray-500 py-3">
                  Select a size to continue.
                </div>
              ) : stock <= 0 ? (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
                  <AlertCircle size={18} />
                  This size is currently sold out.
                </div>
              ) : remainingStock <= 0 ? (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 p-4 text-amber-800 text-sm">
                  <AlertCircle size={18} />
                  Available stock is already in your bag.
                </div>
              ) : stock <= LOW_STOCK_THRESHOLD ? (
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 p-4 text-amber-800">
                  <AlertCircle
                    size={19}
                    className="shrink-0 mt-0.5"
                  />

                  <div>
                    <p className="text-sm font-semibold">
                      Only {stock} left in stock!
                    </p>

                    <p className="text-xs mt-1">
                      Limited availability for size {selectedSize}.
                    </p>
                  </div>
                </div>
              ) : remainingStock <= LOW_STOCK_THRESHOLD ? (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 p-4 text-amber-800 text-sm">
                  <AlertCircle size={18} />
                  Only {remainingStock} more can be added to your bag.
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-700 text-sm py-3">
                  <CheckCircle2 size={17} />
                  In stock and available.
                </div>
              )}
            </div>

            {/* QUANTITY SELECTOR */}

            <div className="mt-6">
              <p className="text-xs uppercase tracking-wider text-mocha mb-3">
                Quantity
              </p>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-gray-300 h-[52px]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={safeQuantity <= 1}
                    onClick={decreaseQuantity}
                    className="w-12 h-full flex items-center justify-center disabled:opacity-30"
                  >
                    <Minus size={17} />
                  </button>

                  <span className="w-12 text-center text-sm">
                    {selectedSize ? safeQuantity : 1}
                  </span>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={
                      !selectedSize ||
                      safeQuantity >= remainingStock
                    }
                    onClick={increaseQuantity}
                    className="w-12 h-full flex items-center justify-center disabled:opacity-30"
                  >
                    <Plus size={17} />
                  </button>
                </div>

                {selectedSize && remainingStock > 0 && (
                  <span className="text-xs text-gray-500">
                    Maximum {remainingStock} available to add
                  </span>
                )}
              </div>
            </div>

            {/* ADD TO BAG */}

            <button
              type="button"
              disabled={!canAddToCart}
              onClick={handleAddToCart}
              className={`mt-7 w-full h-[60px] flex items-center justify-center gap-3 text-sm font-medium transition-colors ${
                canAddToCart
                  ? "bg-onyx text-white hover:bg-mocha"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <ShoppingBag size={20} strokeWidth={1.6} />

              {totalStock === 0
                ? "Sold Out"
                : !selectedSize
                ? "Select a Size"
                : stock <= 0
                ? "Sold Out"
                : remainingStock <= 0
                ? "Stock Limit Reached"
                : `Add to Bag — ${formatPrice(
                    product.price * safeQuantity
                  )}`}
            </button>

            {/* STORE INFORMATION */}

            <div className="border-t border-gray-200 mt-8 pt-6 grid grid-cols-3 gap-4">
              <div className="flex flex-col items-center text-center gap-2">
                <Truck
                  size={22}
                  strokeWidth={1.4}
                  className="text-mocha"
                />
                <span className="text-xs text-gray-500">
                  Nationwide Shipping
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-2">
                <ShieldCheck
                  size={22}
                  strokeWidth={1.4}
                  className="text-mocha"
                />
                <span className="text-xs text-gray-500">
                  Cash on Delivery
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-2">
                <Package
                  size={22}
                  strokeWidth={1.4}
                  className="text-mocha"
                />
                <span className="text-xs text-gray-500">
                  Everyday Essentials
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}

      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 md:px-12 pb-24">
          <div className="border-t border-gray-200 pt-12 mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
                Discover More
              </p>

              <h2 className="text-3xl md:text-4xl font-bold text-onyx">
                You May Also Like.
              </h2>
            </div>

            <Link
              to="/shop"
              className="flex items-center gap-2 text-sm text-onyx hover:text-mocha"
            >
              View All Products
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
            {relatedProducts.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                index={index}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();

  const { products, loading, error } = useProducts();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 bg-ivory">
        <LoaderCircle
          size={32}
          className="animate-spin text-mocha"
        />

        <p className="text-sm text-gray-500">
          Loading product...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 bg-ivory">
        <AlertCircle size={36} className="text-mocha" />

        <h2 className="text-xl font-semibold text-onyx">
          Unable to load product.
        </h2>

        <Link to="/shop" className="text-sm underline">
          Return to Shop
        </Link>
      </div>
    );
  }

  const product = products.find(
    (item) => item.id === id
  );

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 bg-ivory">
        <ShoppingBag size={40} className="text-mocha" />

        <h2 className="text-2xl font-semibold text-onyx">
          Product not found.
        </h2>

        <Link
          to="/shop"
          className="flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={18} />
          Back to Shop
        </Link>
      </div>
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