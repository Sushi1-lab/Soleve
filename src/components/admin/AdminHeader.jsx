import {
  Menu,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const pageNames = {
  "/admin": "Overview",
  "/admin/products": "Products",
  "/admin/inventory": "Inventory",
  "/admin/orders": "Orders",
  "/admin/customers": "Customers",
  "/admin/analytics": "Analytics",
  "/admin/reports": "Reports",
  "/admin/settings": "Settings",
};

export default function AdminHeader({
  onMenuClick,
}) {
  const { user, profile } = useAuth();

  const location = useLocation();

  const pageName =
    pageNames[location.pathname] || "Management";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200">

      <div className="h-20 px-5 md:px-8 flex items-center justify-between gap-4">

        {/* Left Section */}
        <div className="flex items-center gap-4">

          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={24} strokeWidth={1.5} />
          </button>

          <div className="flex items-center gap-2 text-sm">

            <span className="hidden sm:block text-gray-400">
              Management
            </span>

            <ChevronRight
              size={14}
              className="hidden sm:block text-gray-400"
            />

            <span className="font-medium text-onyx">
              {pageName}
            </span>

          </div>
        </div>

        {/* Administrator Profile */}
        <div className="flex items-center gap-3">

          <div className="hidden sm:block text-right">

            <p className="text-sm font-semibold text-onyx">
              {profile?.fullName ||
                user?.displayName ||
                "Administrator"}
            </p>

            <p className="text-xs text-gray-400">
              Store Administrator
            </p>

          </div>

          <div className="w-11 h-11 bg-sand rounded-full flex items-center justify-center">

            <ShieldCheck
              size={22}
              strokeWidth={1.5}
              className="text-mocha"
            />

          </div>

        </div>
      </div>

    </header>
  );
}