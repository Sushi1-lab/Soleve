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

import StatCard from "./StatCards";

import StockAdjustmentModal from "./StockAdjustmentModals";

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
  const [tab, setTab] = useState("stock");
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

  const filteredProducts = useMemo(() => {
    const ids = new Set(filteredVariants.map(item => item.product.id));
    return products.filter(product => ids.has(product.id)).sort((a,b) =>
      String(a.name || "").localeCompare(String(b.name || "")));
  }, [products, filteredVariants]);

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
    <div className="space-y-5">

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
          title="Total Products"
          value={products.length}
          icon={Package}
          description="All inventory products"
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

      <div className="flex gap-2 border-b border-gray-200" role="group" aria-label="Inventory view">
        {[ ["stock", "Stock Overview", Package], ["history", "Stock History", History] ].map(([id, label, Icon]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 ${tab === id ? "border-mocha text-mocha" : "border-transparent text-gray-500 hover:text-onyx"}`}>
            <Icon size={17} />{label}
          </button>
        ))}
      </div>
      {tab === "stock" && <>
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

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-semibold">Stock Overview</h2><p className="text-xs text-gray-500 mt-1">All sizes shown together for each matching product.</p></div>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="text-green-700">● In stock</span><span className="text-amber-700">● Low (1–5)</span><span className="text-red-600">● Out of stock</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-[#F7F6F3] text-gray-500 text-xs">
              <tr>{["Product", "S", "M", "L", "Total", "Visibility", "Action"].map((heading,i) => <th key={heading} scope="col" className={`px-4 py-3 font-medium ${i >= 1 && i <= 4 ? "text-center" : ""}`}>{heading}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><div className="flex items-center gap-3">
                    <div className="w-10 h-12 bg-sand rounded-md overflow-hidden shrink-0 flex items-center justify-center">
                      {product.image ? <img src={product.image} alt="" className="w-full h-full object-cover" /> : <Package size={18} className="text-mocha" />}
                    </div><div><p className="font-semibold">{product.name}</p><p className="text-xs text-gray-500">{product.collection}</p></div>
                  </div></td>
                  {SIZES.map(size => { const stock = getStock(product,size); const status = stock === 0 ? "Out of stock" : stock <= LOW_STOCK ? "Low stock" : "In stock"; return (
                    <td key={size} className="px-3 py-3 text-center"><span title={`${size}: ${status}`} aria-label={`${size}: ${stock} units, ${status}`} className={`inline-flex min-w-10 justify-center rounded-md px-3 py-2 font-semibold tabular-nums ${stock === 0 ? "bg-red-50 text-red-700" : stock <= LOW_STOCK ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"}`}>{stock}</span></td>
                  ); })}
                  <td className="px-4 py-3 text-center font-semibold tabular-nums">{SIZES.reduce((sum,size) => sum + getStock(product,size),0)}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{product.active ? "Active" : "Inactive"}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><SlidersHorizontal size={15} className="text-mocha" /><select aria-label={`Adjust stock for ${product.name}`} value="" onChange={e => { if(e.target.value) setSelected({productId:product.id,size:e.target.value}); }} className="border border-gray-200 rounded-lg px-2 py-2 text-xs bg-white"><option value="" disabled>Adjust</option>{SIZES.map(size => <option key={size} value={size}>Size {size}</option>)}</select></div></td>
                </tr>
              ))}
              {!filteredProducts.length && <tr><td colSpan={7} className="py-12 text-center text-gray-500">No inventory matches your filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-500">Showing {filteredProducts.length} of {products.length} products</div>
      </div>
      </>}

      {/* Stock Movement History */}
      {tab === "history" && <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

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

      }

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