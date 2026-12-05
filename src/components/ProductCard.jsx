import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../data/products";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="group"
    >
      {/* Product Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <span className="absolute top-4 left-4 bg-white px-3 py-1.5 text-[10px] uppercase tracking-widest">
          {product.category}
        </span>
      </div>

      {/* Product Information */}
      <div className="pt-5">
        <p className="text-xs uppercase tracking-widest text-mocha">
          SOLEVE {product.category}
        </p>

        <h3 className="text-lg font-semibold mt-2">
          {product.name}
        </h3>

        <p className="text-sm text-gray-500 mt-1">
          {product.color}
        </p>

        <p className="font-semibold mt-3">
          {formatPrice(product.price)}
        </p>

        <button
          onClick={() => addToCart(product)}
          disabled={product.stock <= 0}
          className="mt-4 w-full flex items-center justify-between bg-onyx text-white px-5 py-3.5 text-sm hover:bg-mocha transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {product.stock > 0 ? "Add to Bag" : "Sold Out"}
          <Plus size={17} />
        </button>
      </div>
    </motion.article>
  );
}