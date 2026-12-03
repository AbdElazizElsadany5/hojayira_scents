import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Package,
  Heart,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import api, { formatEGP, resolveImageUrl } from '../services/api';
import UserAvatar from '../components/UserAvatar';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Handcrafted: 'bg-purple-50 text-purple-700 border-purple-200',
  'In Transit': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const ProfilePage = () => {
  const { user, updateProfile, logout, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Cairo',
    password: '',
  });
  const [saveMsg, setSaveMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/orders/myorders')
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));

    api
      .get('/auth/profile')
      .then((res) => {
        setWishlistItems(res.data.wishlist || []);
        setForm((prev) => ({
          ...prev,
          name: res.data.name || '',
          phone: res.data.phone || '',
          address: res.data.address || '',
          city: res.data.city || 'Cairo',
        }));
      })
      .catch(() => {});
  }, []);

  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg({ type: '', text: '' });
    try {
      await updateProfile(form);
      setForm((p) => ({ ...p, password: '' }));
      setSaveMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setSaveMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Burgundy Top Strip */}
      <div className="bg-gradient-to-r from-burgundy-dark to-burgundy-light text-white py-10">
        <div className="max-w-[1240px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <UserAvatar
              src={user?.avatar}
              name={user?.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-gold-accent"
              fallbackClassName="bg-gold-accent text-burgundy-dark font-serif text-2xl"
            />
            <div>
              <span className="text-[11px] tracking-[3px] uppercase text-gold-accent block">My Account</span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold">
                Welcome Back, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-xs text-[#D6BDC2]">{user?.email}</p>
            </div>
          </div>

          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-accent text-burgundy-dark font-bold text-xs hover:bg-white transition shadow"
            >
              <ShieldCheck size={16} /> Open Admin Dashboard
            </Link>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-[1240px] mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        {/* Sidebar matching Figma My Account */}
        <aside className="bg-white rounded-2xl border border-rose-border p-4 space-y-1.5 luxury-shadow-sm">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'orders', label: 'My Orders', icon: Package, count: orders.length },
            { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistItems.length },
            { id: 'settings', label: 'Account Settings', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-burgundy-primary text-white'
                    : 'text-ink-dark hover:bg-rose-bg hover:text-burgundy-primary'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={17} />
                  {tab.label}
                </span>
                {tab.count !== undefined && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      active ? 'bg-gold-accent text-burgundy-dark' : 'bg-rose-card text-burgundy-primary'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2 border-t border-rose-border">
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </aside>

        {/* Content */}
        <section>
          {/* DASHBOARD OVERVIEW TAB (Matching Figma Customer Account) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl p-6 border border-rose-border luxury-shadow-sm">
                  <span className="text-xs font-semibold text-ink-muted">Total Orders</span>
                  <p className="font-serif text-3xl font-bold text-burgundy-dark mt-1">{orders.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-rose-border luxury-shadow-sm">
                  <span className="text-xs font-semibold text-ink-muted">Wishlist</span>
                  <p className="font-serif text-3xl font-bold text-burgundy-dark mt-1">{wishlistItems.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-rose-border luxury-shadow-sm">
                  <span className="text-xs font-semibold text-ink-muted">Total Spent</span>
                  <p className="font-serif text-3xl font-bold text-burgundy-primary mt-1">
                    {formatEGP(totalSpent)}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-burgundy-dark">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-burgundy-primary hover:underline"
                  >
                    View All <ArrowRight size={13} />
                  </button>
                </div>

                {loadingOrders ? (
                  <div className="h-24 animate-pulse bg-rose-bg rounded-xl" />
                ) : orders.length === 0 ? (
                  <p className="text-sm text-ink-muted py-4">No orders placed yet.</p>
                ) : (
                  <div className="divide-y divide-rose-border">
                    {orders.slice(0, 4).map((o) => (
                      <div key={o._id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {o.items[0]?.image && (
                            <img
                              src={resolveImageUrl(o.items[0].image)}
                              alt={o.items[0].name}
                              className="w-11 h-11 rounded-lg object-cover bg-rose-card"
                            />
                          )}
                          <div>
                            <strong className="font-mono text-sm text-burgundy-dark">{o.orderNumber}</strong>
                            <span className="block text-xs text-ink-muted">
                              {o.items.length} item(s) · {new Date(o.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-sm text-ink-dark">{formatEGP(o.totalAmount)}</span>
                          <span
                            className={`text-xs font-bold px-3 py-1 rounded-full border ${
                              STATUS_BADGE[o.status] || STATUS_BADGE.Confirmed
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MY ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-burgundy-dark">Order History & Live Status</h2>
              {loadingOrders ? (
                <div className="bg-white rounded-2xl p-8 border border-rose-border animate-pulse h-48" />
              ) : orders.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 border border-rose-border text-center">
                  <Package size={40} className="mx-auto text-burgundy-primary/50 mb-3" />
                  <h3 className="font-serif text-xl font-bold text-burgundy-dark mb-1">No Orders Yet</h3>
                  <p className="text-sm text-ink-muted mb-5">
                    When you place your first order, you can track its craftsmanship and delivery here.
                  </p>
                  <Link
                    to="/products"
                    className="inline-block px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-xs font-semibold hover:bg-burgundy-dark transition"
                  >
                    Explore Fragrances
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order._id}
                    className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rose-border">
                      <div>
                        <span className="text-xs text-ink-muted">Order Number</span>
                        <p className="font-mono font-bold text-burgundy-dark text-base">{order.orderNumber}</p>
                        <p className="text-[11px] text-ink-muted">
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-EG', { dateStyle: 'medium' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-bold px-3.5 py-1.5 rounded-full border ${
                            STATUS_BADGE[order.status] || STATUS_BADGE.Confirmed
                          }`}
                        >
                          {order.status}
                        </span>
                        <div className="text-right">
                          <span className="text-xs text-ink-muted block">Total</span>
                          <strong className="text-base text-burgundy-primary">{formatEGP(order.totalAmount)}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <img
                            src={resolveImageUrl(item.image)}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover bg-rose-card"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-serif text-sm font-bold text-ink-dark truncate">{item.name}</p>
                            <p className="text-xs text-ink-muted">
                              Qty: {item.qty} × {formatEGP(item.price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-ink-muted pt-2 border-t border-rose-border flex flex-wrap justify-between gap-2">
                      <span>
                        Shipping: <strong>{order.shippingAddress.street}, {order.shippingAddress.city}</strong>
                      </span>
                      <span>
                        Payment: <strong>{order.paymentMethod}</strong>{order.paymentStatus && order.paymentStatus !== 'Not Required' && <> · <strong>{order.paymentStatus}</strong></>}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-burgundy-dark">Saved Fragrance Favorites</h2>
              {wishlistItems.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 border border-rose-border text-center">
                  <Heart size={40} className="mx-auto text-burgundy-primary/50 mb-3" />
                  <h3 className="font-serif text-xl font-bold text-burgundy-dark mb-1">No Favorites Saved</h3>
                  <p className="text-sm text-ink-muted mb-5">
                    Tap the heart icon on any bottle to curate your personal scent wardrobe.
                  </p>
                  <Link
                    to="/products"
                    className="inline-block px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-xs font-semibold hover:bg-burgundy-dark transition"
                  >
                    Browse Perfumes
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {wishlistItems.map((prod) => (
                    <ProductCard key={prod._id} product={prod} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ACCOUNT SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-rose-border p-7 sm:p-8 luxury-shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-burgundy-dark mb-6">Account & Delivery Preferences</h2>
              <form onSubmit={handleProfileSave} className="space-y-4 max-w-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink-dark mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-dark mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink-dark mb-1.5">City</label>
                    <select
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                    >
                      <option value="Cairo">Cairo</option>
                      <option value="Giza">Giza</option>
                      <option value="Alexandria">Alexandria</option>
                      <option value="Delta & Canal">Delta & Canal</option>
                      <option value="Upper Egypt & Red Sea">Upper Egypt & Red Sea</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-dark mb-1.5">New Password (Optional)</label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Leave blank to keep current"
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-dark mb-1.5">Default Street Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                  />
                </div>

                {saveMsg.text && (
                  <div
                    className={`flex items-center gap-2 p-3 rounded-xl text-xs font-semibold border ${
                      saveMsg.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {saveMsg.type === 'success' && <CheckCircle2 size={16} />}
                    {saveMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-3 rounded-full bg-burgundy-primary text-white text-sm font-semibold hover:bg-burgundy-dark transition disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
