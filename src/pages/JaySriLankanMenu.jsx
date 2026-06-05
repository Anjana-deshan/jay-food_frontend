import { useState, useEffect } from 'react';

const JaySriLankanMenu = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [menuItems, setMenuItems]           = useState([]);
  const [categories, setCategories]         = useState(['All']);
  const [isLoading, setIsLoading]           = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, menuRes] = await Promise.all([
          fetch('http://localhost:5000/api/categories'),
          fetch('http://localhost:5000/api/menu'),
        ]);
        const catData  = await catRes.json();
        const menuData = await menuRes.json();
        setCategories(['All', ...catData.map((c) => c.name)]);
        setMenuItems(menuData);
      } catch (err) {
        console.error('Failed to fetch menu data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredMenu =
    activeCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category?.name === activeCategory);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-12 h-12 rounded-full border-4 border-orange-200 border-t-orange-500 animate-spin" />
        <p className="text-orange-600 font-bold text-lg tracking-wide">Loading Fresh Menu…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 text-gray-800 font-sans">

      {/* ── Sticky Navbar (brand only) ── */}
      {/* <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-orange-500 flex items-center justify-center text-white font-black text-xs">
              J
            </div>
            <span className="font-black text-gray-900 text-sm sm:text-base tracking-tight">
              Jay Sri Lankan Street Food
            </span>
          </div>
          <span className="text-xs text-orange-500 font-semibold bg-orange-50 border border-orange-200 px-3 py-1 rounded-full hidden sm:inline-block">
            🌶 Authentic Sri Lankan
          </span>
        </div>
      </nav> */}

      {/* ── Hero ── */}
      <header className="relative bg-orange-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-700 via-orange-600 to-amber-500 opacity-90" />
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-black/10 blur-2xl" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
          <h1 className="text-3xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-tight mb-4 drop-shadow">
            Jay Sri Lankan Street Food
          </h1>
          <p className="text-sm sm:text-lg font-medium opacity-90 max-w-xl mx-auto">
            Authentic flavours, served fresh. Explore our vibrant menu of island classics.
          </p>
          
          <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs font-semibold">
            <span className="inline-block px-5 py-2 rounded-full bg-white/20 text-xs font-semibold tracking-widest uppercase mb-4">
            🌶 Authentic Sri Lankan
            </span>
          </div>
        </div>
      </header>

      {/* ── Category Filter Bar (below hero) ── */}
      <div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-6 sm:px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-orange-500 text-white shadow-md scale-105'
                    : 'bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100 hover:scale-105'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* Item count */}
        <p className="text-sm text-gray-400 mb-6">
          <span className="font-semibold text-orange-500">{filteredMenu.length}</span>
          {' '}item{filteredMenu.length !== 1 ? 's' : ''} in{' '}
          <span className="font-semibold text-gray-600">{activeCategory}</span>
        </p>

        {/* Menu Grid */}
        {filteredMenu.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {filteredMenu.map((item) => (
              <div
                key={item._id}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-orange-100 flex flex-col"
              >
                {/* Image */}
                <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-orange-50">
                  <img
                    src={item.imageUrl?.startsWith('http') ? item.imageUrl : `http://localhost:5000${item.imageUrl}`}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentNode.classList.add('flex', 'items-center', 'justify-center');
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-orange-700 px-2.5 py-1 rounded-lg font-black text-sm shadow">
                    Rs. {item.price.toLocaleString('en-LK')}
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-5 flex-grow flex flex-col gap-2">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">{item.name}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed flex-grow line-clamp-3">{item.description}</p>
                </div>

                {/* Footer */}
                <div className="px-4 sm:px-5 py-3 bg-orange-50/60 border-t border-orange-100 flex items-center justify-between">
                  <span className="text-xs text-orange-700 font-bold uppercase tracking-wider">
                    {item.category?.name}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    item.isAvailable !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'
                  }`}>
                    {item.isAvailable !== false ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="text-5xl">🍽️</div>
            <p className="text-gray-500 font-medium">No items in this category right now.</p>
            <button
              onClick={() => setActiveCategory('All')}
              className="text-orange-500 font-semibold text-sm border border-orange-200 px-4 py-2 rounded-full hover:bg-orange-50 transition-colors"
            >
              View all items
            </button>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="bg-white border-t border-orange-100 mt-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white font-black text-xs">J</div>
            <span className="font-semibold text-gray-600">Jay Sri Lankan Street Food</span>
          </div>
          <p>© {new Date().getFullYear()} All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default JaySriLankanMenu;
