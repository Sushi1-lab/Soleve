
import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  ChartNoAxesCombined,
  FileSpreadsheet,
  Settings,
  Store,
  LogOut,
  X,
  MessageCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";

const navigation = [
  {
    label: "Overview",
    path: "/admin",
    icon: LayoutDashboard,
    ready: true,
  },
  {
    label: "Products",
    path: "/admin/products",
    icon: Package,
    ready: true,
  },
  {
    label: "Inventory",
    path: "/admin/inventory",
    icon: Boxes,
    ready: true,
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
    ready: true,
  },
  {
    label: "Messages",
    path: "/admin/messages",
    icon: MessageCircle,
    ready: true,
  },
  {
    label: "Customers",
    path: "/admin/customers",
    icon: Users,
    ready: false,
  },
  {
    label: "Analytics",
    path: "/admin/analytics",
    icon: ChartNoAxesCombined,
    ready: false,
  },
  {
    label: "Reports",
    path: "/admin/reports",
    icon: FileSpreadsheet,
    ready: false,
  },
  {
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
    ready: false,
  },
];

export default function AdminSidebar({
  isOpen,
  onClose,
}) {
  const navigate = useNavigate();

  const { logout } = useAuth();

  const { unread = 0 } = useChat();

  async function handleLogout() {
    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <>
      {/* MOBILE OVERLAY */}

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-onyx text-white z-50 flex flex-col transition-transform duration-300 ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* LOGO */}

        <div className="px-6 py-8 border-b border-white/10">
          <div className="flex items-center justify-between">
            <Link
              to="/admin"
              onClick={onClose}
              className="flex items-center gap-3"
            >
              <img
                src="/logo/soleve-icon-logo.png"
                alt="SOLEVE Icon"
                className="w-10 h-10 object-contain invert mix-blend-screen"
              />

              <img
                src="/logo/soleve-text-logo.png"
                alt="SOLEVE"
                className="w-28 object-contain invert mix-blend-screen"
              />
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden text-white/60"
            >
              <X size={21} />
            </button>
          </div>

          <p className="text-[9px] uppercase tracking-[0.3em] text-white/40 mt-5">
            Administration
          </p>
        </div>

        {/* NAVIGATION */}

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="text-[10px] uppercase tracking-widest text-white/30 px-3 mb-4">
            Management
          </p>

          <nav className="space-y-2">
            {navigation
              .filter((item) => item.ready)
              .map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/admin"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm transition-colors ${
                        isActive
                          ? "bg-mocha text-white"
                          : "text-white/60 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <Icon
                      size={19}
                      strokeWidth={1.7}
                      className="shrink-0"
                    />

                    <span>{item.label}</span>

                    {/* UNREAD MESSAGE COUNTER */}

                    {item.label === "Messages" &&
                      unread > 0 && (
                        <span
                          className="ml-auto min-w-[24px] h-6 px-2 rounded-full bg-white text-onyx text-[11px] font-semibold flex items-center justify-center"
                        >
                          {unread > 99
                            ? "99+"
                            : unread}
                        </span>
                      )}
                  </NavLink>
                );
              })}
          </nav>
        </div>

        {/* BOTTOM NAVIGATION */}

        <div className="border-t border-white/10 p-4 space-y-2">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/10"
          >
            <Store size={19} />

            View Store
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-white/60 hover:text-red-300 hover:bg-white/10"
          >
            <LogOut size={19} />

            Sign Out
          </button>

          <p className="text-[10px] text-white/25 text-center pt-4">
            SOLEVE Administration
          </p>
        </div>
      </aside>
    </>
  );
}
