import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
  useLocation,
} from "react-router-dom";

// Store Components

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import AdminOrders from "./Pages/admin/AdminOrders";
import MyOrders from "./Pages/MyOrders";

// Store Pages

import Home from "./Pages/Home";
import Shop from "./Pages/Shop";
import ProductDetails from "./Pages/ProductDetails";
import Checkout from "./Pages/Checkout";
import OrderSuccess from "./Pages/OrderSuccess";
import Maintenance from "./Pages/Maintenance";

// Authentication Pages

import Login from "./Pages/Login";
import Register from "./Pages/Registers";
import Account from "./Pages/Account";

// Admin Components

import ProtectedRoute from "./components/admin/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";

// Admin Pages

import AdminDashboard from "./Pages/admin/AdminDashboard";
import AdminProducts from "./Pages/admin/AdminProducts";
import AdminInventory from "./Pages/admin/AdminInventory";

// Context Providers

import { CartProvider } from "./context/CartContext";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import {
  MaintenanceProvider,
  useMaintenance,
} from "./context/MaintenanceContext";


// Maintenance Protection

function MaintenanceGuard() {
  const location = useLocation();

  const {
    isAdmin,
    loading: authLoading,
  } = useAuth();

  const {
    maintenance,
    loading: maintenanceLoading,
    error,
  } = useMaintenance();

  // Keep login accessible so the admin
  // can always sign in during maintenance.

  if (location.pathname === "/login") {
    return <Outlet />;
  }

  if (authLoading || maintenanceLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">

        <div className="flex flex-col items-center gap-5">

          <img
            src="/logo/soleve-text-logo.png"
            alt="SOLEVE"
            className="w-[180px] h-auto mix-blend-multiply"
          />

          <div className="h-6 w-6 rounded-full border-2 border-stone-300 border-t-onyx animate-spin" />

        </div>

      </div>
    );
  }

  // Administrators can access the store
  // even when maintenance is enabled.

  if (isAdmin) {
    return <Outlet />;
  }

  // Restrict public access during maintenance
  // or when the store status cannot be retrieved.

  if (maintenance.enabled || error) {
    return <Maintenance />;
  }

  return <Outlet />;
}


// Store Layout

function StoreLayout() {
  return (
    <CartProvider>

      <div className="min-h-screen flex flex-col bg-ivory">

        <Navbar />

        <main className="flex-1">

          <Outlet />

        </main>

        <Footer />

        <CartDrawer />

      </div>

    </CartProvider>
  );
}


// Main Application

export default function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <MaintenanceProvider>

          <Routes>

            {/* Maintenance Protected Store */}

            <Route element={<MaintenanceGuard />}>

              <Route element={<StoreLayout />}>

                <Route
                  path="/"
                  element={<Home />}
                />

                <Route
                  path="/account/orders"
                  element={<MyOrders />}
                />

                <Route
                  path="/shop"
                  element={<Shop />}
                />

                <Route
                  path="/product/:id"
                  element={<ProductDetails />}
                />

                <Route
                  path="/checkout"
                  element={<Checkout />}
                />

                <Route
                  path="/order-success/:orderId"
                  element={<OrderSuccess />}
                />

                <Route
                  path="/login"
                  element={<Login />}
                />

                <Route
                  path="/register"
                  element={<Register />}
                />

                <Route
                  path="/account"
                  element={<Account />}
                />

              </Route>

            </Route>


            {/* Admin Login Redirect */}

            <Route
              path="/admin/login"
              element={
                <Navigate
                  to="/login"
                  replace
                />
              }
            />


            {/* Protected Admin Routes */}

            <Route element={<ProtectedRoute />}>

              <Route
                path="/admin"
                element={<AdminLayout />}
              >

                <Route
                  path="orders"
                  element={<AdminOrders />}
                />

                <Route
                  index
                  element={<AdminDashboard />}
                />

                <Route
                  path="products"
                  element={<AdminProducts />}
                />

                <Route
                  path="inventory"
                  element={<AdminInventory />}
                />

              </Route>

            </Route>


            {/* Invalid Route Redirect */}

            <Route
              path="*"
              element={
                <Navigate
                  to="/"
                  replace
                />
              }
            />

          </Routes>

        </MaintenanceProvider>

      </AuthProvider>

    </BrowserRouter>
  );
}