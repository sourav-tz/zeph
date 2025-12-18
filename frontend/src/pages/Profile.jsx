import { useState, useEffect, useRef } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit2,
  Save,
  X,
  LogOut,
  ArrowLeft,
} from "lucide-react";

export function Profile({ userId, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showAvatarPreview, setShowAvatarPreview] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    country: "",
    avatar_url: "",
  });

  const fileInputRef = useRef(null);
  const avatarWrapperRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL;

  /* ================= FETCH PROFILE ================= */
  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/api/profile/${userId}`);
      const data = await res.json();

      if (data.error) {
        setError("Failed to load profile.");
      } else {
        setProfile(data);
        setFormData({
          full_name: data.full_name || "",
          phone: data.phone || "",
          address: data.address || "",
          city: data.city || "",
          country: data.country || "",
          avatar_url: data.avatar_url || "",
        });
      }
    } catch {
      setError("Server error while loading profile.");
    }
    setLoading(false);
  };

  /* ================= AVATAR UPLOAD ================= */
  const uploadAvatar = async (file) => {
    if (!file) return;
    try {
      setUploadingAvatar(true);
      setError("");

      const fd = new FormData();
      fd.append("avatar", file);

      const res = await fetch(`${API_URL}/api/profile/${userId}/avatar`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();

      if (!data.error) {
        setProfile((p) => ({ ...p, avatar_url: data.avatar_url }));
        setFormData((f) => ({ ...f, avatar_url: data.avatar_url }));
      } else {
        setError("Failed to upload avatar.");
      }
    } catch {
      setError("Server error while uploading avatar.");
    } finally {
      setUploadingAvatar(false);
      setShowAvatarMenu(false);
    }
  };

  /* ================= UPDATE PROFILE ================= */
  const updateProfile = async () => {
    if (!formData.phone.trim()) {
      setError("Phone number is required.");
      return;
    }

    try {
      setError("");
      const res = await fetch(`${API_URL}/api/profile/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!data.error) {
        setProfile({ ...profile, ...formData });
        setIsEditing(false);
      } else {
        setError("Failed to update profile.");
      }
    } catch {
      setError("Server error while updating profile.");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  /* Close avatar menu on outside click */
  useEffect(() => {
    if (!showAvatarMenu) return;
    const handler = (e) => {
      if (
        avatarWrapperRef.current &&
        !avatarWrapperRef.current.contains(e.target)
      ) {
        setShowAvatarMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showAvatarMenu]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const avatarSrc = profile?.avatar_url
    ? profile.avatar_url.startsWith("/")
      ? `${API_URL}${profile.avatar_url}`
      : profile.avatar_url
    : "https://via.placeholder.com/100";

  /* ================= UI ================= */
  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => uploadAvatar(e.target.files?.[0])}
      />

      {/* Avatar preview */}
      {showAvatarPreview && (
        <div className="fixed inset-0 bg-black/70 z-50 flex flex-col items-center justify-center gap-6">
          <img
            src={avatarSrc}
            className="w-64 h-64 rounded-full object-cover border-4 border-white"
          />
          <button
            onClick={() => setShowAvatarPreview(false)}
            className="w-12 h-12 rounded-full bg-white flex items-center justify-center"
          >
            <X />
          </button>
        </div>
      )}

      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50 p-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 flex flex-col sm:flex-row gap-6">

            {/* Avatar */}
            <div ref={avatarWrapperRef} className="relative">
              <button
                onClick={() => setShowAvatarMenu((p) => !p)}
                className="w-20 h-20 rounded-full bg-white overflow-hidden shadow ring-2 ring-white/60"
              >
                <img src={avatarSrc} className="w-full h-full object-cover" />
              </button>

              {showAvatarMenu && (
                <div className="absolute top-24 left-0 bg-white text-gray-800 rounded-xl shadow w-44 overflow-hidden z-10">
                  <button
                    className="w-full px-4 py-2 text-sm hover:bg-gray-100"
                    onClick={() => {
                      setShowAvatarPreview(true);
                      setShowAvatarMenu(false);
                    }}
                  >
                    See profile picture
                  </button>
                  <button
                    className="w-full px-4 py-2 text-sm hover:bg-gray-100"
                    onClick={() => fileInputRef.current.click()}
                  >
                    {uploadingAvatar ? "Uploading..." : "Upload picture"}
                  </button>
                </div>
              )}
            </div>

            {/* Name */}
            <div className="flex-1">
              <h2 className="text-3xl font-bold">
                {profile?.full_name || "User"}
              </h2>
            </div>

            {/* RESPONSIVE BUTTONS */}
            <div className="flex flex-col gap-3 w-full sm:w-auto sm:items-end">
              <button
                onClick={onLogout}
                className="w-full sm:w-32 py-2.5 rounded-xl bg-white text-green-700 font-semibold shadow flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>

              <button
                onClick={() => (window.location.href = "/products")}
                className="w-full sm:w-32 py-2.5 rounded-xl bg-white text-green-700 font-semibold shadow flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <p className="text-red-700 bg-red-100 p-3 m-4 rounded-lg">
              {error}
            </p>
          )}

          {/* CONTENT */}
          <div className="p-6 flex flex-col gap-6">
            {[
              { label: "Full Name", key: "full_name", icon: User },
              { label: "Phone (required)", key: "phone", icon: Phone },
              { label: "Location", key: "address", icon: MapPin },
            ].map((f) => (
              <div
                key={f.key}
                className="flex gap-4 bg-gray-50 p-4 rounded-xl"
              >
                <f.icon className="text-gray-500 mt-1" />
                {isEditing ? (
                  <input
                    value={formData[f.key]}
                    onChange={(e) =>
                      setFormData({ ...formData, [f.key]: e.target.value })
                    }
                    className="flex-1 border p-2 rounded-lg"
                  />
                ) : (
                  <div>
                    <p className="text-xs text-gray-400 uppercase">
                      {f.label}
                    </p>
                    <p className="font-semibold text-lg">
                      {profile?.[f.key] || "N/A"}
                    </p>
                  </div>
                )}
              </div>
            ))}

            {/* Email */}
            <div className="flex gap-4 bg-gray-50 p-4 rounded-xl">
              <Mail className="text-gray-500 mt-1" />
              <div>
                <p className="text-xs text-gray-400 uppercase">Email</p>
                <p className="font-semibold text-lg">
                  {profile?.email || "N/A"}
                </p>
              </div>
            </div>

            {/* ACTION */}
            {isEditing ? (
              <div className="flex gap-3">
                <button
                  onClick={updateProfile}
                  className="flex-1 bg-green-600 text-white py-3 rounded-xl flex items-center justify-center gap-2"
                >
                  <Save />
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-gray-200 py-3 rounded-xl flex items-center justify-center gap-2"
                >
                  <X />
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full bg-green-600 text-white py-3 rounded-xl flex items-center justify-center gap-2"
              >
                <Edit2 />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}