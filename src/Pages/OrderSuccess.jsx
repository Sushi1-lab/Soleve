import { useEffect, useState } from "react";

import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  CheckCircle2,
  ArrowRight,
  Package,
  Truck,
  Banknote,
  Copy,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { getOrder } from "../services/orderService";

function formatPrice(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(value) || 0);
}

export default function OrderSuccess() {
  const { orderId } = useParams();

  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;

    let active = true;

    setLoading(true);
    setError("");
    setOrder(null);

    getOrder(orderId)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        console.error(err);

        if (active) {
          setError("Unable to retrieve your order.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, user]);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle className="animate-spin text-mocha" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-mocha"
        />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center">

        <AlertTriangle size={36} className="text-mocha" />

        <h1 className="text-2xl font-bold">
          Order unavailable
        </h1>

        <p className="text-sm text-gray-500">
          {error || "Order not found."}
        </p>

        <Link
          to="/shop"
          className="bg-onyx text-white px-6 py-3 rounded-lg text-sm"
        >
          Return to Shop
        </Link>

      </div>
    );
  }

  return (
    <section className="bg-ivory min-h-screen px-6 py-16 md:py-24">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >

        {/* Success Header */}

        <div className="text-center mb-10">

          <div className="w-24 h-24 bg-sand rounded-full flex items-center justify-center mx-auto mb-7">

            <CheckCircle2
              size={48}
              strokeWidth={1.4}
              className="text-mocha"
            />

          </div>

          <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-4">
            Order Received
          </p>

          <h1 className="text-4xl md:text-5xl font-bold text-onyx">
            Good things are coming.
          </h1>

          <p className="text-sm text-gray-500 mt-5 leading-relaxed">
            Thank you for shopping with SOLEVE.
            Your order has been received and is awaiting
            confirmation.
          </p>

        </div>

        {/* Order Details */}

        <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6">

          <div className="flex justify-between items-center gap-4">

            <div>

              <p className="text-xs text-gray-400 mb-2">
                Order Reference
              </p>

              <p className="font-semibold text-sm break-all">
                {order.id}
              </p>

            </div>

            <button
              type="button"
              onClick={copyReference}
              className="flex items-center gap-2 border border-gray-200 px-3 py-2 rounded-lg text-xs"
            >
              <Copy size={15} />
              {copied ? "Copied" : "Copy"}
            </button>

          </div>

          <div className="border-t border-gray-100 pt-5 flex justify-between items-center">

            <span className="text-sm text-gray-500">
              Order Status
            </span>

            <span className="bg-sand text-mocha text-xs px-3 py-1.5 rounded-full">
              {order.orderStatus}
            </span>

          </div>

          {/* Products */}

          <div className="border-t border-gray-100 pt-6">

            <h2 className="flex items-center gap-2 font-semibold mb-5">

              <Package size={19} className="text-mocha" />

              Your Order

            </h2>

            <div className="space-y-5">

              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center gap-4"
                >

                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 rounded-lg object-cover bg-sand"
                  />

                  <div className="flex-1">

                    <p className="text-sm font-semibold">
                      {item.name}
                    </p>

                    <p className="text-xs text-gray-500 mt-2">
                      Size {item.size} · Qty {item.quantity}
                    </p>

                  </div>

                  <p className="text-sm font-semibold">
                    {formatPrice(item.lineTotal)}
                  </p>

                </div>
              ))}

            </div>

          </div>

          {/* Shipping */}

          <div className="border-t border-gray-100 pt-6">

            <h2 className="flex items-center gap-2 font-semibold mb-4">

              <Truck size={19} className="text-mocha" />

              Shipping Information

            </h2>

            <div className="text-sm text-gray-500 leading-relaxed">

              <p className="font-medium text-onyx">
                {order.customerName}
              </p>

              <p>{order.phone}</p>

              <p className="mt-2">
                {order.shippingAddress.street},{" "}
                {order.shippingAddress.barangay}
              </p>

              <p>
                {order.shippingAddress.city},{" "}
                {order.shippingAddress.province}{" "}
                {order.shippingAddress.postalCode}
              </p>

              <p>Philippines</p>

            </div>

          </div>

          {/* Payment */}

          <div className="border-t border-gray-100 pt-6">

            <h2 className="flex items-center gap-2 font-semibold mb-4">

              <Banknote size={19} className="text-mocha" />

              Payment Information

            </h2>

            <div className="flex justify-between text-sm">

              <span className="text-gray-500">
                Payment Method
              </span>

              <span>Cash on Delivery</span>

            </div>

            <div className="flex justify-between text-sm mt-3">

              <span className="text-gray-500">
                Payment Status
              </span>

              <span>{order.paymentStatus}</span>

            </div>

          </div>

          {/* Totals */}

          <div className="border-t border-gray-100 pt-6 space-y-4">

            <div className="flex justify-between text-sm">

              <span className="text-gray-500">
                Subtotal
              </span>

              <span>
                {formatPrice(
                  order.subtotal ?? order.estimatedSubtotal
                )}
              </span>

            </div>

            <div className="flex justify-between text-sm">

              <span className="text-gray-500">
                Shipping Fee
              </span>

              <span>
                {formatPrice(
                  order.shippingFee ?? order.estimatedShippingFee
                )}
              </span>

            </div>

            <div className="border-t border-gray-200 pt-5 flex justify-between items-center">

              <span className="font-semibold">
                {order.inventoryDeducted
                  ? "Total Amount"
                  : "Estimated Total"}
              </span>

              <span className="text-2xl font-bold">
                {formatPrice(
                  order.totalAmount ?? order.estimatedTotal
                )}
              </span>

            </div>

          </div>

        </div>

        <div className="mt-6 bg-sand rounded-xl p-5 text-sm text-mocha leading-relaxed">

          Your order is subject to stock availability and
          administrator confirmation. Please prepare your
          payment once your order is confirmed for delivery.

        </div>

        <Link
          to="/shop"
          className="w-full flex justify-center items-center gap-3 bg-onyx text-white py-4 rounded-lg mt-7 text-sm hover:bg-mocha transition-colors"
        >
          Continue Shopping
          <ArrowRight size={17} />
        </Link>

        <p className="text-center text-xs text-gray-400 mt-10 tracking-widest uppercase">
          Good days start from the sole.
        </p>

      </motion.div>

    </section>
  );
}