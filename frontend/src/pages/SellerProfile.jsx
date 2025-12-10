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
import { useNavigate } from "react-router-dom";   // ✅ add this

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
  const navigate = useNavigate();                // ✅ hook

  // fetch seller profile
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
    } catch (err) {
      setError("Server error while loading profile.");
    }
    setLoading(false);
  };

  // upload avatar
  const uploadAvatar = async (file) => {
    if (!file) return;

    try {
      setError("");
      setUploadingAvatar(true);

      const fd = new FormData();
      fd.append("avatar", file);

      const res = await fetch(`${API_URL}/api/profile/${userId}/avatar`, {
        method: "POST",
        body: fd,
      });

      const data = await res.json();

      if (data.error) {
        setError("Failed to upload avatar.");
      } else {
        setProfile((prev) => ({ ...prev, avatar_url: data.avatar_url }));
        setFormData((prev) => ({ ...prev, avatar_url: data.avatar_url }));
      }
    } catch (err) {
      setError("Server error while uploading avatar.");
    } finally {
      setUploadingAvatar(false);
      setShowAvatarMenu(false);
    }
  };

  // update name + phone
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
          ...profile, // keep other fields as-is in DB
          full_name: formData.full_name,
          phone: formData.phone,
          avatar_url: formData.avatar_url,
        }),
      });

      const data = await res.json();

      if (data.error) {
        setError("Failed to update profile.");
      } else {
        setProfile((prev) => ({
          ...prev,
          full_name: formData.full_name,
          phone: formData.phone,
          avatar_url: formData.avatar_url,
        }));
        setIsEditing(false);
      }
    } catch (err) {
      setError("Server error while updating profile.");
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // close avatar menu on outside click
  useEffect(() => {
    if (!showAvatarMenu) return;

    const handleClickOutside = (e) => {
      if (
        avatarWrapperRef.current &&
        !avatarWrapperRef.current.contains(e.target)
      ) {
        setShowAvatarMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showAvatarMenu]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 font-semibold text-lg">
            Loading profile...
          </p>
        </div>
      </div>
    );

  const displayName = profile?.full_name || "Farmer";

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
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadAvatar(file);
        }}
      />

      {/* avatar preview modal */}
      {showAvatarPreview && (
        <div className="fixed inset-0 bg-black/70 flex flex-col items-center justify-center z-50 gap-6">
          <img
            src={avatarSrc}
            alt="Profile"
            className="w-64 h-64 rounded-full object-cover border-4 border-white shadow-2xl"
          />
          <button
            onClick={() => setShowAvatarPreview(false)}
            className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg hover:bg-white transition"
          >
            <X className="w-6 h-6 text-gray-800" />
          </button>
        </div>
      )}

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* header */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-8 flex items-center gap-6 relative">
            {/* avatar+menu */}
            <div className="relative" ref={avatarWrapperRef}>
              <button
                type="button"
                onClick={() => setShowAvatarMenu((prev) => !prev)}
                className="w-20 h-20 rounded-full bg-white overflow-hidden shadow-lg flex items-center justify-center ring-2 ring-white/60"
              >
                {profile?.avatar_url ? (
                  <img
                    src={avatarSrc}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-green-600" />
                )}
              </button>

              {showAvatarMenu && (
                <div className="absolute top-22 left-0 mt-2 w-44 bg-white text-gray-800 rounded-xl shadow-lg z-20 overflow-hidden">
                  <button
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    onClick={() => {
                      setShowAvatarPreview(true);
                      setShowAvatarMenu(false);
                    }}
                  >
                    See profile picture
                  </button>
                  <button
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                    onClick={() => {
                      if (fileInputRef.current) {
                        fileInputRef.current.click();
                      }
                    }}
                  >
                    {uploadingAvatar ? "Uploading..." : "Upload picture"}
                  </button>
                </div>
              )}
            </div>

            {/* name + role */}
            <div className="flex-1">
              <h2 className="text-3xl font-bold">{displayName}</h2>
              <p className="text-sm text-green-100 mt-1">Farmer account</p>
            </div>

            {/* buttons */}
            <div className="flex flex-col items-end gap-3">
              <button
                onClick={onLogout}
                className="w-32 py-2.5 rounded-xl bg-white text-green-700 font-semibold shadow-md
                           transition-all duration-200 
                           hover:-translate-y-0.2 hover:scale-[1.02]
                           hover:shadow-[0_4px_12px_rgba(16,185,129,0.35)]
                           flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>

              {/* 🔙 Back to seller dashboard */}
                          <button
                              onClick={() => (window.location.href = "/seller")}
                              className="w-32 py-2.5 rounded-xl bg-white text-green-700 font-semibold shadow-md
             transition-all duration-200
             hover:-translate-y-0.2 hover:scale-[1.02]
             hover:shadow-[0_4px_12px_rgba(16,185,129,0.35)]
             flex items-center justify-center gap-2"
                          >
                              <ArrowLeft className="w-5 h-5" />
                              Back
                          </button>
            </div>
          </div>

          {/* error */}
          {error && (
            <p className="text-red-700 bg-red-100 border border-red-300 p-3 m-4 rounded-lg text-sm">
              {error}
            </p>
          )}

          {/* MAIN – only name, phone, email */}
          <div className="p-6 flex flex-col gap-6">
            {/* Name */}
            <div className="flex items-start gap-4 bg-gray-50 p-4 rounded-xl hover:bg-green-50 transition">
              <User className="text-gray-500 mt-1" />
              {isEditing ? (
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  placeholder="Enter your name"
                  className="flex-1 border-2 border-gray-300 p-2 rounded-lg focus:border-green-500 placeholder:text-gray-400"
                />
              ) : (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase">
                    Name
                  </p>
                  <p className="text-lg font-semibold text-gray-800">
                    {profile?.full_name || "N/A"}
                  </p>
                </div>
              )}
            </div>

            {/* Phone */}
            <div className="flex items-start gap-4 bg-gray-50 p-4 rounded-xl hover:bg-green-50 transition">
              <Phone className="text-gray-500 mt-1" />
              {isEditing ? (
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="Contact number"
                  className="flex-1 border-2 border-gray-300 p-2 rounded-lg focus:border-green-500 placeholder:text-gray-400"
                />
              ) : (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase">
                    Phone (required)
                  </p>
                  <p className="text-lg font-semibold text-gray-800">
                    {profile?.phone || "N/A"}
                  </p>
                </div>
              )}
            </div>

            {/* Email – read only */}
            <div className="flex items-start gap-4 bg-gray-50 p-4 rounded-xl hover:bg-green-50 transition">
              <Mail className="text-gray-500 mt-1" />
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Email
                </p>
                <p className="text-lg font-semibold text-gray-800">
                  {profile?.email || "N/A"}
                </p>
              </div>
            </div>

            {/* buttons */}
            <div className="mt-4 flex gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={updateProfile}
                    className="flex-1 py-3 rounded-xl bg-green-600 text-white font-semibold shadow hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        full_name: profile?.full_name || "",
                        phone: profile?.phone || "",
                        avatar_url: profile?.avatar_url || "",
                      });
                    }}
                    className="flex-1 py-3 rounded-xl bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 transition flex items-center justify-center gap-2"
                  >
                    <X className="w-5 h-5" />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold shadow hover:shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-5 h-5" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}