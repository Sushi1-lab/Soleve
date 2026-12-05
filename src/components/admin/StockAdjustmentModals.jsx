import { useState } from "react";

import {
  X,
  Plus,
  Minus,
  RefreshCw,
  LoaderCircle,
  Package,
} from "lucide-react";

import { motion } from "framer-motion";

import {
  adjustInventory,
} from "../../services/inventoryService";

export default function StockAdjustmentModal({
  product,
  size,
  onClose,
  onSuccess,
}) {
  const [type, setType] = useState("add");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const currentStock =
    Number(product.stock?.[size]) || 0;

  const amount = Number(quantity) || 0;

  const newStock =
    type === "add"
      ? currentStock + amount
      : type === "remove"
      ? currentStock - amount
      : amount;

  const validQuantity =
    quantity !== "" &&
    Number.isSafeInteger(Number(quantity)) &&
    Number(quantity) >= 0 &&
    (type === "set" || Number(quantity) > 0);

  const canSave =
    validQuantity &&
    Number.isSafeInteger(newStock) &&
    newStock >= 0 &&
    newStock !== currentStock &&
    reason.trim() !== "" &&
    !saving;

  async function handleSubmit(e) {
    e.preventDefault();

    if (!canSave) return;

    setSaving(true);
    setError("");

    try {
      const result = await adjustInventory({
        productId: product.id,
        size,
        type,
        quantity,
        reason,
      });

      onSuccess(
        `${product.name} (${size}): stock updated from ${result.previousStock} to ${result.newStock}.`
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to update stock.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !saving && onClose()}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjustment-title"
        className="relative bg-white rounded-2xl w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-xl"
      >

        <div className="p-6 border-b border-gray-100 flex items-center justify-between">

          <div>
            <p className="text-xs uppercase tracking-widest text-mocha mb-2">
              Inventory Management
            </p>

            <h2
              id="adjustment-title"
              className="text-xl font-bold"
            >
              Adjust Stock
            </h2>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close adjustment"
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="p-6 space-y-6">

            {error && (
              <div
                role="alert"
                className="bg-red-50 text-red-600 p-4 rounded-lg text-sm"
              >
                {error}
              </div>
            )}

            {/* Selected Product */}
            <div className="flex items-center gap-4 bg-[#F7F6F3] p-4 rounded-xl">

              <div className="w-16 h-20 bg-sand rounded-lg overflow-hidden flex items-center justify-center">

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="text-mocha" />
                )}

              </div>

              <div className="flex-1">

                <h3 className="font-semibold">
                  {product.name}
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  Size {size}
                </p>

                <p className="text-sm text-mocha mt-2">
                  Current stock: {currentStock}
                </p>

              </div>

            </div>

            {/* Adjustment Type */}
            <div>

              <label className="block text-sm font-medium mb-3">
                Adjustment Type
              </label>

              <div className="grid grid-cols-3 gap-2">

                {[
                  {
                    value: "add",
                    label: "Add Stock",
                    icon: Plus,
                  },
                  {
                    value: "remove",
                    label: "Remove",
                    icon: Minus,
                  },
                  {
                    value: "set",
                    label: "Set Stock",
                    icon: RefreshCw,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      disabled={saving}
                      onClick={() => setType(item.value)}
                      className={`flex flex-col items-center gap-2 p-4 border rounded-lg text-xs transition-colors ${
                        type === item.value
                          ? "border-mocha bg-sand text-mocha"
                          : "border-gray-200 text-gray-500"
                      }`}
                    >
                      <Icon size={20} />
                      {item.label}
                    </button>
                  );
                })}

              </div>

            </div>

            {/* Quantity */}
            <div>

              <label
                htmlFor="stock-quantity"
                className="block text-sm font-medium mb-2"
              >
                {type === "set"
                  ? "New Stock Quantity"
                  : "Quantity"}
              </label>

              <input
                id="stock-quantity"
                type="number"
                min={type === "set" ? 0 : 1}
                step="1"
                required
                disabled={saving}
                value={quantity}
                onChange={(e) =>
                  setQuantity(e.target.value)
                }
                placeholder="Enter quantity"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-mocha"
              />

            </div>

            {/* Reason */}
            <div>

              <label
                htmlFor="stock-reason"
                className="block text-sm font-medium mb-2"
              >
                Reason for Adjustment
              </label>

              <textarea
                id="stock-reason"
                required
                disabled={saving}
                rows={3}
                maxLength={300}
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value)
                }
                placeholder="e.g. New supplier delivery, damaged items, inventory correction..."
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-mocha"
              />

            </div>

            {/* Stock Preview */}
            <div className="grid grid-cols-3 gap-3 bg-[#F7F6F3] p-4 rounded-lg text-center">

              <div>
                <p className="text-xs text-gray-500">
                  Current
                </p>

                <p className="text-xl font-bold mt-2">
                  {currentStock}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Change
                </p>

                <p className="text-xl font-bold mt-2 text-mocha">
                  {validQuantity
                    ? `${newStock - currentStock > 0 ? "+" : ""}${newStock - currentStock}`
                    : "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  New Stock
                </p>

                <p
                  className={`text-xl font-bold mt-2 ${
                    newStock < 0
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {validQuantity ? newStock : "—"}
                </p>
              </div>

            </div>

            {newStock < 0 && (
              <p className="text-xs text-red-600">
                You cannot remove more than the available stock.
              </p>
            )}

            <p className="text-xs text-gray-400">
              Preview uses the displayed stock. Firebase
              checks the latest stock when saving.
            </p>

          </div>

          <div className="p-6 border-t border-gray-100 flex justify-end gap-3">

            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-5 py-3 border border-gray-200 rounded-lg text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!canSave}
              className="flex items-center gap-2 bg-onyx text-white px-5 py-3 rounded-lg text-sm disabled:opacity-40"
            >

              {saving && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              {saving ? "Updating..." : "Confirm Adjustment"}

            </button>

          </div>

        </form>

      </motion.div>

    </div>
  );
}