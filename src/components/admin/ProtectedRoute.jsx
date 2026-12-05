import {
  Navigate,
  Outlet,
  Link,
} from "react-router-dom";

import {
  LoaderCircle,
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute() {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-4">

        <LoaderCircle
          size={32}
          className="animate-spin text-mocha"
        />

        <p className="text-sm text-gray-500">
          Verifying your session...
        </p>

      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">

        <div className="max-w-md text-center">

          <ShieldAlert
            size={48}
            className="mx-auto text-mocha mb-6"
          />

          <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-4">
            Restricted Access
          </p>

          <h1 className="text-4xl font-bold text-onyx">
            Access Denied.
          </h1>

          <p className="text-gray-500 mt-4">
            Your account does not have permission
            to access the SOLEVE admin dashboard.
          </p>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-3 bg-onyx text-white px-6 py-4 text-sm"
          >
            <ArrowLeft size={16} />
            Back to Store
          </Link>

        </div>
      </div>
    );
  }

  return <Outlet />;
}