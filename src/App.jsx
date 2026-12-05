import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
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
import { AuthProvider } from "./context/AuthContext";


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

        <Routes>

          {/* Customer Store */}

          <Route element={<StoreLayout />}>

            <Route
              path="/"
              element={<Home />}
            />
<Route path="/account/orders" element={<MyOrders />} />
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
<Route path="orders" element={<AdminOrders />} />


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

      </AuthProvider>

    </BrowserRouter>
  );
}