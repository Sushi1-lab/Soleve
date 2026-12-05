import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertTriangle,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  subscribeToAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
} from "../../services/adminProductService";

import ProductForm from "../../components/admin/ProductForm";

function formatPrice(price) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(price) || 0);
}

function getTotalStock(product) {
  return ["S", "M", "L"].reduce(
    (total, size) =>
      total + (Number(product.stock?.[size]) || 0),
    0
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");

  // Real-time Firebase subscription
  useEffect(() => {
    const unsubscribe = subscribeToAdminProducts(
      (data) => {
        setProducts(data);
        setLoadError("");
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoadError("Unable to retrieve products.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Automatically dismiss notifications
  useEffect(() => {
    if (!message) return;

    const timeout = setTimeout(
      () => setMessage(""),
      4000
    );

    return () => clearTimeout(timeout);
  }, [message]);

  // Search and filter products
  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products
      .filter((product) => {
        const matchesSearch = [
          product.name,
          product.category,
          product.collection,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(keyword)
        );

        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" &&
            product.active === true) ||
          (statusFilter === "inactive" &&
            product.active !== true);

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) =>
        String(a.name || "").localeCompare(
          String(b.name || "")
        )
      );
  }, [products, search, statusFilter]);

  const activeCount = products.filter(
    (product) => product.active === true
  ).length;

  // Open create product form
  function openCreateForm() {
    setEditingProduct(null);
    setFormOpen(true);
    setError("");
  }

  // Open edit product form
  function openEditForm(product) {
    setEditingProduct(product);
    setFormOpen(true);
    setError("");
  }

  function closeForm() {
    setFormOpen(false);
    setEditingProduct(null);
  }

  // Create or update product
  async function handleSave(data) {
    if (editingProduct) {
      await updateProduct(editingProduct.id, data);
      setMessage("Product updated successfully.");
    } else {
      await createProduct({ ...data, showInCollection: true });
      setMessage("Product created successfully.");
    }

    closeForm();
  }

  // Activate or deactivate product
  async function handleToggle(product) {
    setBusyId(product.id);
    setError("");

    try {
      await toggleProductStatus(
        product.id,
        !product.active
      );

      setMessage(
        product.active
          ? "Product deactivated."
          : "Product activated."
      );
    } catch (err) {
      console.error(err);
      setError("Unable to update product status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCollectionToggle(product) {
    setBusyId(product.id);
    setError("");
    const showInCollection = product.showInCollection === false;
    try {
      await updateProduct(product.id, { showInCollection });
      setMessage(showInCollection ? "Product added to Collections." : "Product hidden from Collections.");
    } catch (err) {
      console.error(err);
      setError("Unable to update collection visibility.");
    } finally {
      setBusyId(null);
    }
  }

  // Permanently delete product
  async function handleDelete() {
    if (!deleteTarget) return;

    setBusyId(deleteTarget.id);
    setError("");

    try {
      await deleteProduct(deleteTarget.id);

      setMessage("Product deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      setError("Unable to delete product.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-5">

        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
            Catalog Management
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-onyx">
            Products
          </h1>

          <p className="text-sm text-gray-500 mt-3">
            Manage your SOLEVE product collection.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || Boolean(loadError)}
          onClick={openCreateForm}
          className="flex items-center gap-2 bg-onyx text-white px-5 py-3.5 rounded-lg text-sm hover:bg-mocha transition-colors disabled:opacity-50"
        >
          <Plus size={19} />
          Add Product
        </button>

      </div>

      {/* Success Notification */}
      {message && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50 text-green-700 p-4 rounded-lg text-sm"
        >
          <CheckCircle2 size={19} />

          <span className="flex-1">
            {message}
          </span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error Notification */}
      {(error || loadError) && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 text-red-600 p-4 rounded-lg text-sm"
        >
          <AlertTriangle size={19} />
          {loadError || error}
        </div>
      )}

      {/* Product Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {[
          {
            title: "Total Products",
            value: products.length,
          },
          {
            title: "Active Products",
            value: activeCount,
          },
          {
            title: "Inactive Products",
            value: products.length - activeCount,
          },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-white border border-gray-200 rounded-xl p-6"
          >
            <p className="text-sm text-gray-500">
              {item.title}
            </p>

            <h2 className="text-3xl font-bold text-onyx mt-3">
              {loading || loadError ? "—" : item.value}
            </h2>
          </div>
        ))}

      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">

        <div className="relative flex-1">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full bg-white border border-gray-200 rounded-lg pl-11 pr-4 py-3.5 text-sm outline-none focus:border-mocha"
          />

        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          aria-label="Filter product status"
          className="bg-white border border-gray-200 rounded-lg px-4 py-3.5 text-sm outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      {/* Products Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        {loading ? (

          <div className="py-24 flex flex-col items-center gap-4">

            <LoaderCircle
              size={30}
              className="animate-spin text-mocha"
            />

            <p className="text-sm text-gray-400">
              Loading products...
            </p>

          </div>

        ) : loadError ? (

          <div className="py-20 text-center text-sm text-gray-500">
            Product data is unavailable.
          </div>

        ) : (

          <>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1000px] text-left">

                {/* Table Headings */}
                <thead className="bg-[#F7F6F3]">

                  <tr className="text-xs text-gray-500">

                    {[
                      "Product",
                      "Price",
                      "Small",
                      "Medium",
                      "Large",
                      "Total",
                      "Status",
                      "Collections",
                      "Actions",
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

                {/* Table Body */}
                <tbody className="divide-y divide-gray-100">

                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50 transition-colors"
                    >

                      {/* Product Information */}
                      <td className="px-5 py-5">

                        <div className="flex items-center gap-4">

                          <div className="w-14 h-16 bg-sand rounded-lg overflow-hidden shrink-0 flex items-center justify-center">

                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package
                                size={23}
                                className="text-mocha"
                              />
                            )}

                          </div>

                          <div>

                            <p className="text-sm font-semibold text-onyx">
                              {product.name}
                            </p>

                            <p className="text-xs text-gray-400 mt-1">
                              {product.collection}
                            </p>

                          </div>

                        </div>

                      </td>

                      {/* Price */}
                      <td className="px-5 py-5 text-sm">
                        {formatPrice(product.price)}
                      </td>

                      {/* Stock Per Size */}
                      {["S", "M", "L"].map((size) => {
                        const quantity =
                          Number(product.stock?.[size]) || 0;

                        return (
                          <td
                            key={size}
                            className={`px-5 py-5 text-sm ${
                              quantity === 0
                                ? "text-red-600 font-semibold"
                                : quantity <= 5
                                ? "text-amber-600 font-medium"
                                : "text-gray-600"
                            }`}
                          >
                            {quantity}
                          </td>
                        );
                      })}

                      {/* Total Stock */}
                      <td className="px-5 py-5 text-sm font-semibold">
                        {getTotalStock(product)}
                      </td>

                      {/* Product Status */}
                      <td className="px-5 py-5">

                        <span
                          className={`inline-flex px-3 py-1.5 rounded-full text-xs font-medium ${
                            product.active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {product.active
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </td>

                      {/* Collection Visibility */}
                      <td className="px-5 py-5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={product.showInCollection !== false}
                          aria-label={`Show ${product.name} in Collections`}
                          disabled={Boolean(busyId)}
                          onClick={() => handleCollectionToggle(product)}
                          className="inline-flex items-center gap-2 text-xs text-gray-500 disabled:opacity-50"
                        >
                          <span className={`relative w-10 h-6 rounded-full transition-colors ${product.showInCollection !== false ? "bg-onyx" : "bg-gray-300"}`}>
                            <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${product.showInCollection !== false ? "translate-x-4" : "translate-x-0"}`} />
                          </span>
                          {product.showInCollection !== false ? "On" : "Off"}
                        </button>
                      </td>

                      {/* Product Actions */}
                      <td className="px-5 py-5">

                        <div className="flex items-center gap-1">

                          {/* Edit */}
                          <button
                            type="button"
                            disabled={Boolean(busyId)}
                            onClick={() =>
                              openEditForm(product)
                            }
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                            className="p-2.5 rounded-lg hover:bg-sand text-gray-600 hover:text-mocha disabled:opacity-50"
                          >
                            <Pencil size={17} />
                          </button>

                          {/* Activate / Deactivate */}
                          <button
                            type="button"
                            disabled={Boolean(busyId)}
                            onClick={() =>
                              handleToggle(product)
                            }
                            title={
                              product.active
                                ? "Deactivate product"
                                : "Activate product"
                            }
                            aria-label={
                              product.active
                                ? `Deactivate ${product.name}`
                                : `Activate ${product.name}`
                            }
                            className="p-2.5 rounded-lg hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                          >

                            {busyId === product.id ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : product.active ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}

                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            disabled={Boolean(busyId)}
                            onClick={() => {
                              setError("");
                              setDeleteTarget(product);
                            }}
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                            className="p-2.5 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                      </td>

                    </tr>
                  ))}

                  {/* Empty State */}
                  {filteredProducts.length === 0 && (
                    <tr>

                      <td colSpan={9}>

                        <div className="py-20 flex flex-col items-center text-center">

                          <Package
                            size={40}
                            className="text-gray-300 mb-4"
                          />

                          <p className="font-medium text-sm">
                            No products found.
                          </p>

                          <p className="text-xs text-gray-400 mt-2">
                            Add a product or adjust your filters.
                          </p>

                        </div>

                      </td>

                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            {/* Table Footer */}
            <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400">
              Showing {filteredProducts.length} of{" "}
              {products.length} products
            </div>

          </>

        )}

      </div>

      {/* Add / Edit Product Modal */}
      {formOpen && (
        <ProductForm
          key={editingProduct?.id || "new"}
          product={editingProduct}
          onClose={closeForm}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() =>
              !busyId && setDeleteTarget(null)
            }
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="relative bg-white rounded-2xl p-7 w-full max-w-md shadow-xl"
          >

            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-5">

              <Trash2
                size={23}
                className="text-red-500"
              />

            </div>

            <h2
              id="delete-title"
              className="text-xl font-bold"
            >
              Delete Product?
            </h2>

            <p className="text-sm text-gray-500 mt-3 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong>{deleteTarget.name}</strong>?
              This action cannot be undone.
            </p>

            <p className="text-xs text-gray-400 mt-3">
              Consider deactivating the product instead
              if you want to hide it temporarily.
            </p>

            {error && (
              <p className="text-sm text-red-600 mt-4">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 mt-7">

              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setDeleteTarget(null)}
                className="border border-gray-200 px-5 py-3 rounded-lg text-sm"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={handleDelete}
                className="bg-red-600 text-white px-5 py-3 rounded-lg text-sm disabled:opacity-50"
              >
                {busyId ? "Deleting..." : "Delete Product"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}