import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useEffect, useState } from "react";

import Landing from "./pages/Landing";
import { Products } from "./pages/Products";
import { Profile } from "./pages/Profile";
import { Auth } from "./pages/Auth";
import Seller from "./pages/Seller";
import { SellerProfile } from "./pages/SellerProfile";
import MyOrders from "./pages/MyOrders";
import SellerOrders from "./pages/SellerOrders";

// ✅ Loader
import ServerLoading from "./components/ServerLoading";

/* ================= GOOGLE SUCCESS PAGE ================= */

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
    <div className="min-h-screen flex items-center justify-center text-gray-600 text-lg">
      Signing you in with Google...
    </div>
  );
}

/* ================= MAIN APP ================= */

function App() {
  const [userId, setUserId] = useState(localStorage.getItem("userId"));
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole"));

  // ✅ server loading state
  const [serverReady, setServerReady] = useState(false);

  // ✅ ping backend (Render wake-up)
  const pingServer = async () => {
    try {
      await fetch("https://zephback.onrender.com/api/health");
      setServerReady(true);
    } catch {
      setTimeout(pingServer, 3000);
    }
  };

  useEffect(() => {
    pingServer();
  }, []);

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

  const ProtectedRoute = ({ element }) => {
    if (!userId) {
      return <Auth onAuthSuccess={handleLogin} />;
    }
    return element;
  };

  // ✅ SHOW LOADER BEFORE APP
  if (!serverReady) {
    return <ServerLoading />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route path="/signin" element={<Auth onAuthSuccess={handleLogin} />} />

        <Route
          path="/google-success"
          element={<GoogleSuccess onAuthSuccess={handleLogin} />}
        />

        <Route
          path="/products"
          element={<ProtectedRoute element={<Products userId={userId} />} />}
        />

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
          path="/profile"
          element={
            <ProtectedRoute
              element={<Profile userId={userId} onLogout={handleLogout} />}
            />
          }
        />

        <Route
          path="/seller-profile"
          element={
            <ProtectedRoute
              element={
                userRole === "seller" ? (
                  <SellerProfile
                    userId={userId}
                    onLogout={handleLogout}
                  />
                ) : (
                  <Profile userId={userId} onLogout={handleLogout} />
                )
              }
            />
          }
        />

        <Route
          path="/my-orders"
          element={<ProtectedRoute element={<MyOrders userId={userId} />} />}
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;