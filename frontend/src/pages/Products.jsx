import { useState, useEffect } from "react";
import {
  ShoppingCart,
  Search,
  Filter,
  Plus,
  Minus,
  Trash2,
  User,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

export function Products({ userId }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [profile, setProfile] = useState(null); // 🌿 profile state

  const API_URL = import.meta.env.VITE_API_URL;

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const data = await res.json();
      setProducts(data || []);
    } catch (err) {
      console.log("Failed to fetch products", err);
    }
  };

  // Fetch User Cart
  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_URL}/api/cart/${userId}`);
      const data = await res.json();
      setCart(data || []);
    } catch (err) {
      console.log("Failed to fetch cart", err);
    }
  };

  // 🔹 Fetch User Profile (same as Profile page)
  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/api/profile/${userId}`);
      const data = await res.json();

      if (!data.error) {
        setProfile(data);
      }
    } catch (err) {
      console.log("Failed to fetch profile", err);
    }
  };

  // Add to Cart
  const addToCart = async (product) => {
    try {
      setCartLoading(true);

      const res = await fetch(`${API_URL}/api/cart/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          productId: product._id,
          quantity: 1,
        }),
      });

      const data = await res.json();

      if (!data.error) {
        await fetchCart(); // fresh cart
      }
    } catch (err) {
      console.log("Failed to add to cart", err);
    } finally {
      setCartLoading(false);
    }
  };

  // Increase Quantity
  const increaseQty = async (item) => {
    try {
      const res = await fetch(`${API_URL}/api/cart/increase/${item._id}`, {
        method: "PATCH",
      });

      const data = await res.json();

      if (!data.error) {
        setCart((prev) =>
          prev.map((c) =>
            c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c
          )
        );
      }
    } catch (err) {
      console.log("Failed to increase quantity", err);
    }
  };

  // Decrease Quantity
  const decreaseQty = async (item) => {
    try {
      if (item.quantity === 1) return removeFromCart(item);

      const res = await fetch(`${API_URL}/api/cart/decrease/${item._id}`, {
        method: "PATCH",
      });

      const data = await res.json();

      if (!data.error) {
        setCart((prev) =>
          prev.map((c) =>
            c._id === item._id ? { ...c, quantity: c.quantity - 1 } : c
          )
        );
      }
    } catch (err) {
      console.log("Failed to decrease quantity", err);
    }
  };

  // Remove Item
  const removeFromCart = async (item) => {
    try {
      await fetch(`${API_URL}/api/cart/remove/${item._id}`, {
        method: "DELETE",
      });

      setCart((prev) => prev.filter((c) => c._id !== item._id));
    } catch (err) {
      console.log("Failed to remove item", err);
    }
  };

  // initial load
  useEffect(() => {
    if (!userId || !API_URL) return;

    (async () => {
      await fetchProducts();
      await fetchCart();
      await fetchProfile(); // profile o load
      setLoading(false);
    })();
  }, [userId, API_URL]);

  // 🔒 body scroll lock when cart open
  useEffect(() => {
    if (showCartDrawer) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [showCartDrawer]);

  // Filtering
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category?.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  // Cart item details + total cost (populate/string দুটোই handle)
  const cartWithDetails = cart
    .map((item) => {
      const product =
        typeof item.productId === "string"
          ? products.find((p) => p._id === item.productId)
          : item.productId;

      if (!product) return null;
      return { ...item, product };
    })
    .filter(Boolean);

  const totalCost = cartWithDetails.reduce(
    (sum, item) => sum + (item.product.price || 0) * item.quantity,
    0
  );

  const handlePlaceOrder = () => {
    if (cartWithDetails.length === 0) return;
    alert("Order placed successfully! (demo)");
  };

  // 🌿 same logic as Profile page for avatar URL
  const avatarSrc = profile?.avatar_url
    ? profile.avatar_url.startsWith("/")
      ? `${API_URL}${profile.avatar_url}`
      : profile.avatar_url
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* CART DRAWER OVERLAY */}
      {showCartDrawer && (
        <div
          className="fixed inset-0 bg-black/40 z-30"
          onClick={() => setShowCartDrawer(false)}
        />
      )}

      {/* CART DRAWER */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-40 transform transition-transform duration-300 ${
          showCartDrawer ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* header */}
        <div className="flex items-center justify-between px-4 py-4 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-green-600" />
            My Cart
          </h2>
          <button
            onClick={() => setShowCartDrawer(false)}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* body + footer as column */}
        <div className="flex flex-col h-[calc(100%-64px)]">
          {/* scrollable cart list */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {cartWithDetails.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <ShoppingCart className="w-10 h-10 mb-2" />
                <p className="font-semibold">Your cart is empty</p>
                <p className="text-xs mt-1">
                  Add some fresh products to get started.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {cartWithDetails.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-3 p-3 rounded-2xl border border-gray-200 shadow-sm"
                  >
                    <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                      <img
                        src={
                          item.product?.image_url
                            ? item.product.image_url.startsWith("/")
                              ? `${API_URL}${item.product.image_url}`
                              : item.product.image_url
                            : "https://via.placeholder.com/100x100?text=No+Image"
                        }
                        alt={item.product?.name || "Product"}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-sm font-semibold">
                            {item.product?.name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            {item.product?.category || "Vegetables"}
                          </p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item)}
                          disabled={cartLoading}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex justify-between items-center mt-1">
                        <p className="text-sm font-semibold text-green-600">
                          ₹{item.product?.price} x {item.quantity}
                        </p>

                        <div className="flex items-center gap-2 bg-green-50 rounded-full px-2 py-1">
                          <button
                            onClick={() => decreaseQty(item)}
                            disabled={cartLoading}
                            className="w-6 h-6 flex items-center justify-center rounded-full border border-emerald-200"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => increaseQty(item)}
                            disabled={cartLoading}
                            className="w-6 h-6 flex items-center justify-center rounded-full border border-emerald-200"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* floating footer card */}
          <div className="px-4 pb-4">
            <div className="border border-gray-200 bg-gray-50 rounded-2xl shadow-md px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-xl font-bold text-green-600">
                  ₹{totalCost.toFixed(2)}
                </p>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={cartWithDetails.length === 0}
                className="w-full py-2.5 rounded-xl bg-green-600 text-white font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN PAGE */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
        {/* TOP NAVBAR – ZEPH + profile + cart */}
        <div className="flex items-center justify-between mb-6 bg-green-500 rounded-2xl px-6 py-4 text-white shadow-xl">
          <h1 className="text-2xl md:text-3xl font-bold">ZEPH</h1>

          <div className="flex items-center gap-4">
            {/* PROFILE button with avatar */}
            <Link
              to="/profile"
              aria-label="Profile"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white flex items-center justify-center shadow-md overflow-hidden transition-all duration-200 hover:-translate-y-0.2 hover:scale-[1.03] hover:shadow-[0_4px_12px_rgba(16,185,129,0.35)]"
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={profile?.full_name || "Profile"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-green-600" />
              )}
            </Link>

            {/* CART button */}
            <button
              type="button"
              onClick={() => setShowCartDrawer(true)}
              className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-green-600 border border-white/40 shadow-md hover:shadow-lg transition"
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-red-500 text-xs font-bold flex items-center justify-center text-white">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* HEADER – search + filter */}
        <header className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl shadow-xl p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15">
                <ShoppingCart className="w-5 h-5" />
              </span>
            </h2>
            <p className="text-white/80 mt-1 text-sm md:text-base">
              Browse and add items to your cart
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-end">
            {/* Search */}
            <div className="flex itemscenter gap-2 bg-white/10 border border-white/30 rounded-xl px-3 py-2 backdrop-blur w-full md:w-64">
              <Search className="w-4 h-4 text-white/80" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent flex-1 text-sm outline-none text-white placeholder:text-white/60"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2 bg-white/10 border border-white/30 rounded-xl px-3 py-2">
              <Filter className="w-4 h-4 text-white/80" />
              <select
                onChange={(e) => setSelectedCategory(e.target.value)}
                value={selectedCategory}
                className="bg-transparent text-sm outline-none text-white pr-4"
              >
                <option className="text-gray-800">All</option>
                <option className="text-gray-800">Vegetables</option>
                <option className="text-gray-800">Fruits</option>
                <option className="text-gray-800">Farm Products</option>
              </select>
            </div>
          </div>
        </header>

        {/* PRODUCTS GRID */}
        {loading ? (
          <div className="py-20 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-600 font-semibold text-lg">
                Loading products...
              </p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <p className="text-lg font-semibold">No products found</p>
            <p className="text-sm mt-1">Try changing the search filter.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              // cart item find (string / object duita handle)
              const cartItem = cart.find((item) =>
                typeof item.productId === "string"
                  ? item.productId === product._id
                  : item.productId?._id === product._id
              );

              return (
                <div
                  key={product._id}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all overflow-hidden flex flex-col border border-gray-100"
                >
                  {/* IMAGE */}
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    <img
                      src={
                        product?.image_url
                          ? product.image_url.startsWith("/")
                            ? `${API_URL}${product.image_url}`
                            : product.image_url
                          : "https://via.placeholder.com/400x300?text=No+Image"
                      }
                      alt={product?.name || "Product"}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    <span className="absolute top-3 right-3 bg-green-500 text-white text-xs px-3 py-1 rounded-full">
                      {product.category}
                    </span>

                    <span
                      className={`absolute bottom-3 left-3 text-xs px-3 py-1 rounded-full ${
                        product.stock > 0
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.stock > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  {/* DETAILS */}
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <h3 className="text-lg font-semibold">{product.name}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {product.description}
                    </p>

                    <div className="mt-2 flex justify-between">
                      <p className="text-xl font-bold text-green-500">
                        ₹{product.price}
                      </p>
                      <p className="text-xs text-gray-400">
                        Stock: {product.stock}
                      </p>
                    </div>

                    {/* ACTIONS */}
                    <div className="mt-4">
                      {cartItem ? (
                        <div className="flex items-center justify-between bg-green-50 rounded-xl px-3 py-2">
                          <button
                            onClick={() => decreaseQty(cartItem)}
                            disabled={cartLoading}
                            className="w-8 h-8 flex items-center justify-center rounded-md border border-emerald-200"
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          <span className="font-semibold text-emerald-700">
                            {cartItem.quantity}
                          </span>

                          <button
                            onClick={() => increaseQty(cartItem)}
                            disabled={cartLoading}
                            className="w-8 h-8 flex items-center justify-center rounded-md border border-emerald-200"
                          >
                            <Plus className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => removeFromCart(cartItem)}
                            disabled={cartLoading}
                            className="w-9 h-9 flex items-center justify-center rounded-md bg-red-100 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(product)}
                          disabled={cartLoading || product.stock === 0}
                          className="w-full bg-green-500 text-white py-2.5 rounded-xl font-semibold"
                        >
                          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}