import { useState, useEffect } from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";

import { useCart } from "../context/CartContext";

import AccountMenu from "./AccountMenu";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const { cartCount, openCart } = useCart();

  const location = useLocation();

  const links = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Collections", href: "/#collections" },
    { name: "About", href: "/#about" },
  ];

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });

      return;
    }

    let attempts = 0;

    const timer = setInterval(() => {
      const section = document.getElementById(
        location.hash.substring(1)
      );

      if (section) {
        const header = document.getElementById(
          "soleve-navbar"
        );

        const offset = header?.offsetHeight || 110;

        window.scrollTo({
          top: Math.max(
            0,
            section.getBoundingClientRect().top +
              window.scrollY -
              offset
          ),
          behavior: "smooth",
        });

        clearInterval(timer);
      }

      attempts++;

      if (attempts >= 40) {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [location]);

  function isActiveLink(href) {
    return location.pathname + location.hash === href;
  }

  return (
    <header
      id="soleve-navbar"
      className="sticky top-0 z-50 bg-[#ffffff]"
    >

      {/* Announcement Bar */}
      <div className="bg-onyx text-white text-center py-2.5 px-4 text-[10px] tracking-[0.2em] uppercase">
        Comfort, Elevated. — Discover SOLEVE
      </div>

      {/* Main Navigation */}
      <nav className="max-w-7xl mx-auto px-4 lg:px-12 h-20 flex items-center justify-between bg-white">

        {/* Mobile Menu */}
        <button
          type="button"
          className="md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          {isOpen
            ? <X size={24} />
            : <Menu size={24} />}
        </button>

        {/* SOLEVE Logo */}
        <Link
          to="/"
          aria-label="SOLEVE homepage"
          className="flex shrink-0 items-center gap-2 lg:gap-3"
        >

          {/* Desktop Logo Icon */}
          <img
            src="/logo/soleve-icon-logo.png"
            alt=""
            className="hidden md:block w-[36px] lg:w-[48px] h-auto object-contain mix-blend-multiply"
            draggable={false}
          />

          {/* SOLEVE Wordmark */}
          <img
            src="/logo/soleve-text-logo.png"
            alt="SOLEVE"
            className="w-[140px] md:w-[155px] lg:w-[195px] h-auto object-contain mix-blend-multiply"
            draggable={false}
          />

        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-5 lg:gap-8">

          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={`relative text-sm font-medium transition-colors ${
                isActiveLink(link.href)
                  ? "text-mocha"
                  : "text-onyx hover:text-mocha"
              }`}
            >

              {link.name}

              {isActiveLink(link.href) && (
                <span className="absolute -bottom-2 left-0 w-full h-px bg-mocha" />
              )}

            </Link>
          ))}

        </div>

        {/* Navigation Actions */}
        <div className="flex shrink-0 items-center gap-3 md:gap-5">

          {/* Search */}
          <Link
            to="/shop"
            aria-label="Search products"
            className="hidden sm:block hover:text-mocha"
          >
            <Search size={21} strokeWidth={1.5} />
          </Link>

          {/* Customer / Admin Account */}
          <AccountMenu />

          {/* Shopping Bag */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              openCart();
            }}
            className="relative hover:text-mocha"
            aria-label="Open shopping bag"
          >

            <ShoppingBag
              size={22}
              strokeWidth={1.5}
            />

            <span className="absolute -top-2 -right-2 bg-onyx text-white text-[10px] rounded-full min-w-4 h-4 px-1 flex items-center justify-center">
              {cartCount}
            </span>

          </button>

        </div>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 px-6 py-6 flex flex-col gap-5">

          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              onClick={() => setIsOpen(false)}
              className={`text-sm font-medium ${
                isActiveLink(link.href)
                  ? "text-mocha"
                  : "text-onyx"
              }`}
            >
              {link.name}
            </Link>
          ))}

        </div>
      )}

    </header>
  );
}