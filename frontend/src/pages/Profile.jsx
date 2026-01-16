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
  Lock,
} from "lucide-react";

export function Profile({ userId, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showAvatarPreview, setShowAvatarPreview] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address: "",
    avatar_url: "",
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const fileInputRef = useRef(null);
  const avatarWrapperRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL;

  /* ===== Fetch profile ===== */
  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/api/profile/${userId}`);
      const data = await res.json();

      setProfile(data);
      setFormData({
        full_name: data.full_name || "",
        phone: data.phone || "",
        address: data.address || "",
        avatar_url: data.avatar_url || "",
      });
    } catch {
      setError("Failed to load profile");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  /* ===== Avatar upload ===== */
  const uploadAvatar = async (file) => {
    if (!file) return;
    try {
      setUploadingAvatar(true);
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
      }
    } finally {
      setUploadingAvatar(false);
      setShowAvatarMenu(false);
    }
  };

  /* ===== Update profile ===== */
  const updateProfile = async () => {
    if (!formData.phone.trim()) {
      setError("Phone number is required");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/profile/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!data.error) {
        setProfile({ ...profile, ...formData });
        setIsEditing(false);
      }
    } catch {
      setError("Update failed");
    }
  };

  /* ===== Change password ===== */
  const changePassword = async () => {
    if (
      !passwordData.oldPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setError("All password fields required");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: profile.email,
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword,
        }),
      });
      const data = await res.json();

      if (!data.error) {
        setIsChangingPassword(false);
        setPasswordData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch {
      setError("Password change failed");
    }
  };

  /* ===== Outside click for avatar menu ===== */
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

  /* 🔥 FINAL & ONLY CONDITION */
  const showPasswordOption = profile?.hasPassword === true;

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

      {showAvatarPreview && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center"
          onClick={() => setShowAvatarPreview(false)} // outside click closes
        >
          <img
            src={avatarSrc}
            onClick={(e) => e.stopPropagation()} // image click won't close
            className="w-64 h-64 rounded-full object-cover border-4 border-white"
          />
        </div>
      )}

      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-green-50 p-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6
                          flex flex-col sm:flex-row gap-6 sm:items-center">
            <div ref={avatarWrapperRef} className="relative">
              <button
                onClick={() => setShowAvatarMenu((p) => !p)}
                className="w-20 h-20 rounded-full bg-white overflow-hidden ring-2 ring-white/60"
              >
                <img src={avatarSrc} className="w-full h-full object-cover" />
              </button>

              {showAvatarMenu && (
                <div className="absolute top-24 left-0 bg-white rounded-xl shadow w-44 overflow-hidden">
                  <button
                    className="w-full px-4 py-2 text-sm text-black hover:bg-gray-100"
                    onClick={() => {
                      setShowAvatarPreview(true);
                      setShowAvatarMenu(false);
                    }}
                  >
                    See profile picture
                  </button>
                  <button
                    className="w-full px-4 py-2 text-sm text-black hover:bg-gray-100"
                    onClick={() => fileInputRef.current.click()}
                  >
                    {uploadingAvatar ? "Uploading..." : "Upload picture"}
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 flex items-center">
              <h2 className="text-3xl font-bold">
                {profile?.full_name || "User"}
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:items-end">
              <button
                onClick={onLogout}
                className="
      bg-white text-green-700
      w-36 py-2
      rounded-xl font-semibold
      flex items-center justify-center gap-2
    "
              >
                <LogOut size={18} /> Logout
              </button>

              <button
                onClick={() => (window.location.href = "/products")}
                className="
      bg-white text-green-700
      w-36 py-2
      rounded-xl font-semibold
      flex items-center justify-center gap-2
    "
              >
                <ArrowLeft size={18} /> Back
              </button>
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-6 space-y-6">
            {[
              { label: "Full Name", key: "full_name", icon: User },
              { label: "Phone", key: "phone", icon: Phone },
              { label: "Address", key: "address", icon: MapPin },
            ].map((f) => (
              <div key={f.key} className="flex gap-4 bg-gray-50 p-4 rounded-xl">
                <f.icon className="text-gray-500 mt-1" />

                {isEditing ? (
                  f.key === "phone" ? (
                    /* ✅ PHONE → numbers only */
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.phone}
                      onChange={(e) => {
                        const onlyNumbers = e.target.value.replace(/[^0-9]/g, "");
                        setFormData({ ...formData, phone: onlyNumbers });
                      }}
                      className="flex-1 border p-2 rounded-lg"
                    />
                  ) : (
                    /* ✅ OTHER FIELDS → normal input */
                    <input
                      value={formData[f.key]}
                      onChange={(e) =>
                        setFormData({ ...formData, [f.key]: e.target.value })
                      }
                      className="flex-1 border p-2 rounded-lg"
                    />
                  )
                ) : (
                  <div>
                    <p className="text-xs text-gray-400 uppercase">{f.label}</p>
                    <p className="font-semibold text-lg">
                      {profile?.[f.key] || "N/A"}
                    </p>
                  </div>
                )}
              </div>
            ))}

            <div className="flex gap-4 bg-gray-50 p-4 rounded-xl">
              <Mail className="text-gray-500 mt-1" />
              <div>
                <p className="text-xs text-gray-400 uppercase">Email</p>
                <p className="font-semibold text-lg">{profile?.email}</p>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            {/* ACTION BUTTONS */}
            {!isEditing && !isChangingPassword && (
              <div className={`grid ${showPasswordOption ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-semibold"
                >
                  <Edit2 /> Edit Profile
                </button>

                {showPasswordOption && (
                  <button
                    onClick={() => setIsChangingPassword(true)}
                    className="bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-semibold"
                  >
                    <Lock /> Change Password
                  </button>
                )}
              </div>
            )}

            {isEditing && (
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={updateProfile}
                  className="bg-green-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
                >
                  <Save /> Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-200 py-4 rounded-xl flex items-center justify-center gap-2"
                >
                  <X /> Cancel
                </button>
              </div>
            )}

            {isChangingPassword && showPasswordOption && (
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Old password"
                  value={passwordData.oldPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      oldPassword: e.target.value,
                    })
                  }
                  className="w-full border p-3 rounded-lg"
                />
                <input
                  type="password"
                  placeholder="New password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  className="w-full border p-3 rounded-lg"
                />
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="w-full border p-3 rounded-lg"
                />

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={changePassword}
                    className="bg-green-600 text-white py-4 rounded-xl"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => setIsChangingPassword(false)}
                    className="bg-gray-200 py-4 rounded-xl"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}