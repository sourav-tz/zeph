import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  User,
  Plus,
  Minus,
  MoreVertical,
  Trash2,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom"; // UPDATED

function Seller({ userId }) {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [newProductImage, setNewProductImage] = useState(null);

  const [openMenuId, setOpenMenuId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteProductId, setDeleteProductId] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "Vegetables",
  });

  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate(); // NEW

  /* ================= ANIMATION ================= */
  const animations = `
    @keyframes float-rotate {
      0% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-6px) rotate(4deg); }
      100% { transform: translateY(0) rotate(0deg); }
    }
    .float-rotate {
      animation: float-rotate 3.5s ease-in-out infinite;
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
    setProducts(data || []);
  };

  const fetchProfile = async () => {
    const res = await fetch(`${API_URL}/api/profile/${userId}`);
    const data = await res.json();
    if (!data?.error) setProfile(data);
  };

  useEffect(() => {
    if (!userId) return;
    (async () => {
      await fetchProducts();
      await fetchProfile();
      setLoading(false);
    })();
  }, [userId]);

  const avatarSrc = profile?.avatar_url || null;

  /* ================= STOCK ================= */
  const updateStock = async (id, stock) => {
    if (stock < 0) return;
    setProducts((p) =>
      p.map((x) => (x._id === id ? { ...x, stock } : x))
    );
    await fetch(`${API_URL}/api/products/${id}/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock }),
    });
  };

  /* ================= DELETE ================= */
  const confirmDelete = (id) => {
    setDeleteProductId(id);
    setShowDeleteModal(true);
    setOpenMenuId(null);
  };

  const deleteProduct = async () => {
    await fetch(`${API_URL}/api/products/${deleteProductId}`, {
      method: "DELETE",
    });
    setProducts((p) => p.filter((x) => x._id !== deleteProductId));
    setShowDeleteModal(false);
  };

  /* ================= UPLOAD ================= */
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setSavingProduct(true);

    const fd = new FormData();
    Object.entries(newProduct).forEach(([k, v]) => fd.append(k, v));
    if (newProductImage) fd.append("image", newProductImage);

    const res = await fetch(`${API_URL}/api/products`, {
      method: "POST",
      body: fd,
    });
    const data = await res.json();

    setProducts((p) => [data, ...p]);
    setShowUploadModal(false);
    setSavingProduct(false);
    setNewProductImage(null);
    setNewProduct({
      name: "",
      description: "",
      price: "",
      stock: "",
      category: "Vegetables",
    });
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
    <div className="min-h-screen bg-gray-50">
      <style>{animations}</style>

      {/* ================= HEADER ================= */}
      <header className="fixed top-0 w-full h-20 bg-green-700 z-50 shadow-xl">
        <div className="h-full flex items-center justify-between px-4 sm:px-6 text-white">
          {/* LOGO */}
          <div className="flex items-center gap-3 select-none">
            <img
              src="/logo.png"
              className="w-10 h-10 float-rotate"
              draggable={false}
            />
            <h1 className="text-4xl font-bold zeph-green-outline">
  Zeph
</h1>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-3 sm:gap-5">
            {/* NEW: view all orders */}
            <button
              onClick={() => navigate("/seller-orders")}
              className="px-3 sm:px-4 py-2 rounded-full bg-white text-green-700 font-semibold shadow-md"
            >
              Orders
            </button>

            <button
              onClick={() => setShowUploadModal(true)}
              className="px-4 sm:px-5 py-2 rounded-full bg-white text-green-700 font-semibold shadow-md"
            >
              Upload
            </button>

            <Link
              to="/seller-profile"
              className="w-11 h-11 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-md"
            >
              {avatarSrc ? (
                <img src={avatarSrc} className="w-full h-full object-cover" />
              ) : (
                <User className="text-green-700" />
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* ================= CONTENT ================= */}
      <div className="pt-28 px-4 sm:px-6">
        {/* SEARCH BAR */}
        <div className="bg-green-700 rounded-2xl p-6 mb-10 flex flex-col md:flex-row gap-4 justify-between text-white">
          <h2 className="text-xl sm:text-2xl font-bold">
            Manage your products
          </h2>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl">
              <Search className="w-4 h-4" />
              <input
                className="bg-transparent outline-none placeholder-white/70"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl">
              <Filter className="w-4 h-4" />
              <select
                className="bg-transparent outline-none"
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

        {/* PRODUCTS GRID */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div
              className="
        w-10 h-10
        border-4 border-green-500
        border-t-transparent
        rounded-full
        animate-spin
      "
            />
          </div>
        ) : (
          <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 pb-12">
            {filteredProducts.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-2xl shadow p-6 relative"
              >
                {/* 3 DOT */}
                <button
                  onClick={() =>
                    setOpenMenuId(openMenuId === p._id ? null : p._id)
                  }
                  className="absolute top-5 right-4 text-white"
                >
                  <MoreVertical />
                </button>

                {openMenuId === p._id && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setOpenMenuId(null)}
                    />
                    <div className="absolute top-14 right-4 bg-white rounded-xl shadow-lg z-20 w-44">
                      <div className="px-4 py-3 text-gray-500 text-sm">
                        Update stock
                      </div>
                      <div className="flex justify-between px-4 pb-4">
                        <button onClick={() => updateStock(p._id, p.stock - 1)}>
                          <Minus size={16} />
                        </button>
                        <span className="font-bold">{p.stock}</span>
                        <button onClick={() => updateStock(p._id, p.stock + 1)}>
                          <Plus size={16} />
                        </button>
                      </div>
                      <button
                        onClick={() => confirmDelete(p._id)}
                        className="w-full px-4 py-3 text-red-600 flex items-center gap-2"
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </>
                )}

                <img
                  src={p.image_url}
                  className="h-48 w-full object-cover rounded-lg mb-4"
                />

                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-gray-600">{p.description}</p>

                <div className="flex justify-between mt-3">
                  <span className="font-bold text-green-700">₹{p.price}</span>
                  <span className="text-xs text-gray-400">
                    Stock: {p.stock}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="bg-white rounded-xl p-6 w-80"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-4">Delete this product?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowDeleteModal(false)}>Cancel</button>
              <button onClick={deleteProduct} className="text-red-600">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center"
          onClick={() => setShowUploadModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-8 w-full max-w-lg relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute top-4 right-4"
            >
              <X />
            </button>

            <h2 className="text-xl font-semibold mb-6">
              Upload New Product
            </h2>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <input
                className="w-full border rounded-xl px-4 py-3"
                placeholder="Product name"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
              />

              <textarea
                className="w-full border rounded-xl px-4 py-3"
                placeholder="Description"
                rows={4}
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
              />

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  className="border rounded-xl px-4 py-3"
                  placeholder="Price"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, price: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="border rounded-xl px-4 py-3"
                  placeholder="Stock"
                  value={newProduct.stock}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, stock: e.target.value })
                  }
                />
              </div>

              <select
                className="w-full border rounded-xl px-4 py-3"
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, category: e.target.value })
                }
              >
                <option>Vegetables</option>
                <option>Fruits</option>
                <option>Farm Products</option>
              </select>

              {/* FILE */}
              <div className="flex items-center gap-3">
                <input
                  id="file"
                  type="file"
                  className="hidden"
                  onChange={(e) =>
                    setNewProductImage(e.target.files?.[0] || null)
                  }
                />
                <label
                  htmlFor="file"
                  className="bg-black text-white px-5 py-2 rounded-lg cursor-pointer"
                >
                  Choose file
                </label>
                <span className="text-sm text-gray-600">
                  {newProductImage
                    ? newProductImage.name
                    : "No file chosen"}
                </span>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full py-3 rounded-xl bg-green-700 text-white font-semibold"
              >
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Seller;
