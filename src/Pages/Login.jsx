import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

export default function Login() {
  const {
    user,
    loading,
    login,
    resetPassword,
  } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.code === "auth/too-many-requests"
          ? "Too many attempts. Please try again later."
          : "Unable to sign in. Check your email and password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword() {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    try {
      await resetPassword(email.trim());

      setMessage(
        "If an account exists, a password reset email will be sent."
      );
    } catch (err) {
      setError(
        "Unable to send reset email. Please try again."
      );
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle
          className="animate-spin text-mocha"
          size={30}
        />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-[85vh] grid lg:grid-cols-2 bg-ivory">

      {/* Brand Panel */}
      <div className="hidden lg:flex relative bg-onyx overflow-hidden">

        <img
          src="/images/Products/Deuces-Soleve.jpg"
          alt="SOLEVE socks"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 p-16 flex flex-col justify-end text-white">

          <p className="text-xs uppercase tracking-[0.3em] mb-5">
            The Everyday Edit
          </p>

          <h1 className="text-6xl font-bold leading-tight">
            Good days start
            <br />
            from the sole.
          </h1>

          <p className="mt-6 text-white/70">
            Comfort, Elevated.
          </p>

        </div>
      </div>

      {/* Login Form */}
      <div className="flex items-center justify-center px-6 py-16">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-gray-500 mb-10 hover:text-onyx"
          >
            <ArrowLeft size={16} />
            Back to store
          </Link>

          <Logo variant="full" />

          <p className="text-xs uppercase tracking-[0.25em] text-mocha mt-10 mb-3">
            Your SOLEVE Account
          </p>

          <h2 className="text-4xl font-bold text-onyx">
            Welcome back.
          </h2>

          <p className="text-gray-500 mt-3 mb-8">
            Sign in to continue your SOLEVE experience.
          </p>

          {error && (
            <div role="alert" className="bg-red-50 text-red-700 p-4 text-sm mb-5">
              {error}
            </div>
          )}

          {message && (
            <div role="status" className="bg-green-50 text-green-700 p-4 text-sm mb-5">
              {message}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  className="w-full border border-gray-200 bg-white py-4 pl-12 pr-4 outline-none focus:border-mocha"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full border border-gray-200 bg-white py-4 pl-12 pr-12 outline-none focus:border-mocha"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={handleResetPassword}
                className="text-sm text-mocha hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-onyx text-white py-4 flex items-center justify-center gap-3 hover:bg-mocha transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            New to SOLEVE?{" "}
            <Link
              to="/register"
              className="font-semibold text-onyx hover:text-mocha"
            >
              Create an account
            </Link>
          </p>

        </motion.div>
      </div>
    </div>
  );
}