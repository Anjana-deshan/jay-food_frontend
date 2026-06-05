import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// ─── Icons ─────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
  </svg>
);
const CloseIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const MenuIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

// ─── Modal ─────────────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
    <div className="relative z-10 w-full sm:max-w-lg bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50 shrink-0">
        <h2 className="text-base font-bold text-gray-800">{title}</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition-colors"
        >
          <CloseIcon />
        </button>
      </div>
      {/* Scrollable body */}
      <div className="p-5 overflow-y-auto">{children}</div>
    </div>
  </div>
);

// ─── Add Category Form ─────────────────────────────────────────────────────────
const AddCategoryForm = ({ onSuccess, onClose, token }) => {
  const [form, setForm]     = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Category added!');
        setForm({ name: '', description: '' });
        onSuccess();
        onClose();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to add category.');
      }
    } catch {
      toast.error('Server error. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
        <input
          type="text" required
          placeholder="e.g. Kottu, Rice & Curry"
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none transition"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          placeholder="Brief description"
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none transition"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit" disabled={loading}
          className="flex-1 bg-gray-900 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-black transition-colors disabled:opacity-60 order-1 sm:order-none"
        >
          {loading ? 'Saving…' : 'Save Category'}
        </button>
        <button
          type="button" onClick={onClose}
          className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

// ─── Add Menu Item Form ────────────────────────────────────────────────────────
const AddMenuItemForm = ({ categories, onSuccess, onClose, token }) => {
  const [form, setForm]       = useState({ name: '', category: '', price: '', description: '' });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const applyFile = (file) => {
    if (!file) return;
    // Validate type
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPEG, PNG, or WEBP images are allowed.');
      return;
    }
    // Validate size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.');
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleFileChange = (e) => applyFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    applyFile(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setImageFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error('Please select an image for this menu item.');
      return;
    }
    setLoading(true);

    // Use FormData — sends multipart/form-data so the server gets the file
    const fd = new FormData();
    fd.append('name',        form.name);
    fd.append('category',    form.category);
    fd.append('price',       form.price);
    fd.append('description', form.description);
    fd.append('image',       imageFile); // key must match upload.single('image')

    try {
      const res = await fetch('http://localhost:5000/api/admin/menu', {
        method:  'POST',
        headers: { Authorization: `Bearer ${token}` }, // NO Content-Type — browser sets it with boundary
        body:    fd,
      });
      if (res.ok) {
        toast.success('Menu item added!');
        setForm({ name: '', category: '', price: '', description: '' });
        removeImage();
        onSuccess();
        onClose();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to add menu item.');
      }
    } catch {
      toast.error('Server error. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
          <input
            type="text" required placeholder="e.g. Chicken Kottu"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none transition"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            required
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-orange-400 outline-none transition"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="" disabled>Select category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (LKR)</label>
          <input
            type="number" required min="0" placeholder="0"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none transition"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </div>

        {/* ── Image Upload ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Item Image <span className="text-gray-400 font-normal">(JPEG / PNG / WEBP, max 5 MB)</span>
          </label>

          {preview ? (
            /* Preview with remove button */
            <div className="relative w-full h-32 rounded-xl overflow-hidden border border-orange-200 bg-gray-50">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
                aria-label="Remove image"
              >
                <CloseIcon />
              </button>
              <div className="absolute bottom-0 inset-x-0 bg-black/40 text-white text-xs py-1 px-2 truncate">
                {imageFile?.name}
              </div>
            </div>
          ) : (
            /* Drop zone */
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`w-full h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors select-none ${
                dragging
                  ? 'border-orange-400 bg-orange-50'
                  : 'border-gray-300 bg-gray-50 hover:border-orange-300 hover:bg-orange-50/50'
              }`}
            >
              <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-xs text-gray-500 font-medium">
                {dragging ? 'Drop it here!' : 'Click or drag & drop an image'}
              </p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            required rows="3" placeholder="Short description of the item…"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none transition resize-none"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit" disabled={loading}
          className="flex-1 bg-orange-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-600 transition-colors disabled:opacity-60 order-1 sm:order-none"
        >
          {loading ? 'Saving…' : 'Save Menu Item'}
        </button>
        <button
          type="button" onClick={onClose}
          className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

// ─── Main Dashboard ────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [categories, setCategories]     = useState([]);
  const [menuItems, setMenuItems]       = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [modal, setModal]               = useState(null); // 'category' | 'menuItem' | null
  const [navOpen, setNavOpen]           = useState(false);

  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    fetchMenuItems();
  }, []);

  // Authenticated fetch helper
  const authFetch = (url, options = {}) =>
    fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

  const fetchCategories = async () => {
    try {
      const res = await authFetch('http://localhost:5000/api/admin/categories');
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Could not load categories.');
    }
  };

  const fetchMenuItems = async () => {
    setLoadingItems(true);
    try {
      const res = await authFetch('http://localhost:5000/api/admin/menu');
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.message || `Server returned ${res.status}`);
      }
      const data = await res.json();
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Could not load menu items.');
    } finally {
      setLoadingItems(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/admin/login');
  };

  const totalItems      = menuItems.length;
  const totalCategories = categories.length;
  const avgPrice        = totalItems > 0
    ? Math.round(menuItems.reduce((s, i) => s + i.price, 0) / totalItems)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* ── Navbar ── */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-black text-sm">J</div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-gray-900 leading-none">Jay Street Food</p>
              <p className="text-xs text-gray-400">Admin Dashboard</p>
            </div>
            <span className="sm:hidden text-sm font-bold text-gray-900">Admin</span>
          </div>

          {/* Desktop action buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => setModal('category')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              <PlusIcon /> Add Category
            </button>
            <button
              onClick={() => setModal('menuItem')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition-colors shadow-sm"
            >
              <PlusIcon /> Add Menu Item
            </button>
            {/* User badge + logout */}
            <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
              <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs uppercase shrink-0">
                {user?.name?.[0] ?? 'A'}
              </div>
              <span className="text-sm text-gray-700 font-medium hidden lg:block max-w-[120px] truncate">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors font-semibold px-2 py-1 rounded-lg hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Mobile hamburger */}
          <button
            className="sm:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            onClick={() => setNavOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <MenuIcon />
          </button>
        </div>

        {/* Mobile action drawer */}
        {navOpen && (
          <div className="sm:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-2">
            {/* User info */}
            <div className="flex items-center gap-2 px-1 py-2 mb-1 border-b border-gray-100">
              <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs uppercase">
                {user?.name?.[0] ?? 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={() => { setModal('category'); setNavOpen(false); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              <PlusIcon /> Add Category
            </button>
            <button
              onClick={() => { setModal('menuItem'); setNavOpen(false); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition-colors"
            >
              <PlusIcon /> Add Menu Item
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-50 transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </header>

      {/* ── Main content ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">

        {/* ── Stats ── */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          <StatCard label="Menu Items"    value={totalItems}            icon="🍽️" color="orange" />
          <StatCard label="Categories"    value={totalCategories}       icon="🗂️" color="blue"   />
          <StatCard label="Avg. (LKR)"    value={avgPrice.toLocaleString()} icon="💰" color="green"  />
        </div>

        {/* ── Table section ── */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900 text-sm sm:text-base">Menu Items</h2>
              <p className="text-xs text-gray-400 mt-0.5">{totalItems} item{totalItems !== 1 ? 's' : ''} total</p>
            </div>
            <button
              onClick={() => setModal('menuItem')}
              className="shrink-0 flex items-center gap-1 text-xs sm:text-sm text-orange-500 font-semibold hover:text-orange-600 transition-colors border border-orange-200 px-3 py-1.5 rounded-lg hover:bg-orange-50"
            >
              <PlusIcon /> Add new
            </button>
          </div>

          {/* Loading */}
          {loadingItems ? (
            <div className="py-20 flex flex-col items-center gap-3 text-gray-400">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-orange-400 rounded-full animate-spin" />
              <span className="text-sm">Loading items…</span>
            </div>

          /* Empty */
          ) : menuItems.length === 0 ? (
            <div className="py-20 text-center px-4">
              <p className="text-4xl mb-3">🍽️</p>
              <p className="text-gray-400 text-sm font-medium">No menu items yet.</p>
              <button
                onClick={() => setModal('menuItem')}
                className="mt-3 text-orange-500 font-semibold text-sm hover:underline"
              >
                Add your first item →
              </button>
            </div>

          /* Desktop table */
          ) : (
            <>
              {/* Table — hidden on mobile */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                      <th className="px-6 py-3 text-left font-semibold">Item</th>
                      <th className="px-6 py-3 text-left font-semibold">Category</th>
                      <th className="px-6 py-3 text-right font-semibold">Price (LKR)</th>
                      <th className="px-6 py-3 text-center font-semibold">Status</th>
                      <th className="px-6 py-3 text-left font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {menuItems.map((item) => (
                      <tr key={item._id} className="hover:bg-orange-50/40 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.imageUrl?.startsWith('http') ? item.imageUrl : `http://localhost:5000${item.imageUrl}`}
                              alt={item.name}
                              className="w-10 h-10 rounded-xl object-cover bg-gray-100 shrink-0"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <span className="font-semibold text-gray-900 whitespace-nowrap">{item.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-medium whitespace-nowrap">
                            {item.category?.name ?? '—'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-semibold text-gray-800 whitespace-nowrap">
                          {item.price.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                            {item.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 max-w-xs">
                          <p className="truncate">{item.description}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list — shown only on mobile */}
              <div className="sm:hidden divide-y divide-gray-100">
                {menuItems.map((item) => (
                  <div key={item._id} className="flex items-start gap-3 px-4 py-4">
                    <img
                      src={item.imageUrl?.startsWith('http') ? item.imageUrl : `http://localhost:5000${item.imageUrl}`}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-gray-900 text-sm leading-snug">{item.name}</p>
                        <p className="shrink-0 font-mono font-bold text-gray-800 text-sm">
                          Rs.{item.price.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-medium">
                          {item.category?.name ?? '—'}
                        </span>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* ── Modals ── */}
      {modal === 'category' && (
        <Modal title="Add New Category" onClose={() => setModal(null)}>
          <AddCategoryForm onSuccess={fetchCategories} onClose={() => setModal(null)} token={token} />
        </Modal>
      )}
      {modal === 'menuItem' && (
        <Modal title="Add New Menu Item" onClose={() => setModal(null)}>
          <AddMenuItemForm categories={categories} onSuccess={fetchMenuItems} onClose={() => setModal(null)} token={token} />
        </Modal>
      )}
    </div>
  );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const colorMap = {
  orange: 'bg-orange-50 text-orange-600 border-orange-100',
  blue:   'bg-blue-50  text-blue-600  border-blue-100',
  green:  'bg-green-50 text-green-600 border-green-100',
};

const StatCard = ({ label, value, icon, color }) => (
  <div className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-4 ${colorMap[color]}`}>
    <div className="text-2xl sm:text-3xl">{icon}</div>
    <div className="text-center sm:text-left">
      <p className="text-xl sm:text-2xl font-bold leading-none">{value}</p>
      <p className="text-xs font-medium opacity-70 mt-1 leading-tight">{label}</p>
    </div>
  </div>
);

export default AdminDashboard;
