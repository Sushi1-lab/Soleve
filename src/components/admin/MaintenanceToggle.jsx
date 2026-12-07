import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import {
  Wrench,
  Globe,
  ShieldCheck,
  LoaderCircle,
  X,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import { useAuth } from "../../context/AuthContext";

import {
  useMaintenance,
} from "../../context/MaintenanceContext";

import {
  updateMaintenanceMode,
} from "../../services/maintenanceService";

export default function MaintenanceToggle() {
  const { isAdmin } = useAuth();

  const {
    maintenance,
    loading,
    error,
  } = useMaintenance();

  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [actionError, setActionError] = useState("");

  const enabled = maintenance.enabled === true;

  // Close modal using Escape
  useEffect(() => {
    if (!showModal) return;

    function handleEscape(event) {
      if (event.key === "Escape" && !saving) {
        setShowModal(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showModal, saving]);

  // Prevent background scrolling
  useEffect(() => {
    if (!showModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showModal]);

  function handleToggle() {
    if (!isAdmin || saving || loading || error) {
      return;
    }

    setActionError("");
    setShowModal(true);
  }

  async function handleConfirm() {
    if (!isAdmin || saving || loading || error) {
      return;
    }

    setSaving(true);
    setActionError("");

    try {
      await updateMaintenanceMode(
        !enabled,
        maintenance.message || ""
      );

      setShowModal(false);
    } catch (err) {
      setActionError(
        err.message || "Unable to update store status."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    if (!saving) {
      setShowModal(false);
      setActionError("");
    }
  }

  if (!isAdmin) return null;

  return (
    <>
      {/* Maintenance Dashboard Card */}

      <section className="rounded-2xl border border-stone-200 bg-white p-5 md:p-6">

        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-4">

            <div
              className={`rounded-xl p-3 ${
                enabled
                  ? "bg-amber-50 text-amber-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {enabled
                ? <Wrench size={23} />
                : <Globe size={23} />}
            </div>

            <div>
              <h3 className="font-semibold text-onyx">
                Maintenance Mode
              </h3>

              <p className="mt-1 text-xs text-stone-500">
                Control public access to your store.
              </p>
            </div>

          </div>

          {/* Toggle Button */}

          <button
            type="button"
            role="switch"
            aria-label="Maintenance mode"
            aria-checked={enabled}
            onClick={handleToggle}
            disabled={saving || loading || Boolean(error)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-50 ${
              enabled
                ? "bg-mocha"
                : "bg-stone-300"
            }`}
          >
            <span
              className={`absolute top-1 left-0 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                enabled
                  ? "translate-x-6"
                  : "translate-x-1"
              }`}
            />
          </button>

        </div>

        {/* Website Status */}

        <div className="mt-5 space-y-4 border-t border-stone-100 pt-5">

          <div className="flex items-center justify-between gap-3">

            <span className="text-sm text-stone-500">
              Website Status
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                loading || error
                  ? "bg-stone-100 text-stone-600"
                  : enabled
                    ? "bg-amber-50 text-amber-700"
                    : "bg-green-50 text-green-700"
              }`}
            >
              {loading
                ? "Loading..."
                : error
                  ? "Unavailable"
                  : enabled
                    ? "Under Maintenance"
                    : "Live & Operational"}
            </span>

          </div>

          <div className="flex items-center justify-between">

            <span className="text-sm text-stone-500">
              Customer Access
            </span>

            <span className="text-sm font-medium">
              {loading || error
                ? "Unknown"
                : enabled
                  ? "Disabled"
                  : "Enabled"}
            </span>

          </div>

          <div className="flex items-center justify-between">

            <span className="text-sm text-stone-500">
              Admin Access
            </span>

            <span className="flex items-center gap-1.5 text-sm font-medium text-green-700">
              <ShieldCheck size={16} />
              Always Enabled
            </span>

          </div>

        </div>

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

      </section>

      {/* Custom Confirmation Modal */}

      {createPortal(
        <AnimatePresence>

          {showModal && (

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-5"
            >

              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="maintenance-modal-title"
                initial={{
                  opacity: 0,
                  scale: 0.94,
                  y: 20,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.94,
                  y: 15,
                }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-[460px] rounded-3xl bg-white p-7 md:p-9 shadow-2xl"
              >

                {/* Close Button */}

                <button
                  type="button"
                  autoFocus
                  aria-label="Close confirmation"
                  onClick={handleClose}
                  disabled={saving}
                  className="absolute right-5 top-5 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-onyx transition disabled:opacity-50"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>

                {/* Modal Icon */}

                <div className="mx-auto mb-6 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F3EEE7] text-mocha">

                  {enabled ? (
                    <Globe size={32} strokeWidth={1.5} />
                  ) : (
                    <Wrench size={30} strokeWidth={1.5} />
                  )}

                </div>

                {/* Modal Content */}

                <div className="text-center">

                  <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-mocha">
                    Store Management
                  </p>

                  <h2
                    id="maintenance-modal-title"
                    className="text-2xl font-semibold tracking-tight text-onyx"
                  >
                    {enabled
                      ? "Ready to go live?"
                      : "Enable maintenance mode?"}
                  </h2>

                  <p className="mt-4 text-sm leading-relaxed text-stone-500">
                    {enabled
                      ? "Your store will become publicly accessible again, and customers can resume shopping and placing orders."
                      : "Your storefront will temporarily close while you make improvements. Administrator access will remain available."}
                  </p>

                </div>

                {/* Additional Information */}

                <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#F7F6F3] p-4">

                  <ShieldCheck
                    size={19}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0 text-mocha"
                  />

                  <p className="text-xs leading-relaxed text-stone-500">
                    You can change your website status
                    anytime from your admin dashboard.
                    No redeployment is required.
                  </p>

                </div>

                {/* Error Message */}

                {actionError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-600"
                  >
                    {actionError}
                  </div>
                )}

                {/* Modal Buttons */}

                <div className="mt-7 grid grid-cols-2 gap-3">

                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={saving}
                    className="rounded-xl border border-stone-200 px-4 py-3.5 text-sm font-medium text-stone-600 transition hover:bg-stone-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={saving || loading || Boolean(error)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#191919] px-4 py-3.5 text-sm font-medium text-white transition hover:bg-stone-700 disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                        Updating...
                      </>
                    ) : enabled ? (
                      "Go Live"
                    ) : (
                      "Enable Maintenance"
                    )}
                  </button>

                </div>

                {/* Brand Footer */}

                <p className="mt-6 text-center text-[9px] uppercase tracking-[0.25em] text-stone-400">
                  SOLEVE — Store Control
                </p>

              </motion.div>

            </motion.div>

          )}

        </AnimatePresence>,
        document.body
      )}
    </>
  );
}