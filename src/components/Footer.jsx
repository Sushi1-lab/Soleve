import Logo from "./Logo";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      id="about"
      className="bg-onyx text-white px-6 lg:px-12 py-16"
    >
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">

          {/* Brand Information */}
          <div>
            <Link to="/" aria-label="SOLEVE homepage">
              <Logo variant="full" white />
            </Link>

            <h3 className="text-xl mt-5">
              Comfort, Elevated.
            </h3>

            <p className="text-sm text-gray-400 mt-4 leading-relaxed max-w-xs">
              Redefining everyday essentials through
              comfort, quality, and modern aesthetics.
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="font-semibold mb-5">
              Explore
            </h4>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/" className="hover:text-white">
                Home
              </Link>

              <Link to="/shop" className="hover:text-white">
                Shop
              </Link>

              <a
                href="/#collections"
                className="hover:text-white"
              >
                Collections
              </a>

              <a
                href="/#about"
                className="hover:text-white"
              >
                About SOLEVE
              </a>
            </div>
          </div>

          {/* Brand Message */}
          <div>
            <h4 className="font-semibold mb-5">
              Every Step Matters.
            </h4>

            <p className="text-sm text-gray-400 leading-relaxed">
              Designed for your everyday moments.
              Made to complement your individuality.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/15 mt-12 pt-6 flex flex-col md:flex-row justify-between gap-4 text-xs text-gray-400">
          <p>
            © {new Date().getFullYear()} SOLEVE.
            All rights reserved.
          </p>

          <p>Designed for everyday comfort.</p>
        </div>
      </div>
    </footer>
  );
}