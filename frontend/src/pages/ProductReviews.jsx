import { useEffect, useState } from "react";
import { Star } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function ProductReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/reviews/product/${productId}`)
      .then(res => res.json())
      .then(data => {
        setReviews(data);

        // ===== CALCULATE STATS =====
        const breakdown = { 1:0, 2:0, 3:0, 4:0, 5:0 };
        let total = 0;

        data.forEach(r => {
          breakdown[r.rating]++;
          total += r.rating;
        });

        const totalRatings = data.length;
        const average = totalRatings
          ? (total / totalRatings).toFixed(1)
          : 0;

        const maxCount = Math.max(...Object.values(breakdown));

        setStats({
          average,
          totalRatings,
          breakdown,
          maxCount,
        });
      });
  }, [productId]);

  if (!reviews.length) {
    return (
      <p className="mt-10 text-gray-500">
        No reviews yet
      </p>
    );
  }

  return (
    <div className="mt-12">

      {/* ===== RATING SUMMARY (COMPACT) ===== */}
      {stats && (
        <div className="flex flex-col md:flex-row gap-6 items-start mb-8">

          {/* LEFT */}
          <div>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">
                {stats.average}
              </span>
              <span className="text-yellow-400 text-2xl">★</span>
            </div>

            <p className="text-sm text-gray-500 mt-1">
              {stats.totalRatings} Ratings & {stats.totalRatings} Reviews
            </p>
          </div>

          {/* RIGHT */}
          <div className="flex-1 space-y-1">
            {[5,4,3,2,1].map(star => {
              const count = stats.breakdown[star];
              const percent = stats.maxCount
                ? (count / stats.maxCount) * 100
                : 0;

              return (
                <div
                  key={star}
                  className="flex items-center gap-2 text-xs"
                >
                  <span className="w-8 text-right font-medium">
                    {star}★
                  </span>

                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        star >= 4
                          ? "bg-green-600"
                          : star === 3
                          ? "bg-green-400"
                          : star === 2
                          ? "bg-orange-400"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <span className="w-6 text-right text-gray-400">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== REVIEWS LIST ===== */}
      <h3 className="text-xl font-bold mb-5">
        Ratings & Reviews
      </h3>

      <div className="space-y-6">
        {reviews.map(r => (
          <div
            key={r._id}
            className="border rounded-2xl p-5"
          >
            {/* STARS */}
            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < r.rating
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>

            {/* COMMENT (8 lines max) */}
            <p className="text-gray-700 italic line-clamp-8">
              "{r.comment}"
            </p>

            <p className="mt-3 text-sm">
              <span className="font-semibold">
                {r.profileId?.full_name || "User"}
              </span>
              <span className="ml-2 text-green-600">
                Verified Buyer
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}