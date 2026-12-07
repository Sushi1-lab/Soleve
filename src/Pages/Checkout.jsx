import { useState, useRef } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Banknote,
  LockKeyhole,
  CreditCard,
  QrCode,
  LoaderCircle,
  AlertCircle,
  MapPin,
  UserRound,
  Clock,
} from "lucide-react";

import QRPayment from "../components/QRPayment";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import {
  createOrder,
  SHIPPING_FEE,
} from "../services/orderService";

function formatPrice(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(value) || 0);
}

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
  readOnly = false,
  pattern,
  maxLength,
  disabled = false,
}) {
  return (
    <div className="space-y-2">

      <label
        htmlFor={name}
        className="block text-xs font-medium text-onyx"
      >
        {label}

        {required && (
          <span className="text-mocha ml-1">*</span>
        )}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        readOnly={readOnly}
        pattern={pattern}
        maxLength={maxLength}
        disabled={disabled}
        className={`w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none transition-all focus:border-mocha focus:ring-1 focus:ring-mocha disabled:opacity-60 ${
          readOnly
            ? "bg-gray-50 text-gray-500"
            : "bg-white text-onyx"
        }`}
      />

    </div>
  );
}

export default function Checkout() {
  const {
    user,
    profile,
    loading,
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
    return (
      <Navigate
        to="/login"
        state={{ from: "/checkout" }}
        replace
      />
    );
  }

  return (
    <CheckoutContent
      key={user.uid}
      user={user}
      profile={profile}
    />
  );
}

function CheckoutContent({ user, profile }) {
  const navigate = useNavigate();

  const {
    cart,
    cartTotal,
    cartCount,
    inventoryLoading,
    inventoryError,
    clearCart,
  } = useCart();

  const [form, setForm] = useState({
    fullName:
      profile?.fullName ||
      user.displayName ||
      "",
    email: user.email || "",
    phone: "",
    street: "",
    barangay: "",
    city: "",
    province: "",
    postalCode: "",
    country: "Philippines",
    notes: "",
  });

  const [preorderAccepted, setPreorderAccepted] = useState(false);

  const [deliveryMethod, setDeliveryMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] =
    useState("cod");

  const [referenceNumber, setReferenceNumber] = useState("");
  const [receiptImage, setReceiptImage] = useState("");
  const qrReady = /^[A-Za-z0-9-]{6,64}$/.test(referenceNumber.trim()) && Boolean(receiptImage);

  const [submitting, setSubmitting] =
    useState(false);

  const [orderError, setOrderError] =
    useState("");

  const submittingRef = useRef(false);

  const orderIdRef = useRef(null);

  const subtotal = Number(cartTotal) || 0;

  const shippingFee =
    cart.length > 0 && deliveryMethod === "standard" ? SHIPPING_FEE : 0;

  const total = subtotal + shippingFee;

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setOrderError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      submittingRef.current ||
      inventoryLoading ||
      inventoryError ||
      cart.length === 0
    ) {
      return;
    }

    if (!preorderAccepted) {
      setOrderError("Please acknowledge the pre-order notice before placing your order.");
      return;
    }

    if (paymentMethod === "qrph" && !qrReady) {
      setOrderError("Enter a valid reference number and attach your receipt.");
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setOrderError("");

    try {
      if (!orderIdRef.current) {
        const date = new Date()
          .toISOString()
          .slice(0, 10)
          .replaceAll("-", "");

        orderIdRef.current =
          `SLV-${date}-${crypto.randomUUID()}`;
      }

      const orderId = await createOrder({
        orderId: orderIdRef.current,
        cart,
        form,
        paymentMethod,
        deliveryMethod,
        referenceNumber,
        receiptImage,
        expectedTotal: total,
      });

      clearCart();

      navigate(`/order-success/${orderId}`, {
        replace: true,
      });

    } catch (error) {
      console.error("Order submission failed:", error);

      setOrderError(
        error.message ||
        "Unable to place your order. Please try again."
      );

    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // Empty shopping bag

  if (cart.length === 0) {
    return (
      <section className="min-h-[70vh] bg-ivory flex items-center justify-center px-6">

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >

          <div className="w-24 h-24 rounded-full bg-sand flex items-center justify-center mx-auto mb-6">

            <ShoppingBag
              size={40}
              strokeWidth={1.3}
              className="text-mocha"
            />

          </div>

          <h1 className="text-3xl font-bold text-onyx mb-4">
            Your bag is empty.
          </h1>

          <p className="text-sm text-gray-500 leading-relaxed mb-8">
            Discover your next everyday essentials
            from our SOLEVE collection.
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center gap-3 bg-onyx text-white px-8 py-4 rounded-lg text-sm hover:bg-mocha transition-colors"
          >
            Explore Collection

            <ArrowRight size={17} />

          </Link>

        </motion.div>

      </section>
    );
  }

  return (
    <section className="min-h-screen bg-ivory py-12 md:py-20 px-5 md:px-10">

      <div className="max-w-7xl mx-auto">

        {/* Breadcrumb */}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 text-xs text-gray-500 mb-8"
        >

          <Link
            to="/"
            className="hover:text-onyx"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            to="/shop"
            className="hover:text-onyx"
          >
            Shop
          </Link>

          <span>/</span>

          <span className="text-onyx font-medium">
            Checkout
          </span>

        </motion.div>

        {/* Checkout Header */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10"
        >

          <div>

            <p className="text-xs uppercase tracking-[0.3em] text-mocha mb-3">
              Almost Yours
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-onyx">
              Checkout.
            </h1>

            <p className="text-sm text-gray-500 mt-4">
              A few more details before your everyday
              essentials are on their way.
            </p>

          </div>

          <div className="flex items-center gap-2 text-xs text-mocha">

            <ShieldCheck size={19} />

            Secure Checkout

          </div>

        </motion.div>

        {/* Pre-order Notice */}
        <section aria-labelledby="preorder-heading" className="mb-8 rounded-2xl border border-[#DED0BF] bg-[#F6F0E7] p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-white/70 flex items-center justify-center">
              <Clock size={23} className="text-mocha" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-[0.25em] text-mocha mb-2">Important order information</p>
              <h2 id="preorder-heading" className="text-xl font-semibold text-onyx">Pre-order Only</h2>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">All SOLEVE products are currently available for pre-order only.</p>
              <div className="mt-4 flex items-center gap-3 text-mocha">
                <Truck size={22} className="shrink-0" />
                <div>
                  <p className="text-xs">Estimated delivery or pickup availability</p>
                  <p className="text-xl font-semibold text-onyx">1–2 weeks</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-gray-600 leading-relaxed">Timing may vary depending on product availability and courier schedules. Thank you for your patience and for supporting SOLEVE.</p>
            </div>
          </div>
          <label className="mt-5 pt-5 border-t border-[#DED0BF] flex items-start gap-3 cursor-pointer text-sm text-onyx">
            <input type="checkbox" checked={preorderAccepted} disabled={submitting} onChange={(e) => { setPreorderAccepted(e.target.checked); setOrderError(""); }} className="mt-0.5 w-4 h-4 shrink-0 accent-[#96785D]" />
            <span>I understand that this is a pre-order and delivery or pickup availability may take 1–2 weeks.</span>
          </label>
        </section>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >

          {/* LEFT SIDE */}

          <div className="lg:col-span-7 space-y-6">

            {/* Contact Information */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8"
            >

              <div className="flex items-center gap-3 mb-7">

                <div className="w-11 h-11 bg-sand rounded-xl flex items-center justify-center">

                  <UserRound
                    size={21}
                    className="text-mocha"
                  />

                </div>

                <div>

                  <h2 className="text-lg font-semibold text-onyx">
                    Contact Information
                  </h2>

                  <p className="text-xs text-gray-400 mt-1">
                    How we can reach you.
                  </p>

                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div className="md:col-span-2">

                  <FormField
                    label="Full Name"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Juan Dela Cruz"
                    maxLength={100}
                    disabled={submitting}
                  />

                </div>

                <FormField
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  readOnly
                  disabled={submitting}
                />

                <FormField
                  label="Mobile Number"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="09123456789"
                  pattern="(09[0-9]{9}|[+]639[0-9]{9})"
                  maxLength={13}
                  disabled={submitting}
                />

              </div>

            </motion.div>

            {/* Shipping Address */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8"
            >

              <div className="flex items-center gap-3 mb-7">

                <div className="w-11 h-11 bg-sand rounded-xl flex items-center justify-center">

                  <MapPin
                    size={21}
                    className="text-mocha"
                  />

                </div>

                <div>

                  <h2 className="text-lg font-semibold text-onyx">
                    Shipping Address
                  </h2>

                  <p className="text-xs text-gray-400 mt-1">
                    Where should we deliver your order?
                  </p>

                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div className="md:col-span-2">

                  <FormField
                    label="Street Address"
                    name="street"
                    value={form.street}
                    onChange={handleChange}
                    placeholder="House No., Street, Subdivision"
                    maxLength={200}
                    disabled={submitting}
                  />

                </div>

                <FormField
                  label="Barangay"
                  name="barangay"
                  value={form.barangay}
                  onChange={handleChange}
                  placeholder="Enter barangay"
                  maxLength={100}
                  disabled={submitting}
                />

                <FormField
                  label="City / Municipality"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Enter city or municipality"
                  maxLength={100}
                  disabled={submitting}
                />

                <FormField
                  label="Province"
                  name="province"
                  value={form.province}
                  onChange={handleChange}
                  placeholder="Enter province"
                  maxLength={100}
                  disabled={submitting}
                />

                <FormField
                  label="Postal Code"
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="4100"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  disabled={submitting}
                />

                <div className="md:col-span-2">

                  <FormField
                    label="Country"
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    readOnly
                    disabled={submitting}
                  />

                </div>

                <div className="md:col-span-2 space-y-2">

                  <label
                    htmlFor="notes"
                    className="text-xs font-medium text-onyx"
                  >
                    Delivery Notes

                    <span className="text-gray-400 ml-2">
                      (Optional)
                    </span>

                  </label>

                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Landmarks, delivery instructions, or pickup arrangements..."
                    rows={4}
                    maxLength={300}
                    disabled={submitting}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm resize-none outline-none focus:border-mocha focus:ring-1 focus:ring-mocha"
                  />

                  <p className="text-right text-xs text-gray-400">
                    {form.notes.length}/300
                  </p>

                </div>

              </div>

            </motion.div>

            {/* Shipping Method */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8"
            >

              <div className="flex items-center gap-3 mb-6">

                <div className="w-11 h-11 bg-sand rounded-xl flex items-center justify-center">

                  <Truck
                    size={22}
                    className="text-mocha"
                  />

                </div>

                <div>

                  <h2 className="text-lg font-semibold text-onyx">
                    Shipping Method
                  </h2>

                  <p className="text-xs text-gray-400 mt-1">
                    Choose standard delivery or self-pickup.
                  </p>

                </div>

              </div>

              <fieldset disabled={submitting} className="space-y-3">
                <legend className="text-sm font-semibold text-onyx mb-3">Are you nearby and able to pick up your order at the owner's house?</legend>
                {[
                  { value: "standard", title: "No — Standard Delivery", description: "Regular courier delivery.", fee: formatPrice(SHIPPING_FEE) },
                  { value: "personal", title: "Yes — Self-Pickup", description: "Collect your order directly from the owner.", fee: "FREE" },
                ].map(option => (
                  <label key={option.value} className={`flex items-center gap-3 border rounded-xl p-4 cursor-pointer ${deliveryMethod === option.value ? "border-mocha bg-sand/20" : "border-gray-200"}`}>
                    <input type="radio" name="deliveryMethod" value={option.value} checked={deliveryMethod === option.value} onChange={() => {
                      setDeliveryMethod(option.value);
                      setReferenceNumber("");
                      setReceiptImage("");
                      setOrderError("");
                    }} className="accent-mocha" />
                    <div className="flex-1"><p className="text-sm font-semibold">{option.title}</p><p className="text-xs text-gray-500 mt-1">{option.description}</p></div>
                    <span className="text-sm font-semibold">{option.fee}</span>
                  </label>
                ))}
                {deliveryMethod === "personal" && <p className="text-xs text-mocha bg-sand/30 rounded-lg p-3">Free shipping applies to self-pickup only. Coordinate your pickup schedule and location with the owner before paying. Add your pickup details in Delivery Notes above.</p>}
              </fieldset>

            </motion.div>

            {/* Payment Method */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8"
            >

              <div className="flex items-center gap-3 mb-6">

                <div className="w-11 h-11 bg-sand rounded-xl flex items-center justify-center">

                  <CreditCard
                    size={22}
                    className="text-mocha"
                  />

                </div>

                <div>

                  <h2 className="text-lg font-semibold text-onyx">
                    Payment Method
                  </h2>

                  <p className="text-xs text-gray-400 mt-1">
                    Choose how you want to pay.
                  </p>

                </div>

              </div>

              <div className="space-y-4">

                {/* Cash on Delivery */}

                <label
                  className={`flex items-center gap-4 p-5 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === "cod"
                      ? "border-mocha bg-sand/20"
                      : "border-gray-200"
                  }`}
                >

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    disabled={submitting}
                    onChange={() => {
                      setPaymentMethod("cod");
                      setOrderError("");
                    }}
                    className="accent-mocha"
                  />

                  <Banknote
                    size={27}
                    strokeWidth={1.5}
                    className="text-mocha"
                  />

                  <div className="flex-1">

                    <p className="text-sm font-semibold text-onyx">
                      Cash on Delivery
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Pay when your order arrives.
                    </p>

                  </div>

                </label>

                <label className={`flex items-center gap-4 p-5 rounded-xl border cursor-pointer ${paymentMethod === "qrph" ? "border-mocha bg-sand/20" : "border-gray-200"}`}>
                  <input type="radio" name="paymentMethod" value="qrph" checked={paymentMethod === "qrph"} disabled={submitting} onChange={() => { setPaymentMethod("qrph"); setOrderError(""); }} className="accent-mocha" />
                  <QrCode size={27} className="text-mocha" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-onyx">QR Ph Payment</p>
                    <p className="text-xs text-gray-500 mt-1">Scan, pay and attach your receipt.</p>
                  </div>
                </label>
                {paymentMethod === "qrph" && !preorderAccepted && (
                  <p className="text-sm text-mocha bg-sand/30 rounded-lg p-4">Please acknowledge the pre-order notice above to view payment instructions.</p>
                )}
                {paymentMethod === "qrph" && preorderAccepted && (
                  <fieldset disabled={submitting}>
                    <QRPayment total={total} referenceNumber={referenceNumber} setReferenceNumber={setReferenceNumber} receiptImage={receiptImage} setReceiptImage={setReceiptImage} />
                  </fieldset>
                )}

              </div>

              <div className="flex items-start gap-3 bg-sand/30 rounded-lg p-4 mt-5">

                <ShieldCheck
                  size={19}
                  className="text-mocha shrink-0"
                />

                <p className="text-xs text-gray-500 leading-relaxed">
                  Your personal information will be used
                  to process and deliver your order.
                </p>

              </div>

            </motion.div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-onyx transition-colors"
            >

              <ArrowLeft size={17} />

              Continue Shopping

            </Link>

          </div>

          {/* RIGHT SIDE — ORDER SUMMARY */}

          <div className="lg:col-span-5 lg:sticky lg:top-28">

            <motion.div
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8"
            >

              <div className="flex items-center justify-between mb-7">

                <h2 className="text-xl font-semibold text-onyx">
                  Order Summary
                </h2>

                <span className="text-xs bg-sand text-mocha px-3 py-1.5 rounded-full">

                  {cartCount}{" "}
                  {cartCount === 1 ? "Item" : "Items"}

                </span>

              </div>

              {/* Cart Items */}

              <div className="space-y-5 max-h-[380px] overflow-y-auto pr-1">

                {cart.map((item) => (

                  <div
                    key={item.id}
                    className="flex items-center gap-4"
                  >

                    <div className="relative shrink-0">

                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 rounded-xl object-cover bg-sand"
                      />

                      <span className="absolute -top-2 -right-2 bg-onyx text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px]">

                        {item.quantity}

                      </span>

                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="text-[10px] uppercase tracking-wider text-mocha mb-1">

                        {item.collection || "SOLEVE"}

                      </p>

                      <h3 className="text-sm font-semibold text-onyx truncate">

                        {item.name}

                      </h3>

                      <p className="text-xs text-gray-500 mt-2">

                        Size: {item.size}

                      </p>

                      <p className="text-xs text-gray-400 mt-1">

                        Quantity: {item.quantity}

                      </p>

                    </div>

                    <span className="text-sm font-semibold text-onyx whitespace-nowrap">

                      {formatPrice(
                        item.price * item.quantity
                      )}

                    </span>

                  </div>

                ))}

              </div>

              {/* Price Breakdown */}

              <div className="border-t border-gray-200 mt-7 pt-6 space-y-4">

                <div className="flex justify-between text-sm">

                  <span className="text-gray-500">
                    Subtotal
                  </span>

                  <span className="text-onyx font-medium">

                    {formatPrice(subtotal)}

                  </span>

                </div>

                <div className="flex justify-between text-sm">

                  <span className="text-gray-500">
                    Shipping Fee
                  </span>

                  <span className="text-onyx font-medium">

                    {deliveryMethod === "personal" ? "FREE" : formatPrice(shippingFee)}

                  </span>

                </div>

              </div>

              <div className="border-t border-gray-200 mt-6 pt-6 flex justify-between items-center">

                <div>

                  <p className="font-semibold text-onyx">
                    Estimated Total
                  </p>

                  <p className="text-[10px] text-gray-400 mt-1">
                    Philippine Peso (PHP)
                  </p>

                </div>

                <span className="text-2xl md:text-3xl font-bold text-onyx">

                  {formatPrice(total)}

                </span>

              </div>

              {/* Inventory Loading */}

              {inventoryLoading && (

                <div className="flex items-center gap-3 bg-sand/30 rounded-lg p-4 mt-5">

                  <LoaderCircle
                    size={18}
                    className="animate-spin text-mocha"
                  />

                  <p className="text-xs text-gray-500">
                    Checking product availability...
                  </p>

                </div>

              )}

              {/* Inventory Error */}

              {inventoryError && (

                <div className="flex items-start gap-3 bg-red-50 text-red-600 rounded-lg p-4 mt-5">

                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  <p className="text-xs leading-relaxed">
                    Unable to verify inventory.
                    Please try again later.
                  </p>

                </div>

              )}

              {/* Order Error */}

              {orderError && (

                <div
                  role="alert"
                  className="flex items-start gap-3 bg-red-50 text-red-600 rounded-lg p-4 mt-5"
                >

                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  <p className="text-xs leading-relaxed">

                    {orderError}

                  </p>

                </div>

              )}

              {!preorderAccepted && (
                <p className="mt-5 text-xs text-mocha leading-relaxed" role="status">Please acknowledge the pre-order notice at the top of checkout to place your order.</p>
              )}

              {/* Place Order */}

              <button
                type="submit"
                disabled={
                  !preorderAccepted ||
                  submitting ||
                  inventoryLoading ||
                  Boolean(inventoryError) ||
                  (paymentMethod === "qrph" && !qrReady) ||
                  cart.length === 0
                }
                className="w-full bg-onyx text-white rounded-xl py-4 mt-7 flex items-center justify-center gap-3 text-sm font-medium hover:bg-mocha transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >

                {submitting ? (

                  <>

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                    Placing Order...

                  </>

                ) : (

                  <>

                    <LockKeyhole size={17} />

                    Place Order

                    <ArrowRight size={17} />

                  </>

                )}

              </button>

              <p className="text-[11px] text-gray-400 text-center leading-relaxed mt-4">
                Your order is subject to stock availability
                and administrator confirmation.
              </p>

              <div className="border-t border-gray-100 mt-6 pt-5 flex items-center justify-center gap-2">

                <ShieldCheck
                  size={16}
                  className="text-mocha"
                />

                <span className="text-xs text-gray-400">
                  Safe and Secure Checkout
                </span>

              </div>

            </motion.div>

            <p className="text-center text-[10px] tracking-[0.2em] uppercase text-gray-400 mt-6">
              Good days start from the sole.
            </p>

          </div>

        </form>

      </div>

    </section>
  );
}