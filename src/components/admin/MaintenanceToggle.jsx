import { useState } from "react";

import {
  Wrench,
  Globe,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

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
  const [actionError, setActionError] = useState("");

  const enabled = maintenance.enabled === true;

  async function handleToggle() {
    if (!isAdmin || saving || loading || error) {
      return;
    }

    const nextStatus = !enabled;

    const confirmed = window.confirm(
      nextStatus
        ? "Activate Maintenance Mode? Customers will temporarily lose access to the store."
        : "Deactivate Maintenance Mode? Your store will become publicly accessible again."
    );

    if (!confirmed) return;

    setSaving(true);
    setActionError("");

    try {
      await updateMaintenanceMode(
        nextStatus,
        maintenance.message || ""
      );
    } catch (err) {
      setActionError(
        err.message || "Unable to update store status."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin) return null;

  return (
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

        <button
          type="button"
          role="switch"
          aria-label="Maintenance mode"
          aria-checked={enabled}
          onClick={handleToggle}
          disabled={saving || loading || Boolean(error)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
            enabled
              ? "bg-amber-500"
              : "bg-stone-300"
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
              enabled
                ? "translate-x-6 left-0"
                : "translate-x-1 left-0"
            }`}
          />
        </button>

      </div>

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

      {saving && (
        <div className="mt-4 flex items-center gap-2 text-xs text-stone-500">
          <LoaderCircle
            size={16}
            className="animate-spin"
          />
          Updating website status...
        </div>
      )}

      {(actionError || error) && (
        <p className="mt-4 text-sm text-red-600">
          {actionError || error}
        </p>
      )}

    </section>
  );
}