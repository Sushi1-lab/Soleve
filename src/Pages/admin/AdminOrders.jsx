import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { motion } from "framer-motion";

import {
  ShoppingBag,
  Clock3,
  PackageCheck,
  Truck,
  Search,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  Mail,
  Banknote,
  Package,
  LoaderCircle,
  AlertCircle,
  ClipboardList,
  ArrowRight,
  UserRound,
  CreditCard,
  CircleDollarSign,
} from "lucide-react";

import {
  subscribeToAdminOrders,
  confirmOrder,
  rejectOrder,
  updateOrderStatus,
  verifyCODPayment,
  subscribeToPaymentReceipt,
  verifyQRPayment,
  rejectQRPayment,
} from "../../services/adminOrderService";

const STATUS_OPTIONS = [
  "All",
  "Pending",
  "Confirmed",
  "Preparing",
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

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getTotal(order) {
  return (
    order.totalAmount ??
    order.estimatedTotal ??
    0
  );
}

function paymentLabel(method) {
  return ({ cod: "Cash on Delivery", qrph: "QR Ph Payment", gcash: "GCash" })[method] || "Unknown";
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
        STATUS_COLORS[status] ||
        "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function PaymentBadge({ status }) {
  return (
    <span
      className={`inline-flex px-3 py-1.5 rounded-full text-[11px] font-medium ${
        status === "Paid"
          ? "bg-green-50 text-green-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {status || "Unpaid"}
    </span>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-2xl p-5"
    >
      <div className="flex justify-between items-start gap-3">

        <div>

          <p className="text-xs text-gray-500">
            {title}
          </p>

          <h3 className="text-3xl font-bold text-onyx mt-3">
            {value}
          </h3>

        </div>

        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}
        >
          <Icon size={21} />
        </div>

      </div>

      <p className="text-[11px] text-gray-400 mt-4">
        {description}
      </p>

    </motion.div>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="flex justify-between gap-4 text-sm">

      <span className="text-gray-500">
        {label}
      </span>

      <span className="text-onyx font-medium text-right break-all">
        {children}
      </span>

    </div>
  );
}

// ORDER DETAILS MODAL

function OrderDetailsModal({
  order,
  onClose,
}) {
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [action, setAction] = useState("");

  const [reason, setReason] = useState("");

  const [trackingNumber, setTrackingNumber] =
    useState(order.trackingNumber || "");

  const isQR = order.paymentMethod === "qrph";
  const [receipt, setReceipt] = useState(null);
  const [receiptLoading, setReceiptLoading] = useState(isQR);
  const [receiptError, setReceiptError] = useState("");
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!isQR) return;
    return subscribeToPaymentReceipt(order.id, (data) => {
      setReceipt(data);
      setReceiptLoading(false);
      setReceiptError(data ? "" : "Receipt not found.");
    }, (err) => {
      setReceipt(null);
      setReceiptLoading(false);
      setReceiptError(err.message);
    });
  }, [order.id, isQR]);
  const canReview = isQR && order.orderStatus === "Pending" && order.paymentStatus === "Awaiting Verification" && receipt?.status === "Awaiting Verification" && receipt?.customerId === order.customerId && receipt?.orderId === order.id && receipt?.amount === order.estimatedTotal;
  const canConfirm = order.paymentMethod === "cod" || (isQR && order.paymentStatus === "Paid" && receipt?.status === "Paid");
  const address = order.shippingAddress || {};

  const items = Array.isArray(order.items)
    ? order.items
    : [];

  const status = order.orderStatus;

  const nextStatus = {
    Confirmed: "Preparing",
    Preparing: "Shipped",
    Shipped: "Delivered",
  }[status];

  const nextLabel = {
    Confirmed: "Start Preparing",
    Preparing: "Mark as Shipped",
    Shipped: "Mark as Delivered",
  }[status];

  function selectAction(value) {
    setAction(value);
    setError("");
    setSuccess("");
  }

  async function executeAction() {
    if (busy) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      if (action === "confirm") {
        await confirmOrder(order.id);

        setSuccess(
          "Order confirmed. Inventory successfully deducted."
        );
      }

      if (action === "reject") {
        await rejectOrder(order.id, reason);

        setSuccess("Order successfully cancelled.");
      }

      if (action === "status") {
        await updateOrderStatus(
          order.id,
          nextStatus,
          trackingNumber
        );

        setSuccess(
          `Order status updated to ${nextStatus}.`
        );
      }

      if (action === "verifyQR") {
        await verifyQRPayment(order.id);
        setSuccess("QR payment verified successfully.");
      }
      if (action === "rejectQR") {
        await rejectQRPayment(order.id, reason);
        setSuccess("Payment rejected and order cancelled.");
      }
      if (action === "payment") {
        await verifyCODPayment(order.id);

        setSuccess("COD payment verified successfully.");
      }

      setAction("");

    } catch (err) {
      console.error(err);

      setError(
        err.message ||
        "Unable to process this order."
      );

    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => {
        if (!busy) onClose();
      }}
    >

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Order verification"
        className="bg-white w-full max-w-3xl max-h-[92vh] rounded-2xl overflow-y-auto shadow-2xl"
      >

        {/* MODAL HEADER */}

        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 p-6 flex justify-between items-start gap-4">

          <div className="min-w-0">

            <p className="text-[10px] uppercase tracking-[0.2em] text-mocha mb-2">
              Order Verification
            </p>

            <h2 className="text-xl font-bold text-onyx">
              Order Details
            </h2>

            <p className="text-xs text-gray-400 mt-2 break-all">
              {order.id}
            </p>

          </div>

          <button
            onClick={onClose}
            disabled={busy}
            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-40"
          >
            <X size={22} />
          </button>

        </div>

        <div className="p-6 space-y-6">

          {/* ORDER STATUS */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

            <div className="bg-gray-50 rounded-xl p-4">

              <p className="text-xs text-gray-500 mb-3">
                Order Status
              </p>

              <StatusBadge status={status} />

            </div>

            <div className="bg-gray-50 rounded-xl p-4">

              <p className="text-xs text-gray-500 mb-3">
                Payment Status
              </p>

              <PaymentBadge
                status={order.paymentStatus}
              />

            </div>

            <div className="bg-gray-50 rounded-xl p-4">

              <p className="text-xs text-gray-500 mb-3">
                Inventory
              </p>

              <span
                className={`text-xs font-medium ${
                  order.inventoryDeducted
                    ? "text-green-600"
                    : "text-amber-600"
                }`}
              >
                {order.inventoryDeducted
                  ? "Deducted"
                  : "Not Deducted"}
              </span>

            </div>

          </div>

          {/* CUSTOMER INFORMATION */}

          <div className="border border-gray-200 rounded-xl p-5">

            <h3 className="flex items-center gap-2 font-semibold text-onyx mb-5">

              <UserRound
                size={19}
                className="text-mocha"
              />

              Customer Information

            </h3>

            <div className="space-y-4 text-sm">

              <p className="font-semibold text-onyx">
                {order.customerName || "Unknown"}
              </p>

              <div className="flex items-center gap-3 text-gray-500 break-all">

                <Mail
                  size={16}
                  className="shrink-0"
                />

                {order.email || "—"}

              </div>

              <div className="flex items-center gap-3 text-gray-500">

                <Phone size={16} />

                {order.phone || "—"}

              </div>

            </div>

          </div>

          {/* SHIPPING ADDRESS */}

          <div className="border border-gray-200 rounded-xl p-5">

            <h3 className="flex items-center gap-2 font-semibold text-onyx mb-5">

              <MapPin
                size={19}
                className="text-mocha"
              />

              Shipping Address

            </h3>

            <div className="text-sm text-gray-500 leading-relaxed">

              <p>{address.street}</p>

              <p>{address.barangay}</p>

              <p>
                {address.city}, {address.province}
              </p>

              <p>
                {address.postalCode}{" "}
                {address.country}
              </p>

            </div>

            {address.notes && (

              <div className="mt-4 bg-gray-50 rounded-lg p-4">

                <p className="text-xs font-medium mb-2">
                  Delivery Notes
                </p>

                <p className="text-xs text-gray-500">
                  {address.notes}
                </p>

              </div>

            )}

          </div>

          {/* ORDERED PRODUCTS */}

          <div className="border border-gray-200 rounded-xl p-5">

            <h3 className="flex items-center gap-2 font-semibold text-onyx mb-6">

              <Package
                size={19}
                className="text-mocha"
              />

              Ordered Products

            </h3>

            <div className="space-y-5">

              {items.map((item, index) => {

                const validItem =
                  item &&
                  typeof item === "object" &&
                  !Array.isArray(item);

                if (!validItem) {
                  return (
                    <p
                      key={index}
                      className="text-sm text-red-600"
                    >
                      Invalid submitted order item.
                    </p>
                  );
                }

                return (
                  <div
                    key={index}
                    className="flex items-center gap-4"
                  >

                    <img
                      src={
                        typeof item.image === "string"
                          ? item.image
                          : undefined
                      }
                      alt=""
                      className="w-16 h-20 rounded-lg object-cover bg-gray-100"
                    />

                    <div className="flex-1 min-w-0">

                      <p className="text-sm font-semibold text-onyx">

                        {typeof item.name === "string"
                          ? item.name
                          : "Unknown product"}

                      </p>

                      <p className="text-xs text-gray-500 mt-2">

                        Size: {String(item.size || "—")}

                        {" · "}

                        Qty: {String(item.quantity || 0)}

                      </p>

                      <p className="text-xs text-gray-400 mt-1">

                        {formatPrice(item.price)} each

                      </p>

                    </div>

                    <p className="text-sm font-semibold">

                      {formatPrice(item.lineTotal)}

                    </p>

                  </div>
                );
              })}

            </div>

            {!order.inventoryDeducted && (

              <p className="mt-5 text-xs text-amber-700 bg-amber-50 p-3 rounded-lg">

                Product details and prices are customer-submitted
                estimates until verified during confirmation.

              </p>

            )}

          </div>

          {/* PAYMENT DETAILS */}

          <div className="border border-gray-200 rounded-xl p-5 space-y-4">

            <h3 className="flex items-center gap-2 font-semibold text-onyx mb-5">

              <CreditCard
                size={19}
                className="text-mocha"
              />

              Payment Details

            </h3>

            <DetailRow label="Payment Method">

              {paymentLabel(order.paymentMethod)}

            </DetailRow>

            <DetailRow label="Payment Status"><PaymentBadge status={order.paymentStatus} /></DetailRow>
            {isQR && <div className="space-y-4 rounded-xl bg-gray-50 p-4">
              {receiptLoading && <p className="text-sm">Loading receipt...</p>}
              {receiptError && <p role="alert" className="text-sm text-red-600">{receiptError}</p>}
              {receipt && <>
                <DetailRow label="Transaction Reference">{receipt.referenceNumber}</DetailRow>
                <button type="button" className="text-xs underline" onClick={async () => { try { await navigator.clipboard.writeText(receipt.referenceNumber); setSuccess("Reference copied."); } catch { setError("Unable to copy reference."); } }}>Copy reference</button>
                <DetailRow label="Submitted Amount">{formatPrice(receipt.amount)}</DetailRow>
                <DetailRow label="Receipt Status">{receipt.status}</DetailRow>
                {receipt.rejectionReason && <p className="text-sm text-red-600">{receipt.rejectionReason}</p>}
                {typeof receipt.receiptImage === "string" && receipt.receiptImage.startsWith("data:image/jpeg;base64,") && <button type="button" className="w-full" onClick={() => setExpanded(!expanded)}><img src={receipt.receiptImage} alt="Customer payment receipt" className={`mx-auto w-full object-contain rounded-lg ${expanded ? "" : "max-h-80"}`} /><span className="text-xs underline">{expanded ? "Reduce image" : "Enlarge receipt"}</span></button>}
                <p className="text-xs text-amber-700">Check the actual incoming transaction in your bank or wallet, including amount and reference. A receipt alone is not proof of payment.</p>
                {canReview && !action && <div className="grid grid-cols-2 gap-3">
                  <button disabled={busy} onClick={() => selectAction("rejectQR")} className="border border-red-200 text-red-600 rounded-xl py-3 text-sm">Reject Payment</button>
                  <button disabled={busy} onClick={() => selectAction("verifyQR")} className="bg-green-700 text-white rounded-xl py-3 text-sm">Verify Payment</button>
                </div>}
              </>}
            </div>}
            <DetailRow label="Subtotal">

              {formatPrice(
                order.subtotal ??
                order.estimatedSubtotal
              )}

            </DetailRow>

            <DetailRow label="Shipping Fee">

              {formatPrice(
                order.shippingFee ??
                order.estimatedShippingFee
              )}

            </DetailRow>

            <div className="border-t border-gray-100 pt-4 flex justify-between items-center">

              <span className="font-semibold">

                {order.inventoryDeducted
                  ? "Total Amount"
                  : "Estimated Total"}

              </span>

              <span className="text-2xl font-bold">

                {formatPrice(getTotal(order))}

              </span>

            </div>

          </div>

          {/* ORDER TIMELINE */}

          <div className="border border-gray-200 rounded-xl p-5 space-y-4">

            <h3 className="flex items-center gap-2 font-semibold text-onyx mb-5">

              <Clock3
                size={19}
                className="text-mocha"
              />

              Order Timeline

            </h3>

            <DetailRow label="Order Placed">
              {formatDate(order.createdAt)}
            </DetailRow>

            {order.confirmedAt && (

              <DetailRow label="Confirmed">
                {formatDate(order.confirmedAt)}
              </DetailRow>

            )}

            {order.preparingAt && (

              <DetailRow label="Preparing">
                {formatDate(order.preparingAt)}
              </DetailRow>

            )}

            {order.shippedAt && (

              <DetailRow label="Shipped">
                {formatDate(order.shippedAt)}
              </DetailRow>

            )}

            {order.deliveredAt && (

              <DetailRow label="Delivered">
                {formatDate(order.deliveredAt)}
              </DetailRow>

            )}

            {order.paidAt && (

              <DetailRow label="Payment Verified">
                {formatDate(order.paidAt)}
              </DetailRow>

            )}

            {order.trackingNumber && (

              <DetailRow label="Tracking Number">
                {order.trackingNumber}
              </DetailRow>

            )}

            {order.cancelledAt && (

              <DetailRow label="Cancelled">
                {formatDate(order.cancelledAt)}
              </DetailRow>

            )}

            {order.cancellationReason && (

              <div className="bg-red-50 text-red-600 rounded-lg p-4 text-xs">

                <p className="font-semibold mb-2">
                  Cancellation Reason
                </p>

                {order.cancellationReason}

              </div>

            )}

          </div>

          {/* ACTION BUTTONS */}

          {!action && (

            <div className="space-y-3">

              {status === "Pending" && (

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <button
                    disabled={busy || isQR}
                    onClick={() => selectAction("reject")}
                    className="border border-red-200 text-red-600 rounded-xl py-4 flex justify-center items-center gap-2 text-sm hover:bg-red-50"
                  >

                    <XCircle size={18} />

                    Reject Order

                  </button>

                  <button
                    disabled={busy || !canConfirm}
                    onClick={() => selectAction("confirm")}
                    className="bg-onyx text-white rounded-xl py-4 flex justify-center items-center gap-2 text-sm hover:bg-mocha disabled:opacity-40"
                  >

                    <CheckCircle2 size={18} />

                    Confirm Order

                  </button>

                </div>

              )}

              {nextStatus && (

                <button
                  disabled={busy}
                  onClick={() => selectAction("status")}
                  className="w-full bg-onyx text-white rounded-xl py-4 flex justify-center items-center gap-2 text-sm hover:bg-mocha"
                >

                  {nextLabel}

                  <ArrowRight size={17} />

                </button>

              )}

              {status === "Delivered" &&
                order.paymentStatus !== "Paid" &&
                order.paymentMethod === "cod" && (

                  <button
                    disabled={busy}
                    onClick={() => selectAction("payment")}
                    className="w-full bg-green-700 text-white rounded-xl py-4 flex justify-center items-center gap-2 text-sm hover:bg-green-800"
                  >

                    <Banknote size={18} />

                    Verify COD Payment

                  </button>

              )}

            </div>

          )}

          {/* CONFIRMATION SECTION */}

          {action && (

            <div className="border border-mocha/30 bg-sand/20 rounded-xl p-5 space-y-4">

              <h3 className="font-semibold text-onyx">

                {action === "verifyQR" && "Verify this QR payment?"}
                {action === "rejectQR" && "Reject payment and cancel order?"}
                {action === "confirm" &&
                  "Confirm this order?"}

                {action === "reject" &&
                  "Reject this order?"}

                {action === "status" &&
                  `Change status to ${nextStatus}?`}

                {action === "payment" &&
                  "Verify payment collection?"}

              </h3>

              {action === "confirm" && (

                <p className="text-xs text-gray-500 leading-relaxed">

                  Firebase will verify current product
                  prices and stock availability.
                  Inventory will be deducted automatically
                  only if all checks succeed.

                </p>

              )}

              {action === "verifyQR" && <p className="text-sm text-gray-600">Confirm only after checking actual funds received, the reference, and the full amount {formatPrice(getTotal(order))}.</p>}
              {(action === "reject" || action === "rejectQR") && (

                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter the reason for rejecting this order..."
                  rows={4}
                  maxLength={300}
                  disabled={busy}
                  className="w-full border border-gray-200 bg-white rounded-lg p-3 text-sm outline-none focus:border-mocha resize-none"
                />

              )}

              {action === "status" &&
                nextStatus === "Shipped" && (

                  <div className="space-y-2">

                    <label className="text-xs font-medium">
                      Courier Tracking Number (Optional)
                    </label>

                    <input
                      value={trackingNumber}
                      onChange={(e) =>
                        setTrackingNumber(e.target.value)
                      }
                      placeholder="Enter tracking number"
                      maxLength={100}
                      disabled={busy}
                      className="w-full border border-gray-200 bg-white rounded-lg p-3 text-sm outline-none focus:border-mocha"
                    />

                  </div>

              )}

              {action === "payment" && (

                <p className="text-xs text-gray-500 leading-relaxed">

                  Continue only if you have verified that
                  the courier or customer has successfully
                  paid the full COD amount of{" "}

                  <strong>
                    {formatPrice(getTotal(order))}
                  </strong>.

                </p>

              )}

              <div className="grid grid-cols-2 gap-3">

                <button
                  disabled={busy}
                  onClick={() => setAction("")}
                  className="border border-gray-200 bg-white rounded-lg py-3 text-sm"
                >
                  Go Back
                </button>

                <button
                  disabled={
                    busy ||
                    (
                      (action === "reject" || action === "rejectQR") &&
                      !reason.trim()
                    )
                  }
                  onClick={executeAction}
                  className={`rounded-lg py-3 text-sm text-white flex justify-center items-center gap-2 disabled:opacity-40 ${
                    action === "reject"
                      ? "bg-red-600"
                      : "bg-onyx"
                  }`}
                >

                  {busy ? (

                    <>

                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />

                      Processing...

                    </>

                  ) : (

                    "Confirm"

                  )}

                </button>

              </div>

            </div>

          )}

          {/* SUCCESS MESSAGE */}

          {success && (

            <div
              role="status"
              className="flex items-start gap-3 bg-green-50 text-green-700 rounded-xl p-4 text-sm"
            >

              <CheckCircle2
                size={19}
                className="shrink-0"
              />

              {success}

            </div>

          )}

          {/* ERROR MESSAGE */}

          {error && (

            <div
              role="alert"
              className="flex items-start gap-3 bg-red-50 text-red-600 rounded-xl p-4 text-sm"
            >

              <AlertCircle
                size={19}
                className="shrink-0"
              />

              {error}

            </div>

          )}

        </div>

      </motion.div>

    </div>
  );
}


// MAIN ADMIN ORDERS PAGE

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [selectedOrderId, setSelectedOrderId] =
    useState(null);

  useEffect(() => {

    const unsubscribe = subscribeToAdminOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error(err);

        setError(
          "Unable to retrieve orders. Check your Firebase permissions."
        );

        setLoading(false);
      }
    );

    return unsubscribe;

  }, []);

  const selectedOrder = orders.find(
    (order) => order.id === selectedOrderId
  );

  const stats = useMemo(() => {

    return {
      total: orders.length,

      pending: orders.filter(
        (order) => order.orderStatus === "Pending"
      ).length,

      processing: orders.filter(
        (order) =>
          ["Confirmed", "Preparing", "Shipped"]
            .includes(order.orderStatus)
      ).length,

      delivered: orders.filter(
        (order) => order.orderStatus === "Delivered"
      ).length,

      collected: orders
        .filter(
          (order) =>
            order.paymentStatus === "Paid" &&
            order.orderStatus === "Delivered"
        )
        .reduce(
          (sum, order) =>
            sum + (Number(order.totalAmount) || 0),
          0
        ),
    };

  }, [orders]);

  const filteredOrders = useMemo(() => {

    const term = search.toLowerCase().trim();

    return orders.filter((order) => {

      const matchesStatus =
        statusFilter === "All" ||
        order.orderStatus === statusFilter;

      const matchesSearch = [
        order.id,
        order.customerName,
        order.email,
        order.phone,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(term)
      );

      return matchesStatus && matchesSearch;

    });

  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >

        <div>

          <p className="text-[10px] uppercase tracking-[0.25em] text-mocha mb-2">
            Store Management
          </p>

          <h1 className="text-3xl font-bold text-onyx">
            Order Management
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Verify, confirm and manage customer orders.
          </p>

        </div>

        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-3 text-xs">

          <ClipboardList
            size={16}
            className="text-mocha"
          />

          {loading
            ? "Loading Orders..."
            : `${orders.length} Orders Recorded`}

        </div>

      </motion.div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          title="Total Orders"
          value={stats.total}
          icon={ShoppingBag}
          color="bg-gray-100 text-gray-700"
          description="All recorded customer orders"
        />

        <StatCard
          title="Pending Orders"
          value={stats.pending}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
          description="Awaiting verification"
        />

        <StatCard
          title="Processing Orders"
          value={stats.processing}
          icon={Truck}
          color="bg-blue-50 text-blue-600"
          description="Confirmed and in fulfillment"
        />

        <StatCard
          title="Delivered Orders"
          value={stats.delivered}
          icon={PackageCheck}
          color="bg-green-50 text-green-600"
          description="Successfully delivered"
        />

      </div>

      {/* COLLECTED REVENUE */}

      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex justify-between items-center gap-4">

        <div>

          <p className="text-xs text-gray-500">
            Verified Collected Payments
          </p>

          <h2 className="text-3xl font-bold text-onyx mt-3">

            {formatPrice(stats.collected)}

          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Delivered orders with verified payments.
          </p>

        </div>

        <div className="w-14 h-14 rounded-xl bg-green-50 text-green-700 flex items-center justify-center">

          <CircleDollarSign size={28} />

        </div>

      </div>

      {/* PENDING ORDER ALERT */}

      {stats.pending > 0 && (

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-amber-200 bg-amber-50 rounded-xl p-5">

          <div className="flex items-start gap-3">

            <Clock3
              size={22}
              className="text-amber-600 shrink-0"
            />

            <div>

              <p className="text-sm font-semibold text-amber-800">

                {stats.pending}{" "}

                {stats.pending === 1
                  ? "order requires"
                  : "orders require"}{" "}

                verification.

              </p>

              <p className="text-xs text-amber-700 mt-1">
                Review customer details and confirm available inventory.
              </p>

            </div>

          </div>

          <button
            onClick={() => setStatusFilter("Pending")}
            className="bg-amber-600 text-white rounded-lg px-5 py-3 text-xs whitespace-nowrap"
          >
            Review Pending Orders
          </button>

        </div>

      )}

      {/* ORDERS TABLE */}

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

        <div className="p-6 border-b border-gray-100">

          <h2 className="text-lg font-semibold text-onyx">
            Customer Orders
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            Manage all incoming and existing orders.
          </p>

          <div className="flex flex-col md:flex-row gap-3 mt-5">

            <div className="relative flex-1">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID, customer or email..."
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-mocha"
              />

            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className="border border-gray-200 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:border-mocha"
            >

              {STATUS_OPTIONS.map((status) => (

                <option
                  key={status}
                  value={status}
                >

                  {status === "All"
                    ? "All Statuses"
                    : status}

                </option>

              ))}

            </select>

          </div>

        </div>

        {/* LOADING STATE */}

        {loading ? (

          <div className="py-24 flex flex-col items-center gap-4">

            <LoaderCircle
              size={30}
              className="animate-spin text-mocha"
            />

            <p className="text-sm text-gray-400">
              Loading customer orders...
            </p>

          </div>

        ) : error ? (

          <div className="py-20 px-6 text-center">

            <AlertCircle
              size={35}
              className="mx-auto text-red-500 mb-4"
            />

            <p className="text-sm text-red-600">
              {error}
            </p>

          </div>

        ) : filteredOrders.length === 0 ? (

          <div className="py-24 text-center px-6">

            <ShoppingBag
              size={42}
              strokeWidth={1.3}
              className="text-gray-300 mx-auto mb-4"
            />

            <h3 className="font-semibold text-onyx">
              No orders found
            </h3>

            <p className="text-xs text-gray-400 mt-2">
              Customer orders matching your filters will appear here.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left whitespace-nowrap">

              <thead className="bg-gray-50 text-xs text-gray-500">

                <tr>

                  {[
                    "Order Reference",
                    "Customer",
                    "Date",
                    "Amount",
                    "Payment",
                    "Status",
                    "Action",
                  ].map((heading) => (

                    <th
                      key={heading}
                      className="px-5 py-4 font-medium"
                    >
                      {heading}
                    </th>

                  ))}

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredOrders.map((order) => (

                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/70 transition-colors"
                  >

                    <td className="px-5 py-5">

                      <p
                        title={order.id}
                        className="text-xs font-semibold text-onyx"
                      >

                        {order.id.slice(0, 20)}...

                      </p>

                      <p className="text-[10px] text-gray-400 mt-1">

                        {Array.isArray(order.items)
                          ? order.items.length
                          : 0}{" "}

                        Product variants

                      </p>

                    </td>

                    <td className="px-5 py-5">

                      <p className="text-sm font-medium text-onyx">

                        {order.customerName}

                      </p>

                      <p className="text-[11px] text-gray-400 mt-1">

                        {order.email}

                      </p>

                    </td>

                    <td className="px-5 py-5 text-xs text-gray-500">

                      {formatDate(order.createdAt)}

                    </td>

                    <td className="px-5 py-5">

                      <p className="text-sm font-semibold">

                        {formatPrice(getTotal(order))}

                      </p>

                      {!order.inventoryDeducted && (

                        <p className="text-[10px] text-gray-400 mt-1">
                          Estimated
                        </p>

                      )}

                    </td>

                    <td className="px-5 py-5">

                      <PaymentBadge
                        status={order.paymentStatus}
                      />

                      <p className="text-[10px] text-gray-400 uppercase mt-2">

                        {paymentLabel(order.paymentMethod)}

                      </p>

                    </td>

                    <td className="px-5 py-5">

                      <StatusBadge
                        status={order.orderStatus}
                      />

                    </td>

                    <td className="px-5 py-5">

                      <button
                        onClick={() =>
                          setSelectedOrderId(order.id)
                        }
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium ${
                          order.orderStatus === "Pending"
                            ? "bg-onyx text-white hover:bg-mocha"
                            : "border border-gray-200 hover:bg-gray-100"
                        }`}
                      >

                        <Eye size={15} />

                        {order.orderStatus === "Pending"
                          ? "Verify Order"
                          : "View Details"}

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400">

          Showing {filteredOrders.length} of{" "}
          {orders.length} orders

        </div>

      </div>

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (

        <OrderDetailsModal
          key={selectedOrder.id}
          order={selectedOrder}
          onClose={() => setSelectedOrderId(null)}
        />

      )}

    </div>
  );
}