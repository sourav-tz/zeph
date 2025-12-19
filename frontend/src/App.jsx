import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import { Products } from "./pages/Products";
import { Profile } from "./pages/Profile";
import { Auth } from "./pages/Auth";
import Seller from "./pages/Seller";
import { SellerProfile } from "./pages/SellerProfile";
import MyOrders from "./pages/MyOrders";         // ✅ buyer orders page
import SellerOrders from "./pages/SellerOrders"; // ✅ seller orders page
import { useState } from "react";

function App() {
  const [userId, setUserId] = useState(localStorage.getItem("userId") || null);
  const [userRole, setUserRole] = useState(
    localStorage.getItem("userRole") || null
  );

  const handleLogin = (user) => {
    // user = { _id, email, role }
    setUserId(user._id);
    setUserRole(user.role || "buyer");

    localStorage.setItem("userId", user._id);
    localStorage.setItem("userRole", user.role || "buyer");

    if (user.role === "seller") {
      window.location.href = "/seller";   // farmer dashboard
    } else {
      window.location.href = "/products"; // normal buyer view
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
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

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<Landing />} />

        {/* Sign in / Sign up */}
        <Route
          path="/signin"
          element={<Auth onAuthSuccess={handleLogin} />}
        />

        {/* Buyer products */}
        <Route
          path="/products"
          element={<ProtectedRoute element={<Products userId={userId} />} />}
        />

        {/* Seller dashboard */}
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

        {/* Buyer profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute
              element={<Profile userId={userId} onLogout={handleLogout} />}
            />
          }
        />

        {/* Seller profile */}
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

        {/* ✅ Buyer - My Orders */}
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute element={<MyOrders userId={userId} />} />
          }
        />

        {/* ✅ Seller - Orders for their products */}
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
