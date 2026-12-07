import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Package,
  Layers,
  Wallet,
  AlertTriangle,
  LoaderCircle,
  ShoppingBag,
  RefreshCw,
  CheckCircle2,
  Clock,
  Truck,
  ArrowUpRight,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { subscribeToAdminOrders } from "../../services/adminOrderService";

import { useAuth } from "../../context/AuthContext";

import {
  subscribeToAdminProducts,
} from "../../services/adminProductService";

import StatCard from "../../components/admin/StatCards";

import MaintenanceToggle from "../../components/admin/MaintenanceToggle";

const SIZES = ["S", "M", "L"];
const LOW_STOCK_THRESHOLD = 5;

function getStock(product, size) {
  const quantity = Number(
    product.stock?.[size] ?? 0
  );

  return Number.isFinite(quantity)
    ? Math.max(0, quantity)
    : 0;
}

function getTotalStock(product) {
  return SIZES.reduce(
    (total, size) =>
      total + getStock(product, size),
    0
  );
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(value);
}

export default function AdminDashboard() {
  const { user, profile } = useAuth();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [ordersRetry, setOrdersRetry] = useState(0);

  useEffect(() => {
    setOrdersLoading(true);
    setOrdersError("");
    return subscribeToAdminOrders(
      (rows) => { setOrders(rows); setOrdersLoading(false); setOrdersError(""); },
      (err) => { console.error(err); setOrdersError("Unable to retrieve orders."); setOrdersLoading(false); }
    );
  }, [ordersRetry]);

  const orderStats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => o.orderStatus === "Pending").length,
    delivered: orders.filter(o => o.orderStatus === "Delivered").length,
    revenue: orders.filter(o => o.orderStatus === "Delivered" && o.paymentStatus === "Paid")
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0),
  }), [orders]);
  const recentOrders = useMemo(() => [...orders].sort((a,b) =>
    (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
  ).slice(0, 5), [orders]);
  const orderValue = value => ordersLoading || ordersError ? "—" : value;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError("");

    const unsubscribe =
      subscribeToAdminProducts(
        (data) => {
          setProducts(data);
          setLoading(false);
        },
        (err) => {
          console.error(err);

          setError(
            "Unable to retrieve products from Firebase."
          );

          setLoading(false);
        }
      );

    return unsubscribe;
  }, [retry]);

  const statistics = useMemo(() => {
    const activeProducts = products.filter(
      (product) => product.active === true
    );

    const totalStock = activeProducts.reduce(
      (total, product) =>
        total + getTotalStock(product),
      0
    );

    const inventoryValue = activeProducts.reduce(
      (total, product) => {
        const price = Number(product.price);

        return (
          total +
          (Number.isFinite(price) ? price : 0) *
            getTotalStock(product)
        );
      },
      0
    );

    const lowStockItems = activeProducts.flatMap(
      (product) =>
        SIZES.filter(
          (size) =>
            getStock(product, size) <=
            LOW_STOCK_THRESHOLD
        ).map((size) => ({
          id: `${product.id}-${size}`,
          name: product.name,
          size,
          stock: getStock(product, size),
        }))
    );

    return {
      totalProducts: products.length,
      activeProducts: activeProducts.length,
      totalStock,
      inventoryValue,
      lowStockItems,
    };
  }, [products]);

  const chartData = useMemo(
    () =>
      products
        .filter(
          (product) => product.active === true
        )
        .map((product) => ({
          name: product.name,
          S: getStock(product, "S"),
          M: getStock(product, "M"),
          L: getStock(product, "L"),
        })),
    [products]
  );

  const displayName =
    profile?.fullName ||
    user?.displayName ||
    "Administrator";

  const firstName = displayName.split(" ")[0];

  if (loading) {
    return (
      <div className="space-y-8">
        <MaintenanceToggle />
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4">

        <LoaderCircle
          size={34}
          className="animate-spin text-mocha"
        />

        <p className="text-sm text-gray-500">
          Loading your dashboard...
        </p>

      </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <MaintenanceToggle />
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">

        <AlertTriangle
          size={40}
          className="text-mocha mb-5"
        />

        <h2 className="text-xl font-semibold">
          Something went wrong.
        </h2>

        <p className="text-sm text-gray-500 mt-3">
          {error}
        </p>

        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          className="mt-6 flex items-center gap-2 bg-onyx text-white px-5 py-3 rounded-lg text-sm"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

      </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Dashboard Heading */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-5"
      >

        <div>

          <p className="text-xs uppercase tracking-[0.25em] text-mocha mb-3">
            Business Overview
          </p>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-onyx">
            Welcome back, {firstName}.
          </h1>

          <p className="text-sm text-gray-500 mt-3">
            Here's what's happening with your SOLEVE store.
          </p>

        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500 bg-white border border-gray-200 px-4 py-3 rounded-lg">

          <span className="w-2 h-2 bg-green-500 rounded-full" />

          Firebase Sync

        </div>

      </motion.div>

      <MaintenanceToggle />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Active Products"
          value={statistics.activeProducts}
          icon={Package}
          description={`${statistics.totalProducts} total products`}
          index={0}
        />

        <StatCard
          title="Available Inventory"
          value={statistics.totalStock}
          icon={Layers}
          description="Units across active products"
          index={1}
        />

        <StatCard
          title="Inventory Retail Value"
          value={formatCurrency(
            statistics.inventoryValue
          )}
          icon={Wallet}
          description="Potential value before expenses"
          index={2}
        />

        <StatCard
          title="Low Stock Variants"
          value={statistics.lowStockItems.length}
          icon={AlertTriangle}
          description="5 or fewer units remaining"
          index={3}
          warning={
            statistics.lowStockItems.length > 0
          }
        />

      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-onyx">Sales Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard title="Total Revenue" value={orderValue(formatCurrency(orderStats.revenue))} icon={Wallet} description="Paid and delivered orders · includes shipping" index={0} />
          <StatCard title="Total Orders" value={orderValue(orderStats.total)} icon={ShoppingBag} description="All customer orders" index={1} />
          <StatCard title="Pending Orders" value={orderValue(orderStats.pending)} icon={Clock} description="Awaiting confirmation" index={2} />
          <StatCard title="Delivered Orders" value={orderValue(orderStats.delivered)} icon={Truck} description="Successfully fulfilled" index={3} />
        </div>
      </section>

      {/* Inventory Chart and Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Inventory Chart */}
        <div className="xl:col-span-2 bg-white border border-gray-200 rounded-xl p-6">

          <div className="mb-8">

            <h2 className="text-lg font-semibold text-onyx">
              Inventory Overview
            </h2>

            <p className="text-xs text-gray-400 mt-2">
              Available stock by product and size.
            </p>

          </div>

          {chartData.length > 0 ? (
            <div className="w-full h-[300px]">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={chartData}
                  barCategoryGap="25%"
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EEEEEE"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 12,
                      fill: "#777777",
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{
                      fontSize: 12,
                      fill: "#777777",
                    }}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #EEEEEE",
                      fontSize: "12px",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="S"
                    name="Small"
                    fill="#D8C9B8"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="M"
                    name="Medium"
                    fill="#96785D"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="L"
                    name="Large"
                    fill="#262626"
                    radius={[4, 4, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
              No active inventory available.
            </div>
          )}

        </div>

        {/* Stock Alerts */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">

          <div className="flex items-center gap-3">

            <AlertTriangle
              size={20}
              className="text-mocha"
            />

            <h2 className="text-lg font-semibold">
              Stock Alerts
            </h2>

          </div>

          <p className="text-xs text-gray-400 mt-2 mb-6">
            Products requiring your attention.
          </p>

          {statistics.lowStockItems.length === 0 ? (
            <div className="py-12 text-center">

              <CheckCircle2
                size={36}
                className="mx-auto text-green-500 mb-4"
              />

              <p className="text-sm font-medium">
                Inventory looks good.
              </p>

              <p className="text-xs text-gray-400 mt-2">
                No low-stock variants.
              </p>

            </div>
          ) : (
            <div className="space-y-3 max-h-[280px] overflow-y-auto">

              {statistics.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 bg-[#F7F6F3] rounded-lg p-4"
                >

                  <div>

                    <p className="text-sm font-medium">
                      {item.name}
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      Size {item.size}
                    </p>

                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      item.stock === 0
                        ? "text-red-600"
                        : "text-amber-600"
                    }`}
                  >
                    {item.stock === 0
                      ? "Out of stock"
                      : `${item.stock} left`}
                  </span>

                </div>
              ))}

            </div>
          )}

        </div>

      </div>

      {/* Product Inventory Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

        <div className="p-6 border-b border-gray-100">

          <h2 className="text-lg font-semibold">
            Product Inventory
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Real-time inventory across all products.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[750px] text-left">

            <thead className="bg-[#F7F6F3]">

              <tr className="text-xs text-gray-500">

                <th className="px-6 py-4 font-medium">
                  Product
                </th>

                <th className="px-4 py-4 font-medium">
                  Price
                </th>

                {SIZES.map((size) => (
                  <th
                    key={size}
                    className="px-4 py-4 font-medium text-center"
                  >
                    {size}
                  </th>
                ))}

                <th className="px-4 py-4 font-medium text-center">
                  Total
                </th>

                <th className="px-6 py-4 font-medium">
                  Status
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-100">

              {products.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-gray-50 transition-colors"
                >

                  <td className="px-6 py-4">

                    <div className="flex items-center gap-4">

                      <div className="w-12 h-14 bg-sand rounded-md overflow-hidden">

                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package
                              size={20}
                              className="text-mocha"
                            />
                          </div>
                        )}

                      </div>

                      <div>

                        <p className="text-sm font-medium">
                          {product.name}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {product.collection}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="px-4 py-4 text-sm">
                    {formatCurrency(
                      Number(product.price) || 0
                    )}
                  </td>

                  {SIZES.map((size) => {
                    const quantity =
                      getStock(product, size);

                    return (
                      <td
                        key={size}
                        className={`px-4 py-4 text-sm text-center ${
                          quantity === 0
                            ? "text-red-600 font-semibold"
                            : quantity <=
                              LOW_STOCK_THRESHOLD
                            ? "text-amber-600 font-semibold"
                            : "text-gray-600"
                        }`}
                      >
                        {quantity}
                      </td>
                    );
                  })}

                  <td className="px-4 py-4 text-sm font-semibold text-center">
                    {getTotalStock(product)}
                  </td>

                  <td className="px-6 py-4">

                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${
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

                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-12 text-sm text-gray-400"
                  >
                    No products found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Recent Orders */}
      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-onyx">Recent Orders</h2>
            <p className="text-xs text-gray-500 mt-2">Your latest customer purchases.</p>
          </div>
          <Link to="/admin/orders" className="inline-flex items-center gap-2 text-sm font-medium text-mocha hover:underline">
            View all orders <ArrowUpRight size={16} />
          </Link>
        </div>
        {ordersLoading ? (
          <div className="p-12 flex justify-center items-center gap-3 text-sm text-gray-500"><LoaderCircle size={20} className="animate-spin" /> Loading orders...</div>
        ) : ordersError ? (
          <div className="p-10 text-center text-sm text-gray-500">
            <p>{ordersError}</p>
            <button type="button" onClick={() => setOrdersRetry(v => v + 1)} className="mt-4 px-4 py-2 rounded-lg bg-onyx text-white">Try Again</button>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="py-12 text-center">
            <ShoppingBag size={38} className="mx-auto text-gray-300 mb-4" />
            <p className="text-sm font-medium">No orders yet.</p>
            <p className="text-xs text-gray-500 mt-2">New customer orders will appear here automatically.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-[#F7F6F3] text-xs text-gray-500">
                <tr>{["Order ID", "Customer", "Date", "Total", "Payment", "Status", "Action"].map(label => <th key={label} className="px-5 py-4 font-medium">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map(order => {
                  const status = order.orderStatus || "Unknown";
                  const color = ({ Pending: "bg-amber-50 text-amber-700", Confirmed: "bg-blue-50 text-blue-700", Preparing: "bg-stone-100 text-stone-700", Shipped: "bg-indigo-50 text-indigo-700", Delivered: "bg-green-50 text-green-700", Cancelled: "bg-red-50 text-red-700" })[status] || "bg-gray-100 text-gray-600";
                  const date = order.createdAt?.toDate?.();
                  const total = order.totalAmount ?? order.estimatedTotal;
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium"><span title={order.id}>#{order.id.slice(-8).toUpperCase()}</span></td>
                      <td className="px-5 py-4">{order.customerName || "Customer"}</td>
                      <td className="px-5 py-4 whitespace-nowrap text-gray-500">{date ? date.toLocaleDateString("en-PH", {month:"short",day:"numeric",year:"numeric",timeZone:"Asia/Manila"}) : "—"}</td>
                      <td className="px-5 py-4 font-medium whitespace-nowrap">{total == null ? "—" : formatCurrency(Number(total) || 0)}</td>
                      <td className="px-5 py-4"><p>{order.paymentMethod === "cod" ? "COD" : order.paymentMethod === "qrph" ? "QR Ph" : order.paymentMethod || "—"}</p><p className="text-xs text-gray-500 mt-1">{order.paymentStatus || "—"}</p></td>
                      <td className="px-5 py-4"><span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${color}`}>{status}</span></td>
                      <td className="px-5 py-4"><Link to="/admin/orders" className="text-mocha font-medium hover:underline">Manage</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!ordersLoading && !ordersError && recentOrders.length > 0 && <p className="px-6 py-4 border-t border-gray-100 text-xs text-gray-500">Showing {recentOrders.length} of {orders.length} orders</p>}
      </section>
    </div>
  );
}
