import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

export default function Register() {
  const { register, user, loading } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (!form.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register(
        form.fullName.trim(),
        form.email.trim(),
        form.password
      );

      navigate("/", { replace: true });
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/weak-password") {
        setError("Please choose a stronger password.");
      } else {
        setError(
          "Unable to complete registration. Please try signing in if your account was created."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !submitting) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle
          className="animate-spin text-mocha"
          size={30}
        />
      </div>
    );
  }

  if (user && !submitting) {
    return <Navigate to="/" replace />;
  }

  const inputClass =
    "w-full bg-white border border-gray-200 px-4 py-4 outline-none focus:border-mocha";

  return (
    <section className="min-h-[85vh] bg-ivory py-16 px-6">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto"
      >

        <Logo variant="full" />

        <p className="mt-10 mb-3 text-xs uppercase tracking-[0.25em] text-mocha">
          Join SOLEVE
        </p>

        <h1 className="text-4xl font-bold text-onyx">
          Make yourself comfortable.
        </h1>

        <p className="mt-4 mb-8 text-gray-500">
          Create an account for a more personal shopping experience.
        </p>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 p-4 text-sm mb-5">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>
            <label htmlFor="fullName" className="block text-sm font-medium mb-2">
              Full Name
            </label>

            <input
              id="fullName"
              name="fullName"
              autoComplete="name"
              value={form.fullName}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="registerEmail" className="block text-sm font-medium mb-2">
              Email Address
            </label>

            <input
              id="registerEmail"
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="registerPassword" className="block text-sm font-medium mb-2">
              Password
            </label>

            <div className="relative">
              <input
                id="registerPassword"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
                placeholder="At least 8 characters"
                className={`${inputClass} pr-12`}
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

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Confirm your password"
              className={inputClass}
            />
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
                Create Account
                <ArrowRight size={18} />
              </>
            )}
          </button>

        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-onyx hover:text-mocha"
          >
            Sign In
          </Link>
        </p>

      </motion.div>
    </section>
  );
}