import { useState } from "react";
import {
  QrCode,
  Download,
  UploadCloud,
  X,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { compressReceipt } from "../services/receiptService";

export default function QRPayment({
  total = 0,
  referenceNumber = "",
  setReferenceNumber,
  receiptImage = "",
  setReceiptImage,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const compressed = await compressReceipt(file);

      setReceiptImage(compressed);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
      {/* Header */}

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-stone-100 p-3">
          <QrCode size={22} />
        </div>

        <div>
          <h3 className="font-semibold text-stone-900">
            QR Ph Payment
          </h3>

          <p className="text-sm text-stone-500">
            Scan. Pay. Upload.
          </p>
        </div>
      </div>

      {/* Amount */}

      <div className="rounded-xl bg-stone-100 p-5 text-center">
        <p className="text-xs uppercase tracking-widest text-stone-500">
          Total amount to pay
        </p>

        <h2 className="mt-2 text-3xl font-semibold text-stone-900">
          {formatPrice(total)}
        </h2>
      </div>

      {/* QR Code */}

      <div className="flex flex-col items-center rounded-xl border border-stone-200 p-5">
        <img
          src="/payments/qrph.png"
          alt="SOLEVE QR Ph Payment"
          className="h-auto w-full max-w-[250px] object-contain"
        />

        <p className="mt-4 text-center text-sm text-stone-500">
          Scan using a compatible banking or e-wallet app.
        </p>

        <a
          href="/payments/qrph.png"
          download="SOLEVE-QRPh.png"
          className="mt-4 flex items-center gap-2 rounded-full border border-stone-300 px-5 py-2.5 text-sm transition hover:bg-stone-100"
        >
          <Download size={16} />
          Save QR Code
        </a>
      </div>

      {/* Instructions */}

      <div className="space-y-2 text-sm text-stone-600">
        <p className="font-semibold text-stone-900">
          How to pay
        </p>

        <p>1. Scan or save the QR code above.</p>

        <p>
          2. Pay exactly {formatPrice(total)}.
        </p>

        <p>
          3. Enter your payment reference number.
        </p>

        <p>
          4. Upload your successful payment receipt.
        </p>

        <p>5. Review and place your order.</p>
      </div>

      {/* Reference Number */}

      <div>
        <label className="mb-2 block text-sm font-medium">
          Transaction Reference Number *
        </label>

        <input
          type="text"
          value={referenceNumber}
          onChange={(event) =>
            setReferenceNumber(event.target.value)
          }
          placeholder="Enter transaction reference number"
          maxLength={64}
          autoComplete="off"
          required
          className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-stone-900"
        />
      </div>

      {/* Receipt Upload */}

      <div>
        <label className="mb-2 block text-sm font-medium">
          Payment Receipt *
        </label>

        {receiptImage ? (
          <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-50 p-4">
            <button
              type="button"
              onClick={() => setReceiptImage("")}
              disabled={uploading}
              aria-label="Remove receipt"
              className="absolute right-3 top-3 rounded-full bg-black p-2 text-white"
            >
              <X size={16} />
            </button>

            <img
              src={receiptImage}
              alt="Uploaded payment receipt"
              className="mx-auto max-h-[350px] w-full object-contain"
            />

            <p className="mt-3 text-center text-sm font-medium text-green-700">
              Receipt attached successfully
            </p>

            <p className="mt-1 text-center text-xs text-stone-500">
              Make sure the amount and reference number are readable.
            </p>
          </div>
        ) : (
          <label
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 p-8 transition ${
              uploading
                ? "cursor-wait opacity-60"
                : "cursor-pointer hover:border-stone-500 hover:bg-stone-50"
            }`}
          >
            {uploading ? (
              <LoaderCircle
                size={32}
                className="animate-spin text-stone-500"
              />
            ) : (
              <UploadCloud
                size={32}
                className="text-stone-500"
              />
            )}

            <p className="mt-3 text-sm font-medium">
              {uploading
                ? "Processing receipt..."
                : "Click to upload receipt"}
            </p>

            <p className="mt-1 text-xs text-stone-500">
              JPG, PNG or WEBP · Maximum 10 MB
            </p>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        )}

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 text-sm text-red-600"
          >
            <AlertCircle size={16} />
            {error}
          </div>
        )}
      </div>

      {/* Verification Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <ShieldCheck
          size={20}
          className="mt-0.5 shrink-0 text-amber-700"
        />

        <div>
          <p className="text-sm font-medium text-amber-900">
            Manual Payment Verification
          </p>

          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            Your payment will be manually verified by
            SOLEVE before your order is processed.
            Uploading a receipt does not automatically
            confirm your payment.
          </p>
        </div>
      </div>
    </div>
  );
}