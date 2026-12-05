import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  UserRound,
  Mail,
  Package,
  ShoppingBag,
  ArrowRight,
  LayoutDashboard,
  LogOut,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Account() {
  const navigate = useNavigate();

  const {
    user,
    profile,
    loading,
    isAdmin,
    logout,
  } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">

        <LoaderCircle
          size={32}
          className="animate-spin text-mocha"
        />

      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const fullName =
    profile?.fullName ||
    user.displayName ||
    "SOLEVE Customer";

  async function handleLogout() {
    try {
      await logout();

      navigate("/", {
        replace: true,
      });

    } catch (error) {
      console.error(error);

      window.alert(
        "Unable to sign out. Please try again."
      );
    }
  }

  const accountLinks = [
    {
      title: "My Orders",
      description:
        "View your purchase history and track your deliveries.",
      icon: Package,
      path: "/account/orders",
    },
    {
      title: "Continue Shopping",
      description:
        "Discover more of your everyday essentials.",
      icon: ShoppingBag,
      path: "/shop",
    },
  ];

  if (isAdmin) {
    accountLinks.push({
      title: "Admin Dashboard",
      description:
        "Manage products, inventory and customer orders.",
      icon: LayoutDashboard,
      path: "/admin",
    });
  }

  return (
    <section className="min-h-screen bg-ivory px-5 md:px-10 py-12 md:py-20">

      <div className="max-w-5xl mx-auto">

        <div className="flex items-center gap-2 text-xs text-gray-500 mb-8">

          <Link
            to="/"
            className="hover:text-onyx"
          >
            Home
          </Link>

          <span>/</span>

          <span className="text-onyx font-medium">
            My Account
          </span>

        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >

          <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-3">
            Your Personal Space
          </p>

          <h1 className="text-4xl md:text-5xl font-bold text-onyx">
            My Account.
          </h1>

          <p className="text-sm text-gray-500 mt-4">
            Manage your SOLEVE experience in one place.
          </p>

        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* PROFILE CARD */}

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-7"
          >

            <div className="w-20 h-20 rounded-full bg-sand flex items-center justify-center mb-6">

              <UserRound
                size={36}
                strokeWidth={1.4}
                className="text-mocha"
              />

            </div>

            <h2 className="text-xl font-bold text-onyx break-words">

              {fullName}

            </h2>

            <p className="text-xs text-mocha mt-2">
              {isAdmin ? "Administrator" : "SOLEVE Member"}
            </p>

            <div className="border-t border-gray-100 mt-6 pt-6 space-y-5">

              <div className="flex items-center gap-3">

                <UserRound
                  size={18}
                  className="text-mocha"
                />

                <div>

                  <p className="text-[10px] text-gray-400">
                    Full Name
                  </p>

                  <p className="text-sm mt-1">

                    {fullName}

                  </p>

                </div>

              </div>

              <div className="flex items-center gap-3">

                <Mail
                  size={18}
                  className="text-mocha shrink-0"
                />

                <div className="min-w-0">

                  <p className="text-[10px] text-gray-400">
                    Email Address
                  </p>

                  <p className="text-sm mt-1 break-all">

                    {user.email}

                  </p>

                </div>

              </div>

              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={18}
                  className="text-mocha"
                />

                <div>

                  <p className="text-[10px] text-gray-400">
                    Account Type
                  </p>

                  <p className="text-sm mt-1">

                    {isAdmin
                      ? "Administrator"
                      : "Customer"}

                  </p>

                </div>

              </div>

            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3.5 text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 mt-8"
            >

              <LogOut size={17} />

              Sign Out

            </button>

          </motion.div>

          {/* ACCOUNT SHORTCUTS */}

          <div className="lg:col-span-7 space-y-4">

            {accountLinks.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >

                  <Link
                    to={item.path}
                    className="group flex items-center gap-4 bg-white border border-gray-200 rounded-2xl p-5 md:p-7 hover:border-mocha transition-colors"
                  >

                    <div className="w-14 h-14 rounded-xl bg-sand flex items-center justify-center shrink-0">

                      <Icon
                        size={25}
                        className="text-mocha"
                      />

                    </div>

                    <div className="flex-1">

                      <h3 className="text-base font-semibold text-onyx">

                        {item.title}

                      </h3>

                      <p className="text-xs text-gray-500 mt-2 leading-relaxed">

                        {item.description}

                      </p>

                    </div>

                    <ArrowRight
                      size={19}
                      className="text-mocha group-hover:translate-x-1 transition-transform"
                    />

                  </Link>

                </motion.div>
              );
            })}

          </div>

        </div>

        <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-400 mt-14">
          Good days start from the sole.
        </p>

      </div>

    </section>
  );
}