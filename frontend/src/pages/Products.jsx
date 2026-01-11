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
  Package,        // NEW
  CreditCard      // optional for icon
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ProductReviews from "./ProductReviews";

export function Products({ userId }) {
  // Add address required popup
const [showAddressPopup, setShowAddressPopup] = useState(false);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [profile, setProfile] = useState(null);

  // Order success popup
  const [orderSuccessPopup, setOrderSuccessPopup] = useState(false);

  // Quantity popup
  const [showQtyPopup, setShowQtyPopup] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qty, setQty] = useState(1);

  // Already added popup
  const [alreadyAddedPopup, setAlreadyAddedPopup] = useState(false);

  // Place‑order popup
  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const [orderMode, setOrderMode] = useState("cart"); // "cart" | "buy-now"
  const [orderLoading, setOrderLoading] = useState(false);

  // PRODUCT MODAL
  const [showProductModal, setShowProductModal] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  /* ================= LOGO ANIMATION ================= */
  const animations = `
  @keyframes float-rotate {
    0% { transform: translateY(0) rotateZ(0); }
    50% { transform: translateY(-8px) rotateZ(4deg); }
    100% { transform: translateY(0) rotateZ(0); }
  }
  .float-rotate {
    animation: float-rotate 4s ease-in-out infinite;
  }

  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translate(-50%, -10px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }

  .zeph-green-outline {
  color: white;
  -webkit-text-stroke: 1.5px #22c55e;
  text-stroke: 1.5px #22c55e;
  text-shadow: 0 0 2px rgba(34,197,94,0.35);
}
`;

  /* ================= FETCH ================= */
  const fetchProducts = async () => {
    const res = await fetch(`${API_URL}/api/products`);
    const data = await res.json();
    setProducts(Array.isArray(data) ? data : []);
  };

  const fetchCart = async () => {
    if (!userId) return setCart([]);
    const res = await fetch(`${API_URL}/api/cart/${userId}`);
    const data = await res.json();
    setCart(Array.isArray(data) ? data : []);
  };

  const fetchProfile = async () => {
    if (!userId) return;
    const res = await fetch(`${API_URL}/api/profile/${userId}`);
    const data = await res.json();
    if (!data?.error) setProfile(data);
  };

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    (async () => {
      await fetchProducts();
      await fetchCart();
      await fetchProfile();
      setLoading(false);
    })();
  }, [userId]);

  /* lock scroll */
  useEffect(() => {
    document.body.style.overflow = showCartDrawer ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [showCartDrawer]);

  useEffect(() => {
    if (showProductModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [showProductModal]);

  /* ================= HELPERS ================= */
  const isInCart = (id) =>
    cart.some((c) =>
      typeof c.productId === "string"
        ? c.productId === id
        : c.productId?._id === id
    );

  const totalCartItems = cart.length;

  const totalPrice = cart.reduce(
    (sum, i) => sum + i.quantity * (i.productId?.price || 0),
    0
  );

  const avatarSrc = profile?.avatar_url || null;

  /* ================= CART ACTIONS ================= */
  const confirmAddToCart = async () => {
    await fetch(`${API_URL}/api/cart/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        productId: selectedProduct._id,
        quantity: qty,
      }),
    });
    setShowQtyPopup(false);
    setQty(1);
    setSelectedProduct(null);
    fetchCart();
  };

  const increaseQty = async (item) => {
    await fetch(`${API_URL}/api/cart/increase/${item._id}`, { method: "PATCH" });
    fetchCart();
  };

  const decreaseQty = async (item) => {
    if (item.quantity <= 1) return removeFromCart(item);
    await fetch(`${API_URL}/api/cart/decrease/${item._id}`, { method: "PATCH" });
    fetchCart();
  };

  const removeFromCart = async (item) => {
    await fetch(`${API_URL}/api/cart/remove/${item._id}`, { method: "DELETE" });
    fetchCart();
  };

  /* ================= ORDER HELPERS ================= */
  const openCartOrderPopup = () => {
    if (!profile?.address) {
  setShowAddressPopup(true);
  return;
}
    if (!cart.length) return;
    setOrderMode("cart");
    setShowOrderPopup(true);
  };

  const openBuyNowOrderPopup = (product) => {
    if (!profile?.address) {
  setShowAddressPopup(true);
  return;
}
    setSelectedProduct(product);
    setQty(1);
    setOrderMode("buy-now");
    setShowOrderPopup(true);
  };

  const createOrderPayload = () => {
    const address = profile?.address; // backend must store address in profile
    if (orderMode === "cart") {
      return {
        userId,
        items: cart.map((c) => ({
          productId:
            typeof c.productId === "string"
              ? c.productId
              : c.productId?._id,
          quantity: c.quantity,
          price: c.productId?.price || 0,
        })),
        total: totalPrice,
        address,
      };
    }
    // single product buy now
    return {
      userId,
      items: [
        {
          productId: selectedProduct._id,
          quantity: qty,
          price: selectedProduct.price,
        },
      ],
      total: selectedProduct.price * qty,
      address,
    };
  };

  const handlePlaceOrder = async (paymentMethod) => {
    try {
      setOrderLoading(true);
      const payload = createOrderPayload();
      payload.paymentMethod = paymentMethod; // "COD" or "UPI"

      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert("Failed to place order");
        return;
      }

      // backend should clear cart when orderMode === "cart"
      if (orderMode === "cart") {
        await fetchCart();
      }

      setShowOrderPopup(false);
      setShowCartDrawer(false);
      // alert("Order placed successfully!");

      //  show success popup
      setOrderSuccessPopup(true);

      //  2.5 sec পরে auto hide
      setTimeout(() => {
        setOrderSuccessPopup(false);
      }, 2500);
      // optional: navigate to my-orders
      // navigate("/my-orders");
    } finally {
      setOrderLoading(false);
    }
  };

  /* ================= FILTER ================= */
  const filteredProducts = products.filter((p) => {
    const s = searchTerm.toLowerCase();
    return (
      (p.name?.toLowerCase().includes(s) ||
        p.description?.toLowerCase().includes(s)) &&
      (selectedCategory === "All" ||
        p.category?.toLowerCase() === selectedCategory.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <style>{animations}</style>

      {/* ORDER SUCCESS POPUP */}
{orderSuccessPopup && (
  <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[300]
                  bg-white px-6 py-4 rounded-2xl shadow-2xl
                  flex items-center gap-3
                  animate-fade-in">
    <div className="w-3 h-3 rounded-full bg-green-600 animate-pulse" />
    <p className="font-semibold text-green-700">
      Order placed successfully!
    </p>
  </div>
)}

      {/* Already added popup */}
      {alreadyAddedPopup && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2
                        bg-white text-black px-6 py-3 rounded-xl
                        shadow-xl z-[200]">
          Already added to cart
        </div>
      )}

      {/* Quantity popup */}
      {showQtyPopup && (
        <div
          className="fixed inset-0 bg-black/40 z-[600] flex items-center justify-center"
          onClick={() => setShowQtyPopup(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">
              Select Quantity
            </h3>

            <div className="flex items-center justify-center gap-6 mb-6">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>
                <Minus />
              </button>
              <span className="text-2xl font-bold">{qty}</span>
              <button onClick={() => setQty(qty + 1)}>
                <Plus />
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowQtyPopup(false)}
                className="flex-1 py-2 rounded-xl border"
              >
                Cancel
              </button>
              <button
                onClick={confirmAddToCart}
                className="flex-1 py-2 rounded-xl bg-green-700 text-white"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddressPopup && (
  <div
    className="fixed inset-0 z-[700] bg-black/40 flex items-center justify-center"
    onClick={() => setShowAddressPopup(false)}
  >
    <div
      className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <h3 className="text-lg font-semibold mb-2 text-gray-900">
        Address Required
      </h3>

      <p className="text-sm text-gray-600 mb-5">
        Please add your delivery address in profile to place an order.
      </p>

      <div className="flex gap-3">
        <button
          onClick={() => setShowAddressPopup(false)}
          className="flex-1 py-2 rounded-xl border"
        >
          Cancel
        </button>

        <button
          onClick={() => {
            setShowAddressPopup(false);
            navigate("/profile");
          }}
          className="flex-1 py-2 rounded-xl bg-green-700 text-white"
        >
          Go to Profile
        </button>
      </div>
    </div>
  </div>
)}

      {/* ORDER PAYMENT POPUP */}
      {showOrderPopup && (
        <div
          className="fixed inset-0 bg-black/40 z-[600] flex items-center justify-center"
          onClick={() => setShowOrderPopup(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">
              Select Payment Method
            </h3>

            {profile?.address && (
              <div className="mb-4 text-sm text-gray-700 bg-gray-100 rounded-xl p-3">
                <div className="font-semibold mb-1">Deliver to:</div>
                <div>{profile.address}</div>
              </div>
            )}

            <div className="space-y-3 mb-4">
              <button
                disabled={orderLoading}
                onClick={() => handlePlaceOrder("COD")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border hover:bg-gray-50"
              >
                <span>Cash on Delivery</span>
                <Package className="w-5 h-5 text-green-700" />
              </button>

              <button
                disabled={orderLoading}
                onClick={() => handlePlaceOrder("UPI")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border hover:bg-gray-50"
              >
                <span>UPI Payment</span>
                <CreditCard className="w-5 h-5 text-green-700" />
              </button>
            </div>

            <button
              onClick={() => setShowOrderPopup(false)}
              className="w-full py-2 rounded-xl border"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* CART OVERLAY */}
      {showCartDrawer && (
        <div
          className="fixed inset-0 bg-black/40 z-[90]"
          onClick={() => setShowCartDrawer(false)}
        />
      )}

      {/* CART DRAWER */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[100]
        shadow-2xl transform transition-transform duration-300
        ${showCartDrawer ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b">
          <h2 className="font-semibold flex items-center gap-2">
            <ShoppingCart className="text-green-700" />
            My Cart
          </h2>
          <button onClick={() => setShowCartDrawer(false)}>
            <X />
          </button>
        </div>

        <div className="flex flex-col h-[calc(100%-64px)]">
          <div className="flex-1 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <p className="text-center text-gray-500 mt-10">
                Your cart is empty
              </p>
            ) : (
              cart.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-3 mb-4 border rounded-xl p-3"
                >
                  <img
                    src={item.productId?.image_url}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold">
                      {item.productId?.name}
                    </h4>
                    <p className="text-sm text-gray-500">
                      ₹{item.productId?.price} × {item.quantity}
                    </p>

                    <div className="flex gap-2 mt-2">
                      <button onClick={() => decreaseQty(item)}>
                        <Minus className="w-4 h-4" />
                      </button>
                      <button onClick={() => increaseQty(item)}>
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item)}
                        className="text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t p-4">
              <p className="font-bold text-lg mb-3">
                Total: ₹{totalPrice.toFixed(2)}
              </p>
              <button
                onClick={openCartOrderPopup}
                className="w-full bg-green-700 text-white py-2 rounded-xl"
              >
                Place Order
              </button>
            </div>
          )}
        </div>
      </div>

      {/* HEADER */}
      <header className="fixed top-0 w-full z-50 h-20 bg-green-700 px-6 shadow-xl">
        <div className="h-full flex items-center justify-between">
          <div className="flex items-center gap-3 select-none">
            <img src="/logo.png" className="w-10 h-10 float-rotate" />
            <h1 className="text-4xl font-bold zeph-green-outline">
  Zeph
</h1>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/profile"
              className="w-11 h-11 rounded-full bg-white flex items-center justify-center overflow-hidden"
            >
              {avatarSrc ? (
                <img src={avatarSrc} className="w-full h-full object-cover" />
              ) : (
                <User className="text-green-700" />
              )}
            </Link>

            {/* MY ORDERS BUTTON */}
            <button
              onClick={() => navigate("/my-orders")}
              className="w-11 h-11 rounded-full bg-white text-green-700 flex items-center justify-center shadow-md"
            >
              <Package />
            </button>

            <button
              onClick={() => setShowCartDrawer(true)}
              className="relative w-11 h-11 rounded-full bg-white text-green-700 flex items-center justify-center shadow-md"
            >
              <ShoppingCart />
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 w-6 h-6
                bg-red-500 text-white text-xs rounded-full
                flex items-center justify-center font-bold">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* PAGE CONTENT */}
      <div className="pt-24 px-6">
        {/* SEARCH BAR */}
        <div className="bg-green-700 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3 bg-green-600/60
                            px-5 py-3 rounded-full w-full md:max-w-md
                            focus-within:ring-2 focus-within:ring-green-300">
              <Search className="w-5 h-5 text-green-100" />
              <input
                className="bg-transparent outline-none w-full
                           placeholder-green-100 text-white"
                placeholder="Select product and add to cart"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 bg-green-600/60
                            px-5 py-3 rounded-full">
              <Filter className="w-4 h-4 text-green-100" />
              <select
                className="bg-transparent outline-none text-white"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option className="text-black">All</option>
                <option className="text-black">Vegetables</option>
                <option className="text-black">Fruits</option>
                <option className="text-black">Farm Products</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const added = isInCart(product._id);
              return (
                <div
                  key={product._id}
                  onClick={() => {
                    setActiveProduct(product);
                    setShowProductModal(true);
                  }}
                  className="bg-white rounded-2xl shadow overflow-hidden cursor-pointer"
                >
                  <img
                    src={product.image_url}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold">{product.name}</h3>

                    <div className="flex justify-between mt-3">
                      <span className="font-bold text-green-700">
                        ₹{product.price}
                      </span>
                      <span className="text-xs text-gray-400">
                        Stock: {product.stock}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // 🔥 VERY IMPORTANT
                          if (added) {
                            setAlreadyAddedPopup(true);
                            setTimeout(() => setAlreadyAddedPopup(false), 2000);
                            return;
                          }
                          setSelectedProduct(product);
                          setQty(1);
                          setShowQtyPopup(true);
                        }}
                        className={`py-2 rounded-xl text-white ${added
                            ? "bg-gray-400 opacity-60"
                            : "bg-green-700"
                          }`}
                      >
                        Add to Cart
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // 🔥 VERY IMPORTANT
                          openBuyNowOrderPopup(product);
                        }}
                        className="py-2 rounded-xl border border-green-700 text-green-700"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {showProductModal && activeProduct && (
        <div className="fixed inset-0 z-[300] flex justify-center pt-28 md:pt-24">

          {/* DARK OVERLAY */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowProductModal(false)}
          />

          {/* MODAL */}
          <div
            className="
        relative bg-white w-[95%] max-w-5xl
        h-[85vh] md:h-[80vh]
        overflow-y-auto
        rounded-3xl shadow-2xl
        p-6 md:p-10
      "
            onClick={(e) => e.stopPropagation()}
          >

            {/* CLOSE */}
            {/* STICKY CLOSE BUTTON */}
            <div className="sticky top-4 z-[50] flex justify-end pointer-events-none">
              <button
                onClick={() => setShowProductModal(false)}
                className="
      pointer-events-auto
      w-10 h-10
      flex items-center justify-center
      rounded-full
      bg-black/30 backdrop-blur
      text-white
      hover:bg-black/50
      transition
    "
              >
                <X size={22} />
              </button>
            </div>

            {/* PRODUCT CONTENT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

              {/* IMAGE */}
              <img
                src={activeProduct.image_url}
                className="
            w-full
            max-h-[300px] md:max-h-[450px]
            object-cover
            rounded-2xl
          "
              />

              {/* DETAILS */}
              <div>
                <h2 className="text-3xl font-bold">
                  {activeProduct.name}
                </h2>

                <p className="text-green-700 text-xl font-semibold mt-2">
                  ₹{activeProduct.price}
                </p>

                <p className="text-gray-600 mt-4 leading-relaxed">
                  {activeProduct.description}
                </p>

                {/* ACTIONS */}
                <div className="flex flex-col sm:flex-row gap-4 mt-6">
                  <button
                    onClick={() => {
                      setSelectedProduct(activeProduct);
                      setQty(1);
                      setShowQtyPopup(true);
                    }}
                    className="
                bg-green-700 text-white
                px-6 py-3 rounded-xl
                hover:bg-green-800 transition
              "
                  >
                    Add to Cart
                  </button>

                  <button
                    onClick={() => openBuyNowOrderPopup(activeProduct)}
                    className="
                border border-green-700
                text-green-700
                px-6 py-3 rounded-xl
                hover:bg-green-50 transition
              "
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>

            {/* REVIEWS SECTION */}
            <div className="mt-10 pt-6">
              <ProductReviews productId={activeProduct._id} />
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
