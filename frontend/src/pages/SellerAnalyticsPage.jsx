import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowLeft, BarChart3 } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const COLORS = [
  "#14532d",
  "#15803d",
  "#16a34a",
  "#22c55e",
  "#4ade80",
];

/* ===================== TOOLTIP ===================== */
function CustomTooltip({ active, payload, chartMode }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border rounded-lg shadow px-3 py-2 text-sm">
        <p className="font-semibold">{payload[0].name}</p>
        <p className="text-gray-600">
          {chartMode === "revenue"
            ? `Revenue: ₹${payload[0].value}`
            : `Quantity: ${payload[0].value}`}
        </p>
      </div>
    );
  }
  return null;
}

/* ===================== PAGE ===================== */
export default function SellerAnalyticsPage({ userId }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔁 toggle state
  const [chartMode, setChartMode] = useState("revenue"); // revenue | quantity

  /* ===== LOAD ORDERS ===== */
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/orders/seller/${userId}`
        );
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Analytics load error", err);
      } finally {
        setLoading(false);
      }
    };

    if (userId) loadOrders();
  }, [userId]);

  /* ===================== ANALYTICS ===================== */
  const analytics = useMemo(() => {
    let totalRevenue = 0;

    const categories = {
      Vegetables: {},
      Fruits: {},
      "Farm Products": {},
    };

    orders.forEach((order) => {
      totalRevenue += order.total || 0;

      order.items.forEach((item) => {
        const p = item.product;
        if (!p || !categories[p.category]) return;

        if (!categories[p.category][p.name]) {
          categories[p.category][p.name] = {
            revenue: 0,
            qty: 0,
          };
        }

        categories[p.category][p.name].revenue +=
          item.quantity * item.price;
        categories[p.category][p.name].qty += item.quantity;
      });
    });

    const toChart = (obj, mode) =>
      Object.entries(obj).map(([name, data]) => ({
        name,
        value: mode === "revenue" ? data.revenue : data.qty,
        qty: data.qty,
        revenue: data.revenue,
      }));

    return {
      totalOrders: orders.length,
      totalRevenue,
      categories: Object.fromEntries(
        Object.entries(categories).map(([cat, obj]) => [
          cat,
          {
            revenue: Object.values(obj).reduce(
              (sum, v) => sum + v.revenue,
              0
            ),
            chart: toChart(obj, chartMode),
          },
        ])
      ),
    };
  }, [orders, chartMode]);

  /* ===== LOADING ===== */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  /* ===================== UI ===================== */
  return (
    <div className="min-h-screen bg-gray-50">

      {/* ===== HEADER ===== */}
      <header className="sticky top-0 bg-green-700 text-white z-40">
        <div className="max-w-6xl mx-auto h-16 px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BarChart3 />
            <h1 className="text-xl font-semibold">Sales Analytics</h1>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="bg-white text-green-700 px-4 py-2 rounded-full font-semibold flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </header>

      {/* ===== SUMMARY ===== */}
      <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-6">
        <StatCard title="Total Orders" value={analytics.totalOrders} />
        <StatCard
          title="Total Revenue"
          value={`₹${analytics.totalRevenue}`}
        />
        <StatCard
          title="Status"
          value={
            <span className="flex items-center gap-2">
              Live Analytics
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute h-full w-full rounded-full bg-green-500 opacity-50 animate-[ping_2.5s_ease-out_infinite]" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-green-600" />
              </span>
            </span>
          }
        />
      </div>

      {/* ===== TOGGLE ===== */}
      <div className="flex justify-center gap-2 mb-2">
        {["revenue", "quantity"].map((m) => (
          <button
            key={m}
            onClick={() => setChartMode(m)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition
              ${
                chartMode === m
                  ? "bg-green-700 text-white"
                  : "bg-white border text-gray-600"
              }`}
          >
            {m === "revenue" ? "Revenue" : "Quantity"}
          </button>
        ))}
      </div>

      {/* ===== PIE CHARTS ===== */}
      <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-8">
        {Object.entries(analytics.categories).map(([cat, info]) => (
          <div
            key={cat}
            className="bg-white rounded-2xl shadow p-5"
          >
            <h3 className="text-center font-semibold text-lg">{cat}</h3>

            {chartMode === "revenue" && (
              <p className="text-center text-sm text-gray-500 mb-4">
                Category Revenue: ₹{info.revenue}
              </p>
            )}

            {info.chart.length === 0 ? (
              <p className="text-center text-gray-400 py-20">
                No sales data
              </p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={info.chart}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={70}
                      outerRadius={110}
                      paddingAngle={4}
                    >
                      {info.chart.map((_, i) => (
                        <Cell
                          key={i}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={
                        <CustomTooltip chartMode={chartMode} />
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* ===== LEGEND ===== */}
                <div className="mt-6 space-y-3">
                  {info.chart.map((item, i) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor:
                              COLORS[i % COLORS.length],
                          }}
                        />
                        <span className="text-gray-700 font-medium">
                          {item.name}
                        </span>
                      </div>

                      <span className="font-semibold text-gray-800">
                        {chartMode === "revenue"
                          ? `₹${item.revenue}`
                          : `Qty: ${item.qty}`}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================== STAT CARD ===================== */
function StatCard({ title, value }) {
  return (
    <div className="bg-white rounded-2xl shadow p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-green-700 mt-1">
        {value}
      </p>
    </div>
  );
}