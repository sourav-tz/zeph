import { useEffect, useState } from "react";
import { X, PackageCheck } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const CANCEL_OPTIONS = [
  "I ordered wrong product",
  "I want to buy other items",
  "Delivery is taking too long",
  "Found a better price elsewhere",
  "Other reason",
];

export default function MyOrders({ userId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // ⭐ REVIEW STATES (NEW)
  const [showReviewPopup, setShowReviewPopup] = useState(false);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // ✅ THANK YOU POPUP
const [showThanksPopup, setShowThanksPopup] = useState(false);

  const loadOrders = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`${API_URL}/api/orders/user/${userId}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [userId]);

  const openCancel = (id) => {
    setCancelOrderId(id);
    setSelectedReason("");
    setCustomReason("");
    setShowCancelPopup(true);
  };

  const finalReason =
    selectedReason === "Other reason" ? customReason : selectedReason;

  const cancelOrder = async () => {
    if (!finalReason.trim()) return;
    setCancelling(true);

    try {
      await fetch(`${API_URL}/api/orders/${cancelOrderId}/cancel`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: finalReason }),
      });
      setShowCancelPopup(false);
      loadOrders();
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(false);
    }
  };

  // ⭐ SUBMIT REVIEW (NEW)
  const submitReview = async () => {
    if (!reviewOrder) return;

    try {
  setSubmittingReview(true);

  await fetch(`${API_URL}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId,
      orderId: reviewOrder._id,
      productId: reviewOrder.items[0].product,
      rating,
      comment,
    }),
  });

  // close review popup
  setShowReviewPopup(false);

  // reset form
  setRating(5);
  setComment("");

  // refresh orders (isReviewed = true)
  loadOrders();

  // ✅ SHOW THANK YOU POPUP
  setShowThanksPopup(true);

  // auto hide after 2.5s
  setTimeout(() => {
    setShowThanksPopup(false);
  }, 2500);

} catch (err) {
      console.error("Review submit failed", err);
      alert("Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!userId)
    return <p className="p-10 text-center text-gray-500">Please login</p>;

  if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="
        w-10 h-10
        border-4 border-green-500
        border-t-transparent
        rounded-full
        animate-spin
      " />
    </div>
  );
}
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-white">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-40 bg-green-700 shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3 text-white">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <PackageCheck size={18} />
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-tight">
              My Orders
            </h1>
            <p className="text-xs opacity-90">
              Track your purchases
            </p>
          </div>
        </div>
      </header>

      {/* ===== CONTENT ===== */}
      <div className="max-w-6xl mx-auto p-6">
        {orders.length === 0 ? (
          <div className="flex justify-center items-center py-24">
            <div
              className="w-full max-w-3xl h-64 sm:h-80 rounded-[32px] border
                         bg-center bg-no-repeat bg-contain opacity-30"
              style={{ backgroundImage: "url('/logo.png')" }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-gray-500 text-lg font-medium">
                  No orders yet
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {orders.map((o) => (
              <div
                key={o._id}
                className="bg-white rounded-[28px] shadow-xl
                           border border-gray-100 overflow-hidden
                           hover:shadow-2xl transition"
              >
                <div className="px-6 py-3 bg-gray-50
                                flex justify-between
                                text-xs text-gray-500">
                  <span>Order · {o._id}</span>
                  <span>{new Date(o.createdAt).toLocaleString()}</span>
                </div>

                <div className="p-6 space-y-6">
                  <div className="flex items-center gap-4">
                    <span className="px-4 py-1.5 rounded-full
                                     text-xs font-semibold
                                     bg-green-100 text-green-700">
                      {o.status}
                    </span>
                    <span className="text-sm text-gray-600">
                      Payment · <b>{o.paymentMethod}</b>
                    </span>
                  </div>

                  <div className="space-y-4">
                    {o.items.map((it, i) => (
                      <div
                        key={i}
                        className="flex gap-5 items-center
                                   rounded-2xl border p-4
                                   hover:bg-gray-50 transition"
                      >
                        <img
                          src={it.product?.image_url}
                          alt={it.product?.name}
                          className="w-20 h-20 rounded-2xl
                                     object-cover border"
                        />

                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">
                            {it.product?.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Quantity · {it.quantity}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold text-green-700">
                            ₹{it.price * it.quantity}
                          </p>
                          <p className="text-xs text-gray-400">
                            ₹{it.price} each
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row
                                  sm:items-center sm:justify-between
                                  gap-4 pt-4 border-t">
                    <div className="text-xl font-bold text-green-800">
                      Total · ₹{o.total}
                    </div>

                    <div className="flex gap-3">
                      {o.status === "DELIVERED" && !o.isReviewed && (
                        <button
                          onClick={() => {
                            setReviewOrder(o);
                            setShowReviewPopup(true);
                          }}
                          className="px-6 py-2 rounded-xl
                                     bg-green-700 text-white text-sm"
                        >
                          Leave Review ⭐
                        </button>
                      )}

                      {o.status !== "CANCELLED" &&
                        o.status !== "DELIVERED" && (
                          <button
                            onClick={() => openCancel(o._id)}
                            className="px-6 py-2 rounded-xl
                                       border border-red-500
                                       text-red-600 text-sm"
                          >
                            Cancel Order
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== CANCEL MODAL (UNCHANGED) ===== */}
      {showCancelPopup && (
        <div
          className="fixed inset-0 bg-black/40 z-50
                     flex items-center justify-center"
          onClick={() => setShowCancelPopup(false)}
        >
          <div
            className="bg-white rounded-[28px]
                       w-full max-w-md p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Cancel Order
              </h3>
              <button onClick={() => setShowCancelPopup(false)}>
                <X />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Tell us why you’re cancelling
            </p>

            <div className="space-y-2 mb-4 text-sm">
              {CANCEL_OPTIONS.map((opt) => (
                <label key={opt} className="flex gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={selectedReason === opt}
                    onChange={() => setSelectedReason(opt)}
                  />
                  {opt}
                </label>
              ))}
            </div>

            {selectedReason === "Other reason" && (
              <textarea
                rows={3}
                className="w-full border rounded-xl p-3 mb-4"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Write your reason..."
              />
            )}

            <button
              onClick={cancelOrder}
              disabled={!finalReason || cancelling}
              className="w-full bg-green-700 text-white
                         py-2 rounded-xl
                         disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Confirm Cancel"}
            </button>
          </div>
        </div>
      )}

      {/* ===== REVIEW POPUP (NEW) ===== */}
      {showReviewPopup && (
        <div
          className="fixed inset-0 bg-black/40 z-50
                     flex items-center justify-center"
          onClick={() => setShowReviewPopup(false)}
        >
          <div
            className="bg-white rounded-[28px]
                       w-full max-w-md p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-3">
              Rate your experience
            </h3>

            <div className="flex gap-2 mb-4">
              {[1,2,3,4,5].map(i => (
                <span
                  key={i}
                  onClick={() => setRating(i)}
                  className={`cursor-pointer text-3xl
                    ${i <= rating ? "text-yellow-400" : "text-gray-300"}`}
                >
                  ★
                </span>
              ))}
            </div>

            <textarea
              rows={3}
              className="w-full border rounded-xl p-3 mb-4"
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <button
              onClick={submitReview}
              disabled={submittingReview}
              className="w-full bg-green-700 text-white
                         py-2 rounded-xl
                         disabled:opacity-50"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </div>
      )}
      {showThanksPopup && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <div
      className="
        bg-white rounded-3xl shadow-2xl
        px-8 py-6 text-center
        animate-[fadeIn_.3s_ease-out]
      "
    >
      <div className="text-4xl mb-2">🌱</div>
      <h3 className="text-xl font-semibold text-green-700">
        Thanks for reviewing!
      </h3>
      <p className="text-sm text-gray-600 mt-1">
        Your feedback helps us grow
      </p>
    </div>
  </div>
)}
    </div>
  );
}