import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Layers,
  Package,
  PackageX,
  AlertTriangle,
  Search,
  SlidersHorizontal,
  History,
  LoaderCircle,
  CheckCircle2,
  X,
} from "lucide-react";

import StatCard from "../../components/admin/StatCards";

import StockAdjustmentModal from "../../components/admin/StockAdjustmentModals";

import {
  subscribeToAdminProducts,
} from "../../services/adminProductService";

import {
  subscribeToInventoryLogs,
} from "../../services/inventoryService";

const SIZES = ["S", "M", "L"];
const LOW_STOCK = 5;

function getStock(product, size) {
  return Math.max(
    0,
    Number(product.stock?.[size]) || 0
  );
}

function formatDate(timestamp) {
  if (!timestamp?.toDate) return "Pending";

  return timestamp.toDate().toLocaleString(
    "en-PH",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
}

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [logsError, setLogsError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribeProducts =
      subscribeToAdminProducts(
        (data) => {
          setProducts(data);
          setError("");
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError("Unable to retrieve inventory.");
          setLoading(false);
        }
      );

    const unsubscribeLogs =
      subscribeToInventoryLogs(
        (data) => {
          setLogs(data);
          setLogsError("");
          setLogsLoading(false);
        },
        (err) => {
          console.error(err);
          setLogsError(
            "Unable to retrieve inventory history."
          );
          setLogsLoading(false);
        }
      );

    return () => {
      unsubscribeProducts();
      unsubscribeLogs();
    };
  }, []);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(
      () => setMessage(""),
      5000
    );

    return () => clearTimeout(timer);
  }, [message]);

  const variants = useMemo(
    () =>
      products.flatMap((product) =>
        SIZES.map((size) => ({
          id: `${product.id}-${size}`,
          product,
          size,
          stock: getStock(product, size),
        }))
      ),
    [products]
  );

  const statistics = useMemo(
    () => ({
      total: variants.reduce(
        (sum, item) => sum + item.stock,
        0
      ),
      variants: variants.length,
      low: variants.filter(
        (item) =>
          item.stock > 0 &&
          item.stock <= LOW_STOCK
      ).length,
      out: variants.filter(
        (item) => item.stock === 0
      ).length,
    }),
    [variants]
  );

  const filteredVariants = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return variants
      .filter((item) => {
        const matchesSearch = [
          item.product.name,
          item.product.collection,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(keyword)
        );

        const matchesSize =
          sizeFilter === "all" ||
          item.size === sizeFilter;

        const matchesStock =
          stockFilter === "all" ||
          (stockFilter === "in" &&
            item.stock > LOW_STOCK) ||
          (stockFilter === "low" &&
            item.stock > 0 &&
            item.stock <= LOW_STOCK) ||
          (stockFilter === "out" &&
            item.stock === 0);

        return (
          matchesSearch &&
          matchesSize &&
          matchesStock
        );
      })
      .sort((a, b) =>
        String(a.product.name || "").localeCompare(
          String(b.product.name || "")
        ) ||
        SIZES.indexOf(a.size) -
          SIZES.indexOf(b.size)
      );
  }, [
    variants,
    search,
    sizeFilter,
    stockFilter,
  ]);

  const selectedProduct = selected
    ? products.find(
        (product) =>
          product.id === selected.productId
      )
    : null;

  function handleSuccess(text) {
    setSelected(null);
    setMessage(text);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">

        <LoaderCircle
          size={32}
          className="animate-spin text-mocha"
        />

        <p className="text-sm text-gray-500">
          Loading inventory...
        </p>

      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-center">

        <AlertTriangle
          size={36}
          className="text-mocha"
        />

        <h2 className="text-xl font-semibold">
          Inventory unavailable
        </h2>

        <p className="text-sm text-gray-500">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="bg-onyx text-white px-5 py-3 rounded-lg text-sm"
        >
          Try Again
        </button>

      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Heading */}
      <div>

        <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
          Stock Management
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-onyx">
          Inventory
        </h1>

        <p className="text-sm text-gray-500 mt-3">
          Monitor and manage your SOLEVE product availability.
        </p>

      </div>

      {/* Notification */}
      {message && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50 text-green-700 rounded-lg p-4 text-sm"
        >

          <CheckCircle2 size={20} />

          <span className="flex-1">
            {message}
          </span>

          <button
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Inventory Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Stock"
          value={statistics.total}
          icon={Layers}
          description="Units across all products"
          index={0}
        />

        <StatCard
          title="Stock Variants"
          value={statistics.variants}
          icon={Package}
          description="Product and size combinations"
          index={1}
        />

        <StatCard
          title="Low Stock"
          value={statistics.low}
          icon={AlertTriangle}
          description="1–5 units remaining"
          warning={statistics.low > 0}
          index={2}
        />

        <StatCard
          title="Out of Stock"
          value={statistics.out}
          icon={PackageX}
          description="Variants with zero stock"
          warning={statistics.out > 0}
          index={3}
        />

      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">

        <div className="relative flex-1">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inventory..."
            aria-label="Search inventory"
            className="w-full bg-white border border-gray-200 rounded-lg pl-11 pr-4 py-3.5 text-sm outline-none focus:border-mocha"
          />

        </div>

        <select
          value={sizeFilter}
          onChange={(e) =>
            setSizeFilter(e.target.value)
          }
          aria-label="Filter by size"
          className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm"
        >

          <option value="all">All Sizes</option>
          <option value="S">Small</option>
          <option value="M">Medium</option>
          <option value="L">Large</option>

        </select>

        <select
          value={stockFilter}
          onChange={(e) =>
            setStockFilter(e.target.value)
          }
          aria-label="Filter stock status"
          className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm"
        >

          <option value="all">All Stock Statuses</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>

        </select>

      </div>

      {/* Stock Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        <div className="p-6 border-b border-gray-100">

          <h2 className="text-lg font-semibold">
            Stock Overview
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Manage inventory for each product and size.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[800px] text-left">

            <thead className="bg-[#F7F6F3]">

              <tr className="text-xs text-gray-500">

                {[
                  "Product",
                  "Size",
                  "Available Stock",
                  "Stock Status",
                  "Visibility",
                  "Action",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 font-medium"
                  >
                    {heading}
                  </th>
                ))}

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-100">

              {filteredVariants.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50"
                >

                  <td className="px-6 py-4">

                    <div className="flex items-center gap-4">

                      <div className="w-12 h-14 bg-sand rounded-lg overflow-hidden shrink-0 flex items-center justify-center">

                        {item.product.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package
                            size={20}
                            className="text-mocha"
                          />
                        )}

                      </div>

                      <div>

                        <p className="text-sm font-semibold">
                          {item.product.name}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {item.product.collection}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="px-6 py-4">

                    <span className="inline-flex w-9 h-9 items-center justify-center border border-gray-200 rounded-lg text-sm font-medium">
                      {item.size}
                    </span>

                  </td>

                  <td className="px-6 py-4">

                    <span className="text-lg font-semibold">
                      {item.stock}
                    </span>

                    <span className="text-xs text-gray-400 ml-2">
                      units
                    </span>

                  </td>

                  <td className="px-6 py-4">

                    <span
                      className={`inline-flex px-3 py-1.5 rounded-full text-xs font-medium ${
                        item.stock === 0
                          ? "bg-red-50 text-red-600"
                          : item.stock <= LOW_STOCK
                          ? "bg-amber-50 text-amber-600"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {item.stock === 0
                        ? "Out of Stock"
                        : item.stock <= LOW_STOCK
                        ? "Low Stock"
                        : "In Stock"}
                    </span>

                  </td>

                  <td className="px-6 py-4 text-xs text-gray-500">
                    {item.product.active
                      ? "Active"
                      : "Inactive"}
                  </td>

                  <td className="px-6 py-4">

                    <button
                      type="button"
                      onClick={() =>
                        setSelected({
                          productId: item.product.id,
                          size: item.size,
                        })
                      }
                      className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-xs hover:bg-sand hover:border-mocha"
                    >
                      <SlidersHorizontal size={15} />
                      Adjust
                    </button>

                  </td>

                </tr>
              ))}

              {filteredVariants.length === 0 && (
                <tr>

                  <td
                    colSpan={6}
                    className="py-16 text-center text-sm text-gray-400"
                  >
                    No inventory matches your filters.
                  </td>

                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="px-6 py-4 border-t border-gray-100 text-xs text-gray-400">
          Showing {filteredVariants.length} of{" "}
          {variants.length} stock variants
        </div>

      </div>

      {/* Stock Movement History */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        <div className="p-6 border-b border-gray-100">

          <div className="flex items-center gap-3">

            <History
              size={22}
              className="text-mocha"
            />

            <h2 className="text-lg font-semibold">
              Stock Movement History
            </h2>

          </div>

          <p className="text-xs text-gray-400 mt-2">
            Latest 100 recorded inventory adjustments.
          </p>

        </div>

        {logsLoading ? (

          <div className="py-12 flex justify-center">

            <LoaderCircle
              className="animate-spin text-mocha"
            />

          </div>

        ) : logsError ? (

          <div className="p-6 text-sm text-red-600">
            {logsError}
          </div>

        ) : logs.length === 0 ? (

          <div className="py-16 text-center">

            <History
              size={36}
              className="mx-auto text-gray-300 mb-4"
            />

            <p className="text-sm font-medium">
              No stock movements yet.
            </p>

            <p className="text-xs text-gray-400 mt-2">
              Inventory adjustments will appear here.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1000px] text-left">

              <thead className="bg-[#F7F6F3]">

                <tr className="text-xs text-gray-500">

                  {[
                    "Date",
                    "Product",
                    "Size",
                    "Previous",
                    "Change",
                    "New Stock",
                    "Reason",
                    "Administrator",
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

                {logs.map((log) => (
                  <tr key={log.id}>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatDate(log.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium">
                      {log.productName}
                    </td>

                    <td className="px-5 py-4 text-sm">
                      {log.size}
                    </td>

                    <td className="px-5 py-4 text-sm">
                      {log.previousStock}
                    </td>

                    <td
                      className={`px-5 py-4 text-sm font-semibold ${
                        log.change > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {log.change > 0 ? "+" : ""}
                      {log.change}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold">
                      {log.newStock}
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {log.reason}
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {log.adminEmail}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* Adjustment Modal */}
      {selected && selectedProduct && (
        <StockAdjustmentModal
          key={`${selected.productId}-${selected.size}`}
          product={selectedProduct}
          size={selected.size}
          onClose={() => setSelected(null)}
          onSuccess={handleSuccess}
        />
      )}

    </div>
  );
}