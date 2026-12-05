import { useEffect, useRef, useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  UserRound,
  LogIn,
  UserPlus,
  LogOut,
  Package,
  LayoutDashboard,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function AccountMenu() {
  const {
    user,
    profile,
    isAdmin,
    loading,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  const [signingOut, setSigningOut] = useState(false);

  const [error, setError] = useState("");

  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };

  }, []);

  async function handleLogout() {
    setSigningOut(true);
    setError("");

    try {
      await logout();

      setIsOpen(false);

      navigate("/", {
        replace: true,
      });

    } catch (err) {
      console.error(err);

      setError("Unable to sign out.");

    } finally {
      setSigningOut(false);
    }
  }

  const displayName =
    profile?.fullName ||
    user?.displayName ||
    "SOLEVE Customer";

  const menuItemClass =
    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-onyx hover:bg-sand/40 transition-colors";

  return (
    <div
      ref={menuRef}
      className="relative"
    >

      {/* ACCOUNT ICON */}

      <button
        type="button"
        aria-label="My Account"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-onyx hover:text-mocha transition-colors"
      >

        <UserRound
          size={23}
          strokeWidth={1.7}
        />

        {user && (

          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-mocha border border-white" />

        )}

      </button>

      {/* ACCOUNT DROPDOWN */}

      <AnimatePresence>

        {isOpen && (

          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full mt-4 w-64 sm:w-72 bg-white border border-gray-200 rounded-2xl shadow-xl z-[100] overflow-hidden"
          >

            {loading ? (

              <div className="p-5 text-xs text-gray-500">
                Loading account...
              </div>

            ) : user ? (

              <>

                {/* USER INFORMATION */}

                <div className="bg-sand/30 p-5 border-b border-gray-100">

                  <div className="flex items-center gap-3">

                    <div className="w-11 h-11 rounded-full bg-mocha text-white flex items-center justify-center shrink-0">

                      <UserRound size={22} />

                    </div>

                    <div className="min-w-0">

                      <p className="text-[10px] uppercase tracking-widest text-mocha mb-1">
                        Welcome Back
                      </p>

                      <p className="text-sm font-semibold text-onyx truncate">

                        {displayName}

                      </p>

                      <p className="text-[10px] text-gray-500 truncate mt-1">

                        {user.email}

                      </p>

                    </div>

                  </div>

                </div>

                {/* CUSTOMER MENU */}

                <div className="p-2 space-y-1">

                  <Link
                    to="/account"
                    onClick={() => setIsOpen(false)}
                    className={menuItemClass}
                  >

                    <UserRound
                      size={18}
                      className="text-mocha"
                    />

                    <span className="flex-1">
                      My Profile
                    </span>

                    <ChevronRight
                      size={15}
                      className="text-gray-400"
                    />

                  </Link>

                  <Link
                    to="/account/orders"
                    onClick={() => setIsOpen(false)}
                    className={menuItemClass}
                  >

                    <Package
                      size={18}
                      className="text-mocha"
                    />

                    <span className="flex-1">
                      My Orders
                    </span>

                    <ChevronRight
                      size={15}
                      className="text-gray-400"
                    />

                  </Link>

                  {isAdmin && (

                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className={menuItemClass}
                    >

                      <LayoutDashboard
                        size={18}
                        className="text-mocha"
                      />

                      <span className="flex-1">
                        Admin Dashboard
                      </span>

                      <ChevronRight
                        size={15}
                        className="text-gray-400"
                      />

                    </Link>

                  )}

                </div>

                {/* SIGN OUT */}

                <div className="border-t border-gray-100 p-2">

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={signingOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                  >

                    <LogOut size={18} />

                    {signingOut
                      ? "Signing Out..."
                      : "Sign Out"}

                  </button>

                  {error && (

                    <p className="text-xs text-red-600 px-4 pb-2">

                      {error}

                    </p>

                  )}

                </div>

              </>

            ) : (

              <>

                {/* GUEST MENU */}

                <div className="p-5 bg-sand/30 border-b border-gray-100">

                  <p className="text-xs uppercase tracking-widest text-mocha mb-2">
                    Welcome to SOLEVE
                  </p>

                  <h3 className="font-semibold text-onyx">
                    Your Account
                  </h3>

                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                    Sign in to manage your profile and track your orders.
                  </p>

                </div>

                <div className="p-2 space-y-1">

                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className={menuItemClass}
                  >

                    <LogIn
                      size={18}
                      className="text-mocha"
                    />

                    Sign In

                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className={menuItemClass}
                  >

                    <UserPlus
                      size={18}
                      className="text-mocha"
                    />

                    Create Account

                  </Link>

                </div>

              </>

            )}

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}