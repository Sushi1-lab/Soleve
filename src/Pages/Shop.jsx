import { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
  ArrowUpRight,
  ArrowDown,
  Volume2,
  VolumeX,
} from "lucide-react";

import useProducts from "../hooks/useProducts";
import { ProductCard } from "../components/Collections";

export default function Shop() {
  const { products, loading, error } = useProducts();

  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);


  // Play only while the video is visible and the tab is active.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let visible = false;
    const syncPlayback = () => {
      if (visible && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      syncPlayback();
    }, { threshold: [0, 0.25] });
    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, []);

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
  }, [products, search, sortBy, inStockOnly]);

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setSortBy("featured");
    setInStockOnly(false);
  };

  const hasFilters =
    search !== "" ||
    sortBy !== "featured" ||
    inStockOnly;

  return (
    <main className="min-h-screen bg-ivory">

     {/* Cinematic video hero */}
      <section className="bg-ivory px-4 sm:px-8 lg:px-12 pt-5 md:pt-8">
        <div className="relative isolate mx-auto w-full max-w-[1440px] overflow-hidden rounded-xl md:rounded-2xl border border-black/10 text-white shadow-sm">
        <video
          src="/bgv1.mp4"
          muted={muted}
          loop
          playsInline
          preload="metadata"
          ref={videoRef}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
          className="block w-full h-auto"
        />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/20 via-transparent to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-3 py-3 md:px-6 md:py-5">
          <span className="text-[10px] md:text-xs uppercase tracking-[0.3em]">The Everyday Edit</span>
          <button
            type="button"
            aria-label={muted ? "Enable video sound" : "Mute video sound"}
            title={muted ? "Enable sound" : "Mute sound"}
            onClick={() => {
              const video = videoRef.current;
              if (!video) return;
              video.muted = !video.muted;
              setMuted(video.muted);
              if (video.paused && !document.hidden) video.play().catch(() => {});
            }}
            className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-white/60 bg-black/30 flex items-center justify-center hover:bg-white hover:text-onyx transition-colors"
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
        </div>
        <div className="flex justify-center pt-5 md:pt-7 pb-2 text-onyx">
          <button type="button" onClick={() => document.getElementById("shop-collection")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" })}
            className="group flex flex-col items-center gap-1 md:gap-3">
            <span className="text-[9px] md:text-xs uppercase tracking-[0.3em]">Scroll to explore</span>
            <span className="w-8 h-8 md:w-12 md:h-12 rounded-full border border-onyx/30 bg-transparent flex items-center justify-center group-hover:bg-onyx group-hover:text-white transition-colors">
              <ArrowDown size={20} className="motion-safe:animate-bounce" />
            </span>
          </button>
        </div>
      </section>

      {/* Main Shop Content */}
      <section id="shop-collection" className="scroll-mt-32 max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-20">

        {/* Shop Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">

          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
              Discover the collection
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-onyx">
              Shop SOLEVE.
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
        <div className="flex flex-wrap items-center justify-end gap-5 pb-6 mb-10 border-b border-gray-200">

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