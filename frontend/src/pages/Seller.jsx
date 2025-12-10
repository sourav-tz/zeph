// src/pages/Seller.jsx
import { useState, useEffect } from "react";
import { Search, Filter, User, Upload, Plus, Minus } from "lucide-react";
import { Link } from "react-router-dom";

export function Seller({ userId }) {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [newProductImage, setNewProductImage] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "Vegetables",
  });

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const data = await res.json();
      setProducts(data || []);
    } catch (err) {
      console.log("Failed to fetch products", err);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/api/profile/${userId}`);
      const data = await res.json();
      if (!data.error) setProfile(data);
    } catch (err) {
      console.log("Failed to fetch profile", err);
    }
  };

  useEffect(() => {
    if (!userId) return;
    (async () => {
      await fetchProducts();
      await fetchProfile();
      setLoading(false);
    })();
  }, [userId]);

  const avatarSrc = profile?.avatar_url ? (profile.avatar_url.startsWith("/") ? `${API_URL}${profile.avatar_url}` : profile.avatar_url) : null;

  const changeStock = async (product, delta) => {
    const current = Number(product.stock) || 0;
    const updatedStock = Math.max(0, current + delta);

    setProducts(prev => prev.map(p => p._id === product._id ? { ...p, stock: updatedStock } : p));

    try {
      await fetch(`${API_URL}/api/products/${product._id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: updatedStock }),
      });
    } catch (err) {
      console.log("Failed to update stock", err);
      // optional: revert UI on error or refetch
      await fetchProducts();
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.stock) return;

    setSavingProduct(true);
    try {
      const fd = new FormData();
      fd.append("name", newProduct.name);
      fd.append("description", newProduct.description);
      fd.append("price", newProduct.price);
      fd.append("stock", newProduct.stock);
      fd.append("category", newProduct.category);

      if (newProductImage) fd.append("image", newProductImage);

      const res = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        console.log("Create product error:", data.error || data);
        alert("Failed to save product");
      } else {
        setProducts(prev => [data, ...prev]);
        setShowUploadModal(false);
        setNewProduct({ name: "", description: "", price: "", stock: "", category: "Vegetables" });
        setNewProductImage(null);
      }
    } catch (err) {
      console.log("Failed to upload product", err);
      alert("Upload failed");
    } finally {
      setSavingProduct(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) || product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category?.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Upload New Product</h2>
              <button onClick={() => setShowUploadModal(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>

            <form className="space-y-4" onSubmit={handleUploadSubmit}>
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" className="w-full border rounded-lg px-3 py-2 text-sm" value={newProduct.name} onChange={(e) => setNewProduct(p => ({ ...p, name: e.target.value }))} required />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} value={newProduct.description} onChange={(e) => setNewProduct(p => ({ ...p, description: e.target.value }))} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Price (₹)</label>
                  <input type="number" className="w-full border rounded-lg px-3 py-2 text-sm" value={newProduct.price} onChange={(e) => setNewProduct(p => ({ ...p, price: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock</label>
                  <input type="number" className="w-full border rounded-lg px-3 py-2 text-sm" value={newProduct.stock} onChange={(e) => setNewProduct(p => ({ ...p, stock: e.target.value }))} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select className="w-full border rounded-lg px-3 py-2 text-sm" value={newProduct.category} onChange={(e) => setNewProduct(p => ({ ...p, category: e.target.value }))}>
                    <option>Vegetables</option>
                    <option>Fruits</option>
                    <option>Farm Products</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Image</label>
                  <input type="file" accept="image/*" onChange={(e) => setNewProductImage(e.target.files?.[0] || null)} />
                </div>
              </div>

              <button type="submit" disabled={savingProduct} className="w-full mt-2 py-2.5 rounded-xl bg-green-600 text-white font-semibold disabled:bg-gray-300">
                {savingProduct ? "Saving..." : "Save Product"}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6 bg-green-500 rounded-2xl px-6 py-4 text-white shadow-xl">
          <h1 className="text-2xl md:text-3xl font-bold">ZEPH</h1>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setShowUploadModal(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-green-700 font-semibold">
              <Upload className="w-4 h-4" /> Upload Product
            </button>

            <Link to="/seller-profile" className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-md overflow-hidden">
              {avatarSrc ? <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-green-600" />}
            </Link>
          </div>
        </div>

        <header className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Manage your products</h2>
            </div>
            <div className="flex gap-3 items-center">
              <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
                <Search className="w-4 h-4 text-white/80" />
                <input type="text" placeholder="Search products..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-transparent outline-none text-white placeholder:text-white/60" />
              </div>
              <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
                <Filter className="w-4 h-4 text-white/80" />
                <select onChange={(e) => setSelectedCategory(e.target.value)} value={selectedCategory} className="bg-transparent text-white outline-none">
                  <option>All</option>
                  <option>Vegetables</option>
                  <option>Fruits</option>
                  <option>Farm Products</option>
                </select>
              </div>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="py-20 text-center">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center text-gray-500">No products found</div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map(product => (
              <div key={product._id} className="bg-white rounded-2xl shadow-md p-4">
                <div className="h-44 bg-gray-100 overflow-hidden rounded-lg mb-3">
                  <img src={product.image_url ? (product.image_url.startsWith("/") ? `${API_URL}${product.image_url}` : product.image_url) : "https://via.placeholder.com/400x300?text=No+Image"} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-bold text-green-600">₹{product.price}</p>
                  <p className="text-xs text-gray-400">Stock: {product.stock ?? 0}</p>
                </div>

                <div className="mt-4 flex items-center justify-between bg-green-50 rounded-xl px-3 py-2">
                  <span className="text-xs text-emerald-700 font-semibold">Adjust stock</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => changeStock(product, -1)} className="w-8 h-8 flex items-center justify-center rounded-md border border-emerald-200"><Minus className="w-4 h-4" /></button>
                    <span className="font-semibold text-emerald-700 w-6 text-center">{product.stock ?? 0}</span>
                    <button onClick={() => changeStock(product, +1)} className="w-8 h-8 flex items-center justify-center rounded-md border border-emerald-200"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Seller;