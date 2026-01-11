import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useEffect, useState } from "react";

/* ===== PAGES ===== */
import Landing from "./pages/Landing";
import { Products } from "./pages/Products";
import { Profile } from "./pages/Profile";
import { Auth } from "./pages/Auth";
import Seller from "./pages/Seller";
import { SellerProfile } from "./pages/SellerProfile";
import MyOrders from "./pages/MyOrders";
import SellerOrders from "./pages/SellerOrders";
import SellerAnalyticsPage from "./pages/SellerAnalyticsPage";

/* ===== COMPONENTS ===== */
import ServerLoading from "./components/ServerLoading";

/* ================= GOOGLE SUCCESS ================= */

function GoogleSuccess({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const token = params.get("token");

    if (!token) {
      navigate("/signin");
      return;
    }

    localStorage.setItem("token", token);

    const payload = JSON.parse(atob(token.split(".")[1]));

    const user = {
      _id: payload.userId,
      role: payload.role || "buyer",
    };

    onAuthSuccess(user);
  }, [navigate, onAuthSuccess, params]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
  <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
</div>
  );
}

/* ================= MAIN APP ================= */

function App() {
  const [userId, setUserId] = useState(localStorage.getItem("userId"));
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole"));

  /* ===== SERVER WAKE UP ===== */
  const [serverReady, setServerReady] = useState(false);

  const pingServer = async () => {
    try {
      await fetch("https://zephback.onrender.com/api/health");
      setServerReady(true);
    } catch {
      setTimeout(pingServer, 3000);
    }
  };

  useEffect(() => {
    // 🚀 DEV MODE: no server wake-up delay
    if (import.meta.env.DEV) {
      setServerReady(true);
      return;
    }

    // 🌍 PROD MODE: wake backend
    pingServer();

    // ⏱️ fallback (avoid infinite loader)
    const timeout = setTimeout(() => {
      setServerReady(true);
    }, 15000);

    return () => clearTimeout(timeout);
  }, []);

  /* ===== LOGIN / LOGOUT ===== */

  const handleLogin = (user) => {
    setUserId(user._id);
    setUserRole(user.role || "buyer");

    localStorage.setItem("userId", user._id);
    localStorage.setItem("userRole", user.role || "buyer");

    if (user.role === "seller") {
      window.location.href = "/seller";
    } else {
      window.location.href = "/products";
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUserId(null);
    setUserRole(null);
    window.location.href = "/";
  };

  /* ===== PROTECTED ROUTE ===== */

  const ProtectedRoute = ({ element }) => {
    if (!userId) {
      return <Auth onAuthSuccess={handleLogin} />;
    }
    return element;
  };

  /* ===== GLOBAL LOADER ===== */

  if (!serverReady) {
    return <ServerLoading />;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* ===== PUBLIC ===== */}
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<Auth onAuthSuccess={handleLogin} />} />

        <Route
          path="/google-success"
          element={<GoogleSuccess onAuthSuccess={handleLogin} />}
        />

        {/* ===== BUYER ===== */}
        <Route
          path="/products"
          element={<ProtectedRoute element={<Products userId={userId} />} />}
        />

        <Route
          path="/my-orders"
          element={<ProtectedRoute element={<MyOrders userId={userId} />} />}
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute
              element={<Profile userId={userId} onLogout={handleLogout} />}
            />
          }
        />

        {/* ===== SELLER ===== */}
        <Route
          path="/seller"
          element={
            <ProtectedRoute
              element={
                userRole === "seller" ? (
                  <Seller userId={userId} />
                ) : (
                  <Products userId={userId} />
                )
              }
            />
          }
        />

        <Route
          path="/seller-profile"
          element={
            <ProtectedRoute
              element={
                userRole === "seller" ? (
                  <SellerProfile userId={userId} onLogout={handleLogout} />
                ) : (
                  <Profile userId={userId} onLogout={handleLogout} />
                )
              }
            />
          }
        />

        <Route
          path="/seller-orders"
          element={
            <ProtectedRoute
              element={
                userRole === "seller" ? (
                  <SellerOrders userId={userId} />
                ) : (
                  <Products userId={userId} />
                )
              }
            />
          }
        />

        {/* ===== SELLER ANALYTICS ===== */}
        <Route
          path="/seller-analytics"
          element={
            <ProtectedRoute
              element={
                userRole === "seller" ? (
                  <SellerAnalyticsPage userId={userId} />
                ) : (
                  <Products userId={userId} />
                )
              }
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;