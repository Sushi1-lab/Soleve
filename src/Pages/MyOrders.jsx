import FeedbackModal from "../components/FeedbackModal";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Package,
  ShoppingBag,
  Search,
  Clock3,
  CheckCircle2,
  Truck,
  XCircle,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  MapPin,
  Banknote,
  Copy,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Box,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  subscribeToCustomerOrders,
} from "../services/orderService";

const ORDER_STAGES = [
  { label: "Pending", icon: Clock3 },
  { label: "Confirmed", icon: ClipboardCheck },
  { label: "Preparing", icon: Box },
  { label: "Shipped", icon: Truck },
  { label: "Delivered", icon: CheckCircle2 },
];

const FILTERS = [
  "All Orders",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const STATUS_COLORS = {
  Pending: "bg-amber-50 text-amber-700",
  Confirmed: "bg-blue-50 text-blue-700",
  Preparing: "bg-purple-50 text-purple-700",
  Shipped: "bg-indigo-50 text-indigo-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700",
};

const STATUS_MESSAGES = {
  Pending:
    "Your order has been received and is awaiting confirmation.",
  Confirmed:
    "Your order has been confirmed. Thank you for shopping with SOLEVE!",
  Preparing:
    "We're preparing your everyday essentials for delivery.",
  Shipped:
    "Good things are on their way! Your order has been shipped.",
  Delivered:
    "Your order has been delivered. Enjoy your SOLEVE essentials!",
  Cancelled:
    "Your order has been cancelled.",
};

function formatPrice(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(value) || 0);
}

function formatDate(timestamp) {
  if (!timestamp) return "—";

  const date = timestamp.toDate
    ? timestamp.toDate()
    : new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function StatusBadge({ status }) {
  return (
    <span
      className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
        STATUS_COLORS[status] ||
        "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

// ORDER TRACKING TIMELINE

function OrderTimeline({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="flex items-center gap-3 bg-red-50 text-red-600 rounded-xl p-4">

        <XCircle size={22} />

        <p className="text-sm">
          This order has been cancelled.
        </p>

      </div>
    );
  }

  const currentIndex = ORDER_STAGES.findIndex(
    (stage) => stage.label === status
  );

  return (
    <div className="py-4">

      <div className="relative grid grid-cols-5">

        <div className="absolute top-5 left-[10%] right-[10%] h-[2px] bg-gray-200">

          <div
            className="h-full bg-mocha transition-all duration-500"
            style={{
              width: `${
                Math.max(currentIndex, 0) * 25
              }%`,
            }}
          />

        </div>

        {ORDER_STAGES.map((stage, index) => {
          const Icon = stage.icon;

          const completed = index < currentIndex;

          const current = index === currentIndex;

          const active = index <= currentIndex;

          return (
            <div
              key={stage.label}
              className="relative z-10 flex flex-col items-center text-center"
            >

              <div
                className={`w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-colors ${
                  active
                    ? "bg-mocha text-white"
                    : "bg-gray-100 text-gray-400"
                } ${
                  current
                    ? "ring-4 ring-mocha/15"
                    : ""
                }`}
              >

                {completed ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <Icon size={18} />
                )}

              </div>

              <p
                className={`text-[9px] md:text-xs mt-3 ${
                  active
                    ? "text-mocha font-medium"
                    : "text-gray-400"
                }`}
              >
                {stage.label}
              </p>

            </div>
          );
        })}

      </div>

    </div>
  );
}

// ORDER CARD

function OrderCard({ order, index }) {
  const [expanded, setExpanded] = useState(false);

  const [copied, setCopied] = useState(false);

  const items = Array.isArray(order.items)
    ? order.items
    : [];

  const address = order.shippingAddress || {};

  const total =
    order.totalAmount ??
    order.estimatedTotal ??
    0;

  const subtotal =
    order.subtotal ??
    order.estimatedSubtotal ??
    0;

  const shippingFee =
    order.shippingFee ??
    order.estimatedShippingFee ??
    0;

  async function copyTrackingNumber() {
    try {
      await navigator.clipboard.writeText(
        order.trackingNumber
      );

      setCopied(true);

    } catch {
      setCopied(false);
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.05, 0.3),
      }}
      className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
    >

      {/* ORDER HEADER */}

      <div className="p-5 md:p-7 border-b border-gray-100 flex flex-wrap justify-between items-start gap-4">

        <div className="min-w-0">

          <p className="text-[10px] uppercase tracking-widest text-mocha mb-2">
            Order Reference
          </p>

          <h3
            title={order.id}
            className="text-sm md:text-base font-semibold text-onyx break-all"
          >
            {order.id}
          </h3>

          <p className="text-xs text-gray-400 mt-2">
            {formatDate(order.createdAt)}
          </p>

        </div>

        <StatusBadge status={order.orderStatus} />

      </div>

      <div className="p-5 md:p-7 space-y-6">

        {/* PRODUCTS */}

        <div className="space-y-5">

          {items.map((item, itemIndex) => {
            if (!item || typeof item !== "object") {
              return (
                <p
                  key={itemIndex}
                  className="text-xs text-gray-500"
                >
                  Product information unavailable.
                </p>
              );
            }

            return (
              <div
                key={itemIndex}
                className="flex items-center gap-4"
              >

                <img
                  src={
                    typeof item.image === "string"
                      ? item.image
                      : undefined
                  }
                  alt={
                    typeof item.name === "string"
                      ? item.name
                      : "Product"
                  }
                  className="w-16 h-20 md:w-20 md:h-24 object-cover rounded-xl bg-sand"
                />

                <div className="flex-1 min-w-0">

                  <p className="text-[10px] uppercase tracking-wider text-mocha mb-1">

                    {typeof item.collection === "string"
                      ? item.collection
                      : "SOLEVE"}

                  </p>

                  <h4 className="text-sm font-semibold text-onyx">

                    {typeof item.name === "string"
                      ? item.name
                      : "Product"}

                  </h4>

                  <p className="text-xs text-gray-500 mt-2">

                    Size: {String(item.size || "—")}

                    {" · "}

                    Qty: {String(item.quantity || 0)}

                  </p>

                  <p className="text-xs text-gray-400 mt-1">

                    {formatPrice(item.price)} each

                  </p>

                </div>

                <p className="text-sm font-semibold text-onyx whitespace-nowrap">

                  {formatPrice(item.lineTotal)}

                </p>

              </div>
            );
          })}

        </div>

        {/* TRACKING */}

        <div className="border-t border-gray-100 pt-6">

          <h4 className="flex items-center gap-2 text-sm font-semibold text-onyx mb-4">

            <Truck
              size={19}
              className="text-mocha"
            />

            Track Your Order

          </h4>

          <OrderTimeline status={order.orderStatus} />

          <div className="bg-sand/30 rounded-xl p-4 mt-3">

            <p className="text-xs text-mocha leading-relaxed">

              {STATUS_MESSAGES[order.orderStatus] ||
                "Your order status is being updated."}

            </p>

          </div>

        </div>

        {/* COURIER TRACKING NUMBER */}

        {order.trackingNumber && (

          <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-3">

            <div className="min-w-0">

              <p className="text-xs text-gray-400 mb-2">
                Courier Tracking Number
              </p>

              <p className="text-sm font-semibold break-all">
                {order.trackingNumber}
              </p>

            </div>

            <button
              type="button"
              onClick={copyTrackingNumber}
              className="flex items-center gap-2 text-xs border border-gray-200 rounded-lg px-3 py-2"
            >

              <Copy size={15} />

              {copied ? "Copied" : "Copy"}

            </button>

          </div>

        )}

        {/* CANCELLATION REASON */}

        {order.orderStatus === "Cancelled" &&
          order.cancellationReason && (

            <div className="bg-red-50 text-red-700 rounded-xl p-4">

              <p className="text-xs font-semibold mb-2">
                Cancellation Reason
              </p>

              <p className="text-xs leading-relaxed">
                {order.cancellationReason}
              </p>

            </div>

        )}

        {/* PAYMENT INFORMATION */}

        <div className="border-t border-gray-100 pt-5 space-y-4">

          <div className="flex justify-between items-center gap-3 text-sm">

            <span className="text-gray-500">
              Payment Method
            </span>

            <span className="flex items-center gap-2 font-medium">

              <Banknote
                size={17}
                className="text-mocha"
              />

              {order.paymentMethod === "cod"
                ? "Cash on Delivery"
                : order.paymentMethod === "gcash"
                ? "GCash"
                : "Unknown"}

            </span>

          </div>

          <div className="flex justify-between items-center text-sm">

            <span className="text-gray-500">
              Payment Status
            </span>

            <span
              className={`text-xs px-3 py-1.5 rounded-full ${
                order.paymentStatus === "Paid"
                  ? "bg-green-50 text-green-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {order.paymentStatus || "Unpaid"}
            </span>

          </div>

        </div>

        {/* EXPANDABLE ORDER DETAILS */}

        {expanded && (

          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5 border-t border-gray-100 pt-6"
          >

            <div>

              <h4 className="flex items-center gap-2 text-sm font-semibold mb-4">

                <MapPin
                  size={18}
                  className="text-mocha"
                />

                Shipping Information

              </h4>

              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-500 leading-relaxed">

                <p className="font-medium text-onyx">
                  {order.customerName}
                </p>

                <p>{order.phone}</p>

                <p className="break-all">
                  {order.email}
                </p>

                <p className="mt-3">
                  {address.street}
                </p>

                <p>{address.barangay}</p>

                <p>
                  {address.city}, {address.province}
                </p>

                <p>
                  {address.postalCode}{" "}
                  {address.country}
                </p>

                {address.notes && (

                  <p className="mt-3 text-xs">

                    Delivery Notes: {address.notes}

                  </p>

                )}

              </div>

            </div>

            <div className="space-y-3">

              <h4 className="text-sm font-semibold">
                Price Breakdown
              </h4>

              <div className="flex justify-between text-sm">

                <span className="text-gray-500">
                  Subtotal
                </span>

                <span>
                  {formatPrice(subtotal)}
                </span>

              </div>

              <div className="flex justify-between text-sm">

                <span className="text-gray-500">
                  Shipping Fee
                </span>

                <span>
                  {formatPrice(shippingFee)}
                </span>

              </div>

            </div>

            <div className="space-y-3">

              <h4 className="text-sm font-semibold">
                Order Activity
              </h4>

              {[
                ["Order Placed", order.createdAt],
                ["Confirmed", order.confirmedAt],
                ["Preparing", order.preparingAt],
                ["Shipped", order.shippedAt],
                ["Delivered", order.deliveredAt],
                ["Payment Verified", order.paidAt],
                ["Cancelled", order.cancelledAt],
              ]
                .filter((entry) => entry[1])
                .map(([label, timestamp]) => (

                  <div
                    key={label}
                    className="flex justify-between gap-4 text-xs"
                  >

                    <span className="text-gray-500">
                      {label}
                    </span>

                    <span className="text-right">
                      {formatDate(timestamp)}
                    </span>

                  </div>

                ))}

            </div>

          </motion.div>

        )}

        {order.orderStatus === "Delivered" && <FeedbackModal order={order} />}

        {/* TOTAL AMOUNT */}

        <div className="border-t border-gray-100 pt-5 flex justify-between items-center">

          <div>

            <p className="text-sm font-semibold">

              {order.inventoryDeducted
                ? "Total Amount"
                : "Estimated Total"}

            </p>

            <p className="text-[10px] text-gray-400 mt-1">
              Including shipping fee
            </p>

          </div>

          <p className="text-2xl font-bold text-onyx">

            {formatPrice(total)}

          </p>

        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="w-full flex justify-center items-center gap-2 border border-gray-200 rounded-xl py-3.5 text-sm font-medium hover:bg-sand/30 transition-colors"
        >

          {expanded
            ? "Hide Order Details"
            : "View Order Details"}

          {expanded ? (
            <ChevronUp size={17} />
          ) : (
            <ChevronDown size={17} />
          )}

        </button>

      </div>

    </motion.article>
  );
}

// MAIN MY ORDERS PAGE

export default function MyOrders() {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  if (authLoading) {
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

  return (
    <MyOrdersContent
      key={user.uid}
      user={user}
    />
  );
}

function MyOrdersContent({ user }) {
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [filter, setFilter] = useState("All Orders");

  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToCustomerOrders(
      user.uid,

      (data) => {
        setOrders(data);
        setLoading(false);
        setError("");
      },

      (err) => {
        console.error(err);

        setError(
          "Unable to retrieve your orders. Please try again later."
        );

        setLoading(false);
      }
    );

    return unsubscribe;

  }, [user.uid]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesFilter =
        filter === "All Orders" ||
        (
          filter === "Processing" &&
          ["Confirmed", "Preparing"].includes(
            order.orderStatus
          )
        ) ||
        order.orderStatus === filter;

      const items = Array.isArray(order.items)
        ? order.items
        : [];

      const matchesSearch =
        order.id.toLowerCase().includes(term) ||
        items.some((item) =>
          String(item?.name || "")
            .toLowerCase()
            .includes(term)
        );

      return matchesFilter && matchesSearch;
    });

  }, [orders, filter, search]);

  return (
    <section className="min-h-screen bg-ivory px-5 md:px-10 py-12 md:py-20">

      <div className="max-w-5xl mx-auto">

        {/* BREADCRUMB */}

        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-8">

          <Link
            to="/"
            className="hover:text-onyx"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            to="/account"
            className="hover:text-onyx"
          >
            My Account
          </Link>

          <span>/</span>

          <span className="font-medium text-onyx">
            My Orders
          </span>

        </div>

        {/* PAGE HEADER */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9"
        >

          <div>

            <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-3">
              Your SOLEVE Journey
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-onyx">
              My Orders.
            </h1>

            <p className="text-sm text-gray-500 mt-4">
              Track your purchases and everyday essentials.
            </p>

          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-mocha"
          >

            Continue Shopping

            <ArrowRight size={17} />

          </Link>

        </motion.div>

        {/* ORDER STATISTICS */}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">

          {[
            {
              label: "Total Orders",
              value: orders.length,
              icon: ShoppingBag,
            },
            {
              label: "Pending",
              value: orders.filter(
                (o) => o.orderStatus === "Pending"
              ).length,
              icon: Clock3,
            },
            {
              label: "In Progress",
              value: orders.filter(
                (o) =>
                  ["Confirmed", "Preparing", "Shipped"]
                    .includes(o.orderStatus)
              ).length,
              icon: Truck,
            },
            {
              label: "Delivered",
              value: orders.filter(
                (o) => o.orderStatus === "Delivered"
              ).length,
              icon: CheckCircle2,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="bg-white border border-gray-200 rounded-xl p-4 md:p-5"
              >

                <Icon
                  size={20}
                  className="text-mocha mb-4"
                />

                <p className="text-2xl font-bold text-onyx">

                  {stat.value}

                </p>

                <p className="text-xs text-gray-500 mt-2">

                  {stat.label}

                </p>

              </div>
            );
          })}

        </div>

        {/* FILTERS AND SEARCH */}

        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-7 space-y-4">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order reference or product..."
              className="w-full border border-gray-200 rounded-lg pl-11 pr-4 py-3 text-sm outline-none focus:border-mocha"
            />

          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">

            {FILTERS.map((item) => (

              <button
                type="button"
                key={item}
                onClick={() => setFilter(item)}
                className={`px-4 py-2.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                  filter === item
                    ? "bg-onyx text-white"
                    : "bg-gray-50 text-gray-500 hover:bg-sand"
                }`}
              >

                {item}

              </button>

            ))}

          </div>

        </div>

        {/* LOADING */}

        {loading ? (

          <div className="py-24 flex flex-col items-center gap-4">

            <LoaderCircle
              size={32}
              className="animate-spin text-mocha"
            />

            <p className="text-sm text-gray-400">
              Loading your orders...
            </p>

          </div>

        ) : error ? (

          <div className="bg-white border border-gray-200 rounded-2xl py-20 px-6 text-center">

            <AlertCircle
              size={38}
              className="text-red-500 mx-auto mb-5"
            />

            <h2 className="text-lg font-semibold">
              Unable to load orders
            </h2>

            <p className="text-sm text-gray-500 mt-3">
              {error}
            </p>

          </div>

        ) : filteredOrders.length === 0 ? (

          <div className="bg-white border border-gray-200 rounded-2xl py-20 px-6 text-center">

            <div className="w-24 h-24 rounded-full bg-sand flex items-center justify-center mx-auto mb-6">

              <Package
                size={40}
                strokeWidth={1.3}
                className="text-mocha"
              />

            </div>

            <h2 className="text-2xl font-bold text-onyx">

              {orders.length === 0
                ? "No orders yet."
                : "No matching orders."}

            </h2>

            <p className="text-sm text-gray-500 mt-4">

              {orders.length === 0
                ? "Your SOLEVE journey starts with your first order."
                : "Try changing your search or selected filter."}

            </p>

            {orders.length === 0 ? (

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 bg-onyx text-white rounded-lg px-7 py-3.5 mt-7 text-sm"
              >

                Explore Collection

                <ArrowRight size={17} />

              </Link>

            ) : (

              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All Orders");
                }}
                className="inline-flex bg-onyx text-white rounded-lg px-7 py-3.5 mt-7 text-sm"
              >

                Clear Filters

              </button>

            )}

          </div>

        ) : (

          <div className="space-y-6">

            <p className="text-xs text-gray-400">

              Showing {filteredOrders.length} of{" "}
              {orders.length} orders

            </p>

            {filteredOrders.map((order, index) => (

              <OrderCard
                key={order.id}
                order={order}
                index={index}
              />

            ))}

          </div>

        )}

        <Link
          to="/account"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-onyx mt-9"
        >

          <ArrowLeft size={17} />

          Back to My Account

        </Link>

        <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-400 mt-14">
          Good days start from the sole.
        </p>

      </div>

    </section>
  );
}