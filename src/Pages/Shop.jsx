import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import useProducts from "../hooks/useProducts";
import { ProductCard } from "../components/Collections";

export default function Shop() {
  const { products, loading, error } = useProducts();

  const [search, setSearch] = useState("");
  const [selectedSize, setSelectedSize] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const sizes = ["All", "S", "M", "L"];

  // Filter and sort Firebase products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search products
    if (search.trim()) {
      const keyword = search.trim().toLowerCase();

      result = result.filter((product) =>
        [
          product.name,
          product.description,
          product.collection,
          product.category,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(keyword)
      );
    }

    // Filter by available size
    if (selectedSize !== "All") {
      result = result.filter(
        (product) =>
          (product.stock?.[selectedSize] || 0) > 0
      );
    }

    // Filter available products
    if (inStockOnly) {
      result = result.filter((product) =>
        ["S", "M", "L"].some(
          (size) => (product.stock?.[size] || 0) > 0
        )
      );
    }

    // Sort products
    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name-az":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      case "name-za":
        result.sort((a, b) =>
          b.name.localeCompare(a.name)
        );
        break;

      default:
        break;
    }

    return result;
  }, [products, search, selectedSize, sortBy, inStockOnly]);

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setSelectedSize("All");
    setSortBy("featured");
    setInStockOnly(false);
  };

  const hasFilters =
    search !== "" ||
    selectedSize !== "All" ||
    sortBy !== "featured" ||
    inStockOnly;

  return (
    <main className="min-h-screen bg-ivory">

     {/* Shop Banner */}
<section className="bg-ivory border-b border-gray-200">

  <motion.div
    initial={{ opacity: 0, y: 25 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7 }}
    className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-16"
  >

    {/* Breadcrumb */}
    <div className="flex items-center gap-3 text-xs text-gray-500 mb-8">
      <Link
        to="/"
        className="hover:text-onyx transition-colors"
      >
        Home
      </Link>

      <span>/</span>

      <span className="text-onyx">Shop</span>
    </div>

    <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-4">
      The Everyday Edit
    </p>

    <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-onyx">
      Shop SOLEVE<span className="text-mocha">.</span>
    </h1>

    <p className="mt-4 max-w-lg text-gray-600 leading-relaxed">
      Everyday essentials designed for comfort,
      individuality, and effortless style.
    </p>

  </motion.div>

</section>

      {/* Main Shop Content */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-20">

        {/* Shop Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">

          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
              Discover the collection
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-onyx">
              All Products
            </h2>
          </div>

          {!loading && !error && (
            <p className="text-sm text-gray-500">
              Showing {filteredProducts.length} of{" "}
              {products.length} products
            </p>
          )}

        </div>

        {/* Search and Sort */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

          {/* Search Bar */}
          <div className="relative">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-mocha"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full border border-gray-300 bg-transparent pl-12 pr-12 py-4 text-sm outline-none focus:border-onyx transition-colors"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-onyx"
              >
                <X size={17} />
              </button>
            )}

          </div>

          {/* Sorting */}
          <div className="relative">

            <SlidersHorizontal
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-mocha pointer-events-none"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full border border-gray-300 bg-transparent pl-12 pr-4 py-4 text-sm outline-none focus:border-onyx cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name-az">Name: A to Z</option>
              <option value="name-za">Name: Z to A</option>
            </select>

          </div>
        </div>

        {/* Product Filters */}
        <div className="flex flex-wrap items-center justify-between gap-5 pb-6 mb-10 border-b border-gray-200">

          {/* Size Filter */}
          <div className="flex flex-wrap items-center gap-2">

            <span className="text-xs uppercase tracking-widest text-mocha mr-3">
              Size
            </span>

            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={selectedSize === size}
                className={`min-w-11 px-4 py-2.5 border text-sm transition-all duration-300 ${
                  selectedSize === size
                    ? "bg-onyx text-white border-onyx"
                    : "border-gray-300 text-onyx hover:border-onyx"
                }`}
              >
                {size}
              </button>
            ))}

          </div>

          <div className="flex flex-wrap items-center gap-5">

            {/* Available Products */}
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">

              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) =>
                  setInStockOnly(e.target.checked)
                }
                className="w-4 h-4 accent-[#171717]"
              />

              In stock only

            </label>

            {/* Reset Filters */}
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-mocha underline underline-offset-4 hover:text-onyx"
              >
                Clear Filters
              </button>
            )}

          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

            {[1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse">

                <div className="aspect-[4/5] bg-gray-200" />
                <div className="mt-5 h-3 w-24 bg-gray-200" />
                <div className="mt-3 h-6 w-40 bg-gray-200" />
                <div className="mt-3 h-4 w-full bg-gray-200" />
                <div className="mt-5 h-11 w-full bg-gray-200" />

              </div>
            ))}

          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="text-center py-24">

            <ShoppingBag
              size={40}
              className="mx-auto mb-6 text-mocha"
            />

            <h3 className="text-2xl font-semibold text-onyx">
              Unable to load products.
            </h3>

            <p className="mt-3 text-gray-500">
              Please check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-onyx text-white px-8 py-3 hover:bg-mocha transition-colors"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Empty Results */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="text-center py-24">

            <Search
              size={40}
              className="mx-auto mb-6 text-mocha"
            />

            <h3 className="text-2xl font-semibold text-onyx">
              No products found.
            </h3>

            <p className="mt-3 text-gray-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-3 bg-onyx text-white px-8 py-3 hover:bg-mocha transition-colors"
            >
              View All Products
              <ArrowUpRight size={17} />
            </button>

          </div>
        )}

        {/* Firebase Product Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">

            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
              />
            ))}

          </div>
        )}

        {/* Brand Tagline */}
        <div className="mt-20 pt-8 border-t border-gray-200 text-center">

          <p className="text-xs uppercase tracking-[0.3em] text-mocha">
            Comfort, Elevated.
          </p>

        </div>

      </section>
    </main>
  );
}