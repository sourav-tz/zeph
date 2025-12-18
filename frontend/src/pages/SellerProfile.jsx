import { useState, useEffect, useRef } from "react";
import {
  User,
  Mail,
  Phone,
  Edit2,
  Save,
  X,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export function SellerProfile({ userId, onLogout }) {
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
    avatar_url: "",
  });

  const fileInputRef = useRef(null);
  const avatarWrapperRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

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
          avatar_url: data.avatar_url || "",
        });
      }
    } catch {
      setError("Server error while loading profile.");
    }
    setLoading(false);
  };

  /* ================= UPLOAD AVATAR ================= */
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
        body: JSON.stringify({
          ...profile,
          full_name: formData.full_name,
          phone: formData.phone,
          avatar_url: formData.avatar_url,
        }),
      });

      const data = await res.json();

      if (!data.error) {
        setProfile((p) => ({
          ...p,
          full_name: formData.full_name,
          phone: formData.phone,
          avatar_url: formData.avatar_url,
        }));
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

  /* close avatar menu on outside click */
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

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  const avatarSrc = profile?.avatar_url
    ? profile.avatar_url.startsWith("/")
      ? `${API_URL}${profile.avatar_url}`
      : profile.avatar_url
    : "https://via.placeholder.com/100?text=Farmer";

  return (
    <>
      {/* hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => uploadAvatar(e.target.files?.[0])}
      />

      {/* avatar preview */}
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

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6
                          flex flex-col sm:flex-row gap-6">

            {/* Avatar */}
            <div ref={avatarWrapperRef} className="relative">
              <button
                onClick={() => setShowAvatarMenu((p) => !p)}
                className="w-20 h-20 rounded-full bg-white overflow-hidden shadow ring-2 ring-white/60"
              >
                <img src={avatarSrc} className="w-full h-full object-cover" />
              </button>

              {showAvatarMenu && (
                <div className="absolute top-24 left-0 bg-white text-gray-800 rounded-xl shadow w-44 z-10 overflow-hidden">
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
                {profile?.full_name || "Farmer"}
              </h2>
              <p className="text-sm text-green-100 mt-1">Farmer account</p>
            </div>

            {/* ✅ RESPONSIVE BUTTONS */}
            <div className="flex flex-col gap-3 w-full sm:w-auto sm:items-end">
              <button
                onClick={onLogout}
                className="w-full sm:w-32 py-2.5 rounded-xl
                           bg-white text-green-700 font-semibold shadow
                           flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>

              <button
                onClick={() => navigate("/seller")}
                className="w-full sm:w-32 py-2.5 rounded-xl
                           bg-white text-green-700 font-semibold shadow
                           flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <p className="text-red-700 bg-red-100 p-3 m-4 rounded-lg text-sm">
              {error}
            </p>
          )}

          {/* CONTENT */}
          <div className="p-6 flex flex-col gap-6">

            {/* Name */}
            <div className="flex gap-4 bg-gray-50 p-4 rounded-xl">
              <User className="text-gray-500 mt-1" />
              {isEditing ? (
                <input
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  className="flex-1 border p-2 rounded-lg"
                />
              ) : (
                <div>
                  <p className="text-xs text-gray-400 uppercase">Name</p>
                  <p className="font-semibold text-lg">
                    {profile?.full_name || "N/A"}
                  </p>
                </div>
              )}
            </div>

            {/* Phone */}
            <div className="flex gap-4 bg-gray-50 p-4 rounded-xl">
              <Phone className="text-gray-500 mt-1" />
              {isEditing ? (
                <input
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="flex-1 border p-2 rounded-lg"
                />
              ) : (
                <div>
                  <p className="text-xs text-gray-400 uppercase">
                    Phone (required)
                  </p>
                  <p className="font-semibold text-lg">
                    {profile?.phone || "N/A"}
                  </p>
                </div>
              )}
            </div>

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

            {/* ACTIONS */}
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