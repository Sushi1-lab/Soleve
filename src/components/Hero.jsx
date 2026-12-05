import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative isolate w-full min-h-[85svh] flex items-center overflow-hidden bg-sand"
    >
      {/* Full Background Video */}
      <video
        src="/images/bgv.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center -z-20"
      />

      {/* Gradient Overlay for Text Readability */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent -z-10"
      />

      {/* Text Content */}
      <div className="relative w-full max-w-7xl mx-auto px-8 py-24 md:px-16 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl text-white"
        >
          {/* Subtitle */}
          <p className="text-xs uppercase tracking-[0.3em] text-white/80 mb-6">
            The Everyday Edit — 001
          </p>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
            Good days start
            <br />
            from the{" "}
            <span className="text-[#E6C8AA]">
              sole.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-6 text-white/85 text-base md:text-lg leading-relaxed max-w-md">
            Thoughtfully designed socks that bring together
            everyday comfort, modern aesthetics, and
            effortless individuality.
          </p>

          {/* Shop Collection Button */}
          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-4 bg-white text-onyx px-8 py-4 hover:bg-onyx hover:text-white transition-colors duration-300"
          >
            Shop Collection
            <ArrowUpRight size={19} />
          </Link>

          {/* Brand Tagline */}
          <p className="mt-10 text-xs tracking-[0.2em] uppercase text-white/70">
            Comfort, Elevated.
          </p>
        </motion.div>
      </div>
    </section>
  );
}