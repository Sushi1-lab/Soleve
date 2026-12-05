import { useState } from "react";
import {
  X,
  Package,
  LoaderCircle,
  Save,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

const initialForm = {
  name: "",
  price: "",
  category: "Socks",
  collection: "Stitch Collection",
  description: "",
  image: "",
  active: true,
  stock: {
    S: 0,
    M: 0,
    L: 0,
  },
};

export default function ProductForm({
  product,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() =>
    product
      ? {
          ...initialForm,
          ...product,
          stock: {
            ...initialForm.stock,
            ...product.stock,
          },
        }
      : {
          ...initialForm,
          stock: { ...initialForm.stock },
        }
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox"
        ? checked
        : value,
    }));
  }

  function handleStockChange(size, value) {
    setForm((previous) => ({
      ...previous,
      stock: {
        ...previous.stock,
        [size]: value,
      },
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid product price.");
      return;
    }

    const stock = {};

    for (const size of ["S", "M", "L"]) {
      const quantity = Number(form.stock[size]);

      if (
        form.stock[size] === "" ||
        !Number.isInteger(quantity) ||
        quantity < 0
      ) {
        setError(`Invalid stock for size ${size}.`);
        return;
      }

      stock[size] = quantity;
    }

    const image = form.image.trim();

    if (
      image &&
      !image.startsWith("/images/") &&
      !image.startsWith("https://")
    ) {
      setError(
        "Use a local /images/ path or HTTPS image URL."
      );
      return;
    }

    setSaving(true);

    try {
      await onSave({
        name: form.name.trim(),
        price,
        category: form.category.trim(),
        collection: form.collection.trim(),
        description: form.description.trim(),
        image,
        active: form.active,
        stock,
      });
    } catch (err) {
      console.error(err);

      setError(
        "Unable to save product. Check your Firebase permissions."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full border border-gray-200 rounded-lg bg-white px-4 py-3 text-sm outline-none focus:border-mocha";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => !saving && onClose()}
        />

        {/* Modal */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="relative bg-white rounded-2xl w-full max-w-3xl max-h-[90dvh] overflow-y-auto shadow-xl"
        >

          {/* Header */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-5 flex items-center justify-between">

            <div>
              <p className="text-xs uppercase tracking-widest text-mocha mb-2">
                Product Management
              </p>

              <h2
                id="product-form-title"
                className="text-xl font-bold text-onyx"
              >
                {product
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              aria-label="Close product form"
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
                  className="bg-red-50 text-red-600 text-sm p-4 rounded-lg"
                >
                  {error}
                </div>
              )}

              {/* Product Information */}
              <div className="grid md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Product Name
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Deuces"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price (PHP)
                  </label>

                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                    placeholder="199"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Category
                  </label>

                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Collection
                  </label>

                  <input
                    name="collection"
                    value={form.collection}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Product Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe your product..."
                  className={inputClass}
                />
              </div>

              {/* Product Image */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Product Image
                </label>

                <div className="flex flex-col sm:flex-row gap-5">

                  <div className="w-28 h-32 bg-sand rounded-lg overflow-hidden flex items-center justify-center shrink-0">

                    {form.image ? (
                      <img
                        src={form.image}
                        alt="Product preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.opacity = 0;
                        }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = 1;
                        }}
                      />
                    ) : (
                      <Package
                        size={32}
                        className="text-mocha"
                      />
                    )}

                  </div>

                  <div className="flex-1">

                    <input
                      name="image"
                      value={form.image}
                      onChange={handleChange}
                      placeholder="/images/Products/Deuces-Soleve.jpg"
                      className={inputClass}
                    />

                    <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                      Enter an existing product image path
                      or a publicly accessible HTTPS image URL.
                    </p>

                  </div>

                </div>
              </div>

              {/* Inventory */}
              <div className="border-t border-gray-100 pt-6">

                <h3 className="font-semibold text-onyx">
                  Product Inventory
                </h3>

                <p className="text-xs text-gray-400 mt-2 mb-5">
                  Set available quantities for each size.
                </p>

                <div className="grid grid-cols-3 gap-4">

                  {["S", "M", "L"].map((size, index) => (
                    <div key={size}>

                      <label className="block text-sm font-medium mb-2">
                        {["Small", "Medium", "Large"][index]}
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={form.stock[size]}
                        onChange={(e) =>
                          handleStockChange(
                            size,
                            e.target.value
                          )
                        }
                        className={inputClass}
                      />

                    </div>
                  ))}

                </div>

                <div className="mt-4 bg-[#F7F6F3] p-4 rounded-lg flex justify-between text-sm">

                  <span className="text-gray-500">
                    Total Stock
                  </span>

                  <span className="font-semibold">
                    {["S", "M", "L"].reduce(
                      (total, size) =>
                        total + (Number(form.stock[size]) || 0),
                      0
                    )} units
                  </span>

                </div>

              </div>

              {/* Product Visibility */}
              <label className="flex items-center justify-between gap-4 border border-gray-200 rounded-lg p-4 cursor-pointer">

                <div>
                  <p className="text-sm font-medium">
                    Active Product
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    Display this product in the customer store.
                  </p>
                </div>

                <input
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                  className="w-5 h-5 accent-[#96785D]"
                />

              </label>

            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-6 flex justify-end gap-3">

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
                disabled={saving}
                className="bg-onyx text-white px-6 py-3 rounded-lg text-sm flex items-center gap-2 hover:bg-mocha disabled:opacity-50"
              >

                {saving ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "Saving..."
                  : product
                  ? "Save Changes"
                  : "Create Product"}

              </button>

            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}