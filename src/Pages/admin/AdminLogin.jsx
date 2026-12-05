import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

export default function AdminLogin() {
  const { login, isAdmin, loading } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);

      navigate("/admin", { replace: true });
    } catch (err) {
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError("Invalid email or password.");
      } else if (
        err.code === "auth/too-many-requests"
      ) {
        setError(
          "Too many login attempts. Please try again later."
        );
      } else {
        setError(
          err.message || "Unable to sign in."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <LoaderCircle
          className="animate-spin text-mocha"
          size={32}
        />
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ivory">

      {/* Branding Panel */}
      <div className="hidden lg:flex bg-onyx text-white p-16 flex-col justify-between">

        <Logo variant="full" inverted />

        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/50 mb-6">
            SOLEVE Management
          </p>

          <h1 className="text-6xl font-bold leading-tight">
            Comfort,
            <br />
            Elevated.
          </h1>

          <p className="mt-6 text-white/60 max-w-sm leading-relaxed">
            Manage your products, inventory,
            orders, and business from one
            seamless workspace.
          </p>
        </div>

        <p className="text-xs text-white/40">
          © {new Date().getFullYear()} SOLEVE.
          All rights reserved.
        </p>

      </div>

      {/* Login Panel */}
      <div className="flex items-center justify-center p-6 md:p-12">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-onyx mb-12"
          >
            <ArrowLeft size={16} />
            Back to store
          </Link>

          <div className="lg:hidden mb-10">
            <Logo variant="full" />
          </div>

          <div className="w-12 h-12 bg-sand flex items-center justify-center rounded-xl mb-6">
            <ShieldCheck
              size={24}
              className="text-mocha"
            />
          </div>

          <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
            Restricted Access
          </p>

          <h2 className="text-4xl font-bold text-onyx">
            Welcome back.
          </h2>

          <p className="text-gray-500 mt-3 mb-8">
            Sign in to your SOLEVE admin account.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-lg"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="Enter your email"
                  required
                  className="w-full bg-white border border-gray-200 rounded-lg pl-12 pr-4 py-4 text-sm outline-none focus:border-mocha transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium mb-2"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="admin-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter your password"
                  required
                  className="w-full bg-white border border-gray-200 rounded-lg pl-12 pr-12 py-4 text-sm outline-none focus:border-mocha transition-colors"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-onyx text-white rounded-lg py-4 flex items-center justify-center gap-3 text-sm font-medium hover:bg-mocha transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck size={15} />
            Secured by Firebase Authentication
          </div>

        </motion.div>
      </div>
    </div>
  );
}