import { useEffect, useState } from "react";
import SellerAnalytics from "./SellerAnalyticsPage";
import { useNavigate } from "react-router-dom";

import {
  PackageCheck,
  MapPin,
  Phone,
  User,
  Mail,
  BarChart3 
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function SellerOrders({ userId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const navigate = useNavigate();
  

  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders/seller/${userId}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load orders error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) loadOrders();
  }, [userId]);

  const updateStatus = async (orderId, status) => {
    await fetch(`${API_URL}/api/orders/${orderId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadOrders();
  };

  if (!userId) {
    return <p className="p-6 text-center">Please login as seller.</p>;
  }

  if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div
        className="
          w-10 h-10
          border-4 border-green-500
          border-t-transparent
          rounded-full
          animate-spin
        "
      />
    </div>
  );
}

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ===== HEADER ===== */}
      {/* ===== HEADER ===== */}
<header className="sticky top-0 z-40 h-16 bg-green-700 shadow-md">
  <div className="h-full max-w-6xl mx-auto px-6 flex items-center justify-between">

    {/* LEFT: Title */}
    <div className="flex items-center gap-3 text-white">
      <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
        <PackageCheck className="w-5 h-5" />
      </div>
      <h1 className="text-xl font-semibold tracking-wide">
        Orders Dashboard
      </h1>
    </div>

    {/* RIGHT: Analytics Button */}
    <button
  onClick={() => navigate("/seller-analytics")}
  className="
    flex items-center gap-2
    px-5 py-2
    rounded-full
    bg-white
    text-sm font-semibold
    shadow-md

    transform
    transition-transform duration-400 ease-out
    hover:scale-105
    active:scale-95
  "
>
  <BarChart3 className="w-4 h-4" />
  Analytics
</button>

  </div>
</header>

      {/* ===== CONTENT ===== */}
      <div className="max-w-5xl mx-auto p-6 space-y-8">

        {orders.length === 0 ? (
          <p className="text-gray-600 text-center">
            No orders yet.
          </p>
        ) : (
          orders.map((o) => (
            <div
              key={o._id}
              className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden"
            >
              {/* Top bar */}
              <div className="flex justify-between items-center px-6 py-4 bg-gray-50 text-xs text-gray-500">
                <span>Order ID: {o._id}</span>
                <span>{new Date(o.createdAt).toLocaleString()}</span>
              </div>

              <div className="p-6 space-y-6">

                {/* ===== BUYER INFO (WITH EMAIL) ===== */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-green-50 rounded-2xl p-4 text-sm">

                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-green-700" />
                    <span className="font-semibold">
                      {o.buyer?.name || "N/A"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-green-700" />
                    <span className="truncate">
                      {o.buyer?.email || "N/A"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-green-700" />
                    <span>{o.buyer?.phone || "N/A"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-green-700" />
                    <span className="truncate">
                      {o.buyer?.address || "N/A"}
                    </span>
                  </div>
                </div>

                {/* ===== PRODUCTS ===== */}
                <div className="space-y-4">
                  {o.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-4 p-4 rounded-2xl border hover:bg-gray-50 transition"
                    >
                      <img
                        src={it.product?.image_url}
                        alt={it.product?.name}
                        className="w-20 h-20 rounded-xl object-cover border"
                      />

                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">
                          {it.product?.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Quantity: {it.quantity}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-green-700">
                          ₹{it.quantity * it.price}
                        </p>
                        <p className="text-xs text-gray-400">
                          ₹{it.price} each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ===== FOOTER ===== */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t">

                  <div className="text-lg font-bold text-green-800">
                    Total: ₹{o.total}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-4 py-1.5 rounded-full text-xs font-semibold
                                     bg-green-100 text-green-700">
                      {o.status}
                    </span>

                    <select
                      value={o.status}
                      onChange={(e) =>
                        updateStatus(o._id, e.target.value)
                      }
                      className="border rounded-xl px-4 py-2 text-sm
                                 focus:ring-2 focus:ring-green-300"
                    >
                      <option value="ORDERED">ORDERED</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                    </select>
                  </div>
                </div>

              </div>
            </div>
          ))
        )}
      </div>
      
    </div>
  );
}