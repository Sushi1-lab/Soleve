import { motion } from "framer-motion";
import { Wrench } from "lucide-react";
import { Link } from "react-router-dom";

export default function Maintenance() {
  return (
    <div className="min-h-screen bg-[#f6f3ed] flex flex-col items-center justify-between px-6 py-10 text-onyx">

      {/* SOLEVE Logo */}

      <div className="flex justify-center">
        <img
          src="/logo/soleve-text-logo.png"
          alt="SOLEVE"
          className="w-[220px] h-auto object-contain mix-blend-multiply"
        />
      </div>

      {/* Maintenance Content */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-xl text-center py-16"
      >
        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-stone-300">
          <Wrench
            size={30}
            strokeWidth={1.4}
            className="text-mocha"
          />
        </div>

        <p className="mb-5 text-xs uppercase tracking-[0.3em] text-mocha">
          A Little Refresh
        </p>

        <h1 className="text-4xl md:text-6xl font-medium tracking-tight">
          We'll be back soon.
        </h1>

        <p className="mt-6 text-sm md:text-base leading-relaxed text-stone-500">
          Our website is currently undergoing
          maintenance to bring you a better shopping
          experience. We'll be back as soon as possible.
        </p>

        <p className="mt-4 text-sm leading-relaxed text-stone-500">
          Thank you for your patience and continued support.
        </p>

        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-stone-200 px-5 py-3 text-xs text-stone-600">

          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />

          Under Maintenance

        </div>
      </motion.div>

      {/* Footer */}

      <div className="w-full max-w-xl border-t border-stone-300 pt-6 text-center">

        <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
          Good days start from the sole.
        </p>

        <p className="mt-3 text-xs text-stone-400">
          © {new Date().getFullYear()} SOLEVE.
          All rights reserved.
        </p>

        <Link
          to="/admin/login"
          className="mt-6 inline-block text-[10px] text-stone-500 hover:text-onyx"
        >
          Admin Access
        </Link>

      </div>
    </div>
  );
}