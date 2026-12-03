import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Sparkles,
  Users,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  DollarSign,
  ShoppingBag,
  CheckCircle2,
  Send,
  Bot,
  Link2,
  Unlink,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  Store,
  LogOut,
  TrendingUp,
  Globe,
} from 'lucide-react';
import api, { formatEGP, resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import AdminSiteEditor from '../components/AdminSiteEditor';

const EMPTY_PRODUCT = {
  name: '',
  badge: 'Signature',
  category: ['womens'],
  family: 'floral',
  price: 2000,
  oldPrice: 2400,
  stock: 20,
  image: '/images/hero_perfume_burgundy.jpg',
  desc: '',
  isFeatured: false,
  customFilters: {},
  notes: {
    top: 'Italian Bergamot & Pink Peppercorn',
    heart: 'Turkish Damask Rose & Jasmine',
    base: 'Madagascar Bourbon Vanilla & Amber',
  },
};

const ORDER_STATUSES = ['Pending Payment', 'Pending', 'Confirmed', 'Handcrafted', 'In Transit', 'Delivered', 'Cancelled'];

const STATUS_STYLE = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Pending Payment': 'bg-amber-100 text-amber-800 border-amber-300',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Handcrafted: 'bg-purple-50 text-purple-700 border-purple-200',
  'In Transit': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const AdminDashboardPage = () => {
  const { user, logout, updateAdminCredentials } = useAuth();
  const { siteConfig } = useLanguage();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Telegram settings state
  const [tgSettings, setTgSettings] = useState({
    telegramBotToken: '',
    telegramBotUsername: '',
    telegramChatId: '',
    telegramAccountLabel: '',
    telegramEnabled: true,
    notifyOnNewOrder: true,
    notifyOnStatusChange: true,
    notifyOnMessage: true,
  });
  const [tgStatus, setTgStatus] = useState({ type: '', text: '' });
  const [tgSaving, setTgSaving] = useState(false);
  const [tgTesting, setTgTesting] = useState(false);
  const [tgLinking, setTgLinking] = useState(false);

  // Admin Credentials state
  const [credForm, setCredForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [credStatus, setCredStatus] = useState({ type: '', text: '' });
  const [credSaving, setCredSaving] = useState(false);

  // Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState(false);
  const [savingProd, setSavingProd] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sRes, oRes, pRes, uRes, mRes, setRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/orders'),
        api.get('/products'),
        api.get('/admin/users'),
        api.get('/admin/messages'),
        api.get('/admin/settings'),
      ]);
      setStats(sRes.data);
      setOrders(oRes.data);
      setProducts(pRes.data);
      setUsers(uRes.data);
      setMessages(mRes.data);
      if (setRes.data) {
        setTgSettings({
          telegramBotToken: setRes.data.telegramBotToken || '',
          telegramBotUsername: setRes.data.telegramBotUsername || '',
          telegramChatId: setRes.data.telegramChatId || '',
          telegramAccountLabel: setRes.data.telegramAccountLabel || '',
          telegramEnabled: setRes.data.telegramEnabled ?? true,
          notifyOnNewOrder: setRes.data.notifyOnNewOrder ?? true,
          notifyOnStatusChange: setRes.data.notifyOnStatusChange ?? true,
          notifyOnMessage: setRes.data.notifyOnMessage ?? true,
        });
      }
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      const sRes = await api.get('/admin/stats');
      setStats(sRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handlePaymentReview = async (orderId, paymentStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/payment-status`, { paymentStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      const sRes = await api.get('/admin/stats');
      setStats(sRes.data);
    } catch (err) { alert(err.response?.data?.message || 'Failed to update payment status'); }
  };

  const handleViewReceipt = async (receiptUrl) => {
    const preview = window.open('', '_blank');
    try {
      const { data } = await api.get(receiptUrl.replace(/^\/api/, ''), { responseType: 'blob' });
      const imageUrl = URL.createObjectURL(data);
      if (preview) preview.location.href = imageUrl;
      else window.location.href = imageUrl;
    } catch (err) {
      preview?.close();
      alert(err.response?.data?.message || 'Unable to open receipt');
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setProdForm(EMPTY_PRODUCT);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingId(prod._id);
    setProdForm({
      name: prod.name,
      badge: prod.badge || '',
      category: Array.isArray(prod.category) ? prod.category : ['womens'],
      family: prod.family || 'floral',
      price: prod.price,
      oldPrice: prod.oldPrice || 0,
      stock: prod.stock,
      image: prod.image,
      desc: prod.desc,
      isFeatured: Boolean(prod.isFeatured),
      customFilters: prod.customFilters || {},
      notes: prod.notes || EMPTY_PRODUCT.notes,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/products/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProdForm((prev) => ({ ...prev, image: data.imageUrl }));
    } catch {
      alert('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProd(true);
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, prodForm);
      } else {
        await api.post('/products', prodForm);
      }
      setModalOpen(false);
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save product');
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/products/${id}`);
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const toggleCategory = (cat) => {
    setProdForm((prev) => {
      const exists = prev.category.includes(cat);
      const next = exists ? prev.category.filter((c) => c !== cat) : [...prev.category, cat];
      return { ...prev, category: next.length > 0 ? next : ['womens'] };
    });
  };

  const toggleCustomFilter = (groupKey, optVal) => {
    setProdForm((prev) => {
      const currentMap = prev.customFilters || {};
      const currentArr = Array.isArray(currentMap[groupKey]) ? currentMap[groupKey] : [];
      const exists = currentArr.includes(optVal);
      const nextArr = exists ? currentArr.filter((v) => v !== optVal) : [...currentArr, optVal];
      return {
        ...prev,
        customFilters: { ...currentMap, [groupKey]: nextArr },
      };
    });
  };

  const handleToggleFeatured = async (prod) => {
    try {
      const { data } = await api.put(`/products/${prod._id}`, { isFeatured: !prod.isFeatured });
      setProducts((prev) => prev.map((p) => (p._id === prod._id ? data : p)));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update featured status');
    }
  };

  const handleReviewMessage = async (msgId) => {
    try {
      const { data } = await api.patch(`/admin/messages/${msgId}`, { status: 'Reviewed' });
      setMessages((prev) => prev.map((m) => (m._id === msgId ? data : m)));
      const sRes = await api.get('/admin/stats');
      setStats(sRes.data);
    } catch {
      // ignore
    }
  };

  const handleSaveTelegram = async (e) => {
    e.preventDefault();
    setTgSaving(true);
    setTgStatus({ type: '', text: '' });
    try {
      await api.put('/admin/settings', tgSettings);
      setTgStatus({ type: 'success', text: 'Telegram Bot settings saved in MongoDB!' });
    } catch (err) {
      setTgStatus({ type: 'error', text: err.response?.data?.message || 'Failed to save settings' });
    } finally {
      setTgSaving(false);
    }
  };

  const handleTestTelegram = async () => {
    setTgTesting(true);
    setTgStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/admin/settings/test-telegram', {
        telegramBotToken: tgSettings.telegramBotToken,
        telegramChatId: tgSettings.telegramChatId,
      });
      setTgStatus({ type: 'success', text: data.message });
    } catch (err) {
      setTgStatus({ type: 'error', text: err.response?.data?.message || 'Test failed' });
    } finally {
      setTgTesting(false);
    }
  };

  const handleVerifyBot = async () => {
    setTgLinking(true);
    setTgStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/admin/settings/telegram-info', {
        telegramBotToken: tgSettings.telegramBotToken,
      });
      setTgSettings((prev) => ({ ...prev, telegramBotUsername: data.botUsername || '' }));
      setTgStatus({
        type: 'success',
        text: `Bot @${data.botUsername} verified! Click "Open Bot in Telegram", press START, then click "Link Telegram Account".`,
      });
    } catch (err) {
      setTgStatus({ type: 'error', text: err.response?.data?.message || 'Invalid Bot Token' });
    } finally {
      setTgLinking(false);
    }
  };

  const handleLinkTelegramAccount = async () => {
    setTgLinking(true);
    setTgStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/admin/settings/telegram-link', {
        telegramBotToken: tgSettings.telegramBotToken,
      });
      setTgSettings((prev) => ({
        ...prev,
        telegramChatId: data.chatId,
        telegramAccountLabel: data.accountLabel,
        telegramEnabled: true,
      }));
      setTgStatus({ type: 'success', text: data.message });
    } catch (err) {
      setTgStatus({ type: 'error', text: err.response?.data?.message || 'Could not detect Telegram chat yet' });
    } finally {
      setTgLinking(false);
    }
  };

  const handleUnlinkTelegramAccount = async () => {
    setTgLinking(true);
    try {
      await api.post('/admin/settings/telegram-unlink');
      setTgSettings((prev) => ({ ...prev, telegramChatId: '', telegramAccountLabel: '' }));
      setTgStatus({ type: 'success', text: 'Telegram account unlinked. You can link a new account anytime.' });
    } catch (err) {
      setTgStatus({ type: 'error', text: err.response?.data?.message || 'Failed to unlink' });
    } finally {
      setTgLinking(false);
    }
  };

  const handleUpdateCredentials = async (e) => {
    e.preventDefault();
    setCredStatus({ type: '', text: '' });
    if (credForm.newPassword && credForm.newPassword !== credForm.confirmPassword) {
      setCredStatus({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setCredSaving(true);
    try {
      const res = await updateAdminCredentials({
        name: credForm.name,
        email: credForm.email,
        currentPassword: credForm.currentPassword,
        newPassword: credForm.newPassword || undefined,
      });
      setCredForm((prev) => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
      setCredStatus({ type: 'success', text: res.message || 'Admin email & password updated!' });
    } catch (err) {
      setCredStatus({ type: 'error', text: err.response?.data?.message || 'Failed to update credentials' });
    } finally {
      setCredSaving(false);
    }
  };

  // Donut Chart calculation from real MongoDB order counts
  const totalOrd = Math.max(1, stats?.totalOrders || 0);
  const deliveredPct = Math.round(((stats?.deliveredOrders || 0) / totalOrd) * 100);
  const transitPct = Math.round(((stats?.inTransitOrders || 0) / totalOrd) * 100);
  const pendingPct = Math.max(0, 100 - deliveredPct - transitPct);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Sparkles, badge: products.length },
    { id: 'orders', label: 'Orders', icon: Package, badge: orders.length },
    { id: 'users', label: 'Customers', icon: Users, badge: users.length },
    { id: 'messages', label: 'Inquiries', icon: MessageSquare, badge: stats?.unreadMessages || 0 },
    { id: 'cms', label: 'Site & Content', icon: Globe },
    { id: 'telegram', label: 'Telegram Bot', icon: Bot },
    { id: 'security', label: 'Admin Account', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-rose-bg">
      {/* FULL-HEIGHT DARK BURGUNDY SIDEBAR (Matching Figma Admin Screen) */}
      <aside className="w-full lg:w-[250px] bg-burgundy-dark text-white flex flex-col justify-between flex-shrink-0 border-r border-gold-accent/15">
        <div>
          {/* Logo */}
          <div className="px-6 py-6 border-b border-white/10">
            <Link to="/" className="block">
              <span className="font-serif text-2xl font-bold text-white block leading-none">
                {siteConfig?.siteInfo?.brandName || 'Hojayira'}
              </span>
              <span className="text-[10px] tracking-[4px] uppercase text-gold-accent block mt-1">
                {siteConfig?.siteInfo?.brandAdminSub || 'SCENTS ADMIN'}
              </span>
            </Link>
          </div>

          {/* Nav Links */}
          <nav className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    active
                      ? 'bg-burgundy-light text-white shadow border border-gold-accent/25'
                      : 'text-[#D6BDC2] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} className={active ? 'text-gold-accent' : ''} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-accent text-burgundy-dark font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Store / Logout */}
        <div className="hidden lg:block p-4 border-t border-white/10 space-y-1.5">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-gold-accent hover:bg-white/10 transition"
          >
            <Store size={16} /> Back to Storefront
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-accent hover:bg-white/10 transition"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White Bar matching Figma */}
        <header className="bg-white border-b border-rose-border px-6 sm:px-8 h-[74px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-2xl font-bold text-burgundy-dark capitalize">
              {sidebarItems.find((i) => i.id === tab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition"
            >
              <Plus size={15} /> Add Fragrance
            </button>
            <Link
              to="/"
              className="lg:hidden inline-flex items-center gap-1 px-3 py-2 rounded-full border border-rose-border text-xs font-bold text-burgundy-dark"
            >
              <Store size={14} /> Store
            </Link>
            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-rose-border">
              <div className="w-9 h-9 rounded-full bg-burgundy-primary text-gold-accent font-serif font-bold text-sm flex items-center justify-center">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div className="text-xs">
                <strong className="block text-ink-dark">{user?.name?.split(' ')[0]}</strong>
                <span className="text-[11px] text-ink-muted">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <main className="p-6 sm:p-8 space-y-7 flex-1">
          {loading ? (
            <div className="bg-white rounded-2xl p-12 border border-rose-border text-center text-sm text-ink-muted">
              Loading dashboard analytics from MongoDB...
            </div>
          ) : (
            <>
              {/* OVERVIEW DASHBOARD TAB (Matching Figma Charts + Recent Orders) */}
              {tab === 'dashboard' && (
                <div className="space-y-7">
                  {/* 3-4 KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                    {[
                      {
                        label: 'Total Products',
                        value: stats?.productCount ?? products.length,
                        trend: '+12%',
                        icon: ShoppingBag,
                      },
                      {
                        label: 'Total Orders',
                        value: stats?.totalOrders ?? orders.length,
                        trend: '+18%',
                        icon: Package,
                      },
                      {
                        label: 'Total Revenue',
                        value: formatEGP(stats?.totalRevenue || 0),
                        trend: '+22%',
                        icon: DollarSign,
                      },
                      {
                        label: 'Registered Clients',
                        value: stats?.userCount ?? 0,
                        trend: `${stats?.unreadMessages || 0} New Msg`,
                        icon: Users,
                      },
                    ].map((card) => {
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.label}
                          className="bg-white rounded-2xl p-5 border border-rose-border luxury-shadow-sm flex items-start justify-between"
                        >
                          <div>
                            <span className="text-xs font-semibold text-ink-muted">{card.label}</span>
                            <p className="font-serif text-2xl sm:text-3xl font-bold text-burgundy-dark mt-1.5">
                              {card.value}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 mt-2">
                              <TrendingUp size={12} /> {card.trend}
                            </span>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-rose-card border border-rose-border text-burgundy-primary flex items-center justify-center">
                            <Icon size={18} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Charts Row (Sales Overview SVG Area + Order Status Donut) */}
                  <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-6">
                    {/* Sales Overview Area Chart */}
                    <div className="bg-white rounded-2xl p-6 border border-rose-border luxury-shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                          <h3 className="font-serif text-lg font-bold text-burgundy-dark">Sales Overview</h3>
                          <p className="text-xs text-ink-muted">Live boutique performance across recent weeks</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="flex items-center gap-1.5 font-semibold text-burgundy-dark">
                            <span className="w-2.5 h-2.5 rounded-full bg-burgundy-primary" /> This Period
                          </span>
                          <span className="flex items-center gap-1.5 text-ink-muted">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-accent" /> Target
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-52">
                        <svg viewBox="0 0 600 180" className="w-full h-full overflow-visible">
                          <defs>
                            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#3A0813" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#FCEBED" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>
                          {/* Grid lines */}
                          {[30, 70, 110, 150].map((y) => (
                            <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#F0D5D8" strokeDasharray="4 4" />
                          ))}
                          {/* Target subtle line */}
                          <path
                            d="M 20 135 Q 140 115, 250 120 T 450 85 T 580 70"
                            fill="none"
                            stroke="#E8A2AE"
                            strokeWidth="2.5"
                          />
                          {/* Area fill */}
                          <path
                            d="M 20 125 C 90 90, 140 110, 210 75 C 280 40, 350 85, 420 55 C 490 25, 540 50, 580 30 L 580 160 L 20 160 Z"
                            fill="url(#salesFill)"
                          />
                          {/* Primary line */}
                          <path
                            d="M 20 125 C 90 90, 140 110, 210 75 C 280 40, 350 85, 420 55 C 490 25, 540 50, 580 30"
                            fill="none"
                            stroke="#3A0813"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          {/* Points */}
                          {[
                            [20, 125, 'Wk 1'],
                            [210, 75, 'Wk 2'],
                            [420, 55, 'Wk 3'],
                            [580, 30, 'Wk 4'],
                          ].map(([cx, cy, lbl]) => (
                            <g key={lbl}>
                              <circle cx={cx} cy={cy} r="5" fill="#fff" stroke="#3A0813" strokeWidth="2.5" />
                              <text x={cx} y="176" textAnchor="middle" fill="#755257" fontSize="11">
                                {lbl}
                              </text>
                            </g>
                          ))}
                        </svg>
                      </div>
                    </div>

                    {/* Order Status Donut Chart */}
                    <div className="bg-white rounded-2xl p-6 border border-rose-border luxury-shadow-sm flex flex-col justify-between">
                      <h3 className="font-serif text-lg font-bold text-burgundy-dark mb-4">Order Status</h3>

                      <div className="flex items-center justify-center my-2">
                        <div
                          className="w-36 h-36 rounded-full flex items-center justify-center relative"
                          style={{
                            background: `conic-gradient(#3A0813 0% ${deliveredPct}%, #E8A2AE ${deliveredPct}% ${
                              deliveredPct + transitPct
                            }%, #FCEBED ${deliveredPct + transitPct}% 100%)`,
                          }}
                        >
                          <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center shadow-inner">
                            <span className="font-serif text-xl font-bold text-burgundy-dark">
                              {stats?.totalOrders ?? 0}
                            </span>
                            <span className="text-[10px] text-ink-muted uppercase">Orders</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs pt-3">
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-2 font-semibold text-ink-dark">
                            <span className="w-2.5 h-2.5 rounded-full bg-burgundy-primary" /> Delivered
                          </span>
                          <strong>{deliveredPct}%</strong>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-2 font-semibold text-ink-dark">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-accent" /> In Transit
                          </span>
                          <strong>{transitPct}%</strong>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-2 font-semibold text-ink-dark">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-card border border-rose-border" />{' '}
                            Confirmed / Pending
                          </span>
                          <strong>{pendingPct}%</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Orders Table */}
                  <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-rose-border flex items-center justify-between">
                      <h3 className="font-serif text-lg font-bold text-burgundy-dark">Recent Orders</h3>
                      <button
                        type="button"
                        onClick={() => setTab('orders')}
                        className="text-xs font-bold text-burgundy-primary hover:underline"
                      >
                        Manage All Orders →
                      </button>
                    </div>
                    <div className="divide-y divide-rose-border">
                      {orders.slice(0, 5).map((o) => (
                        <div key={o._id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            {o.items[0]?.image && (
                              <img
                                src={resolveImageUrl(o.items[0].image)}
                                alt={o.items[0].name}
                                className="w-11 h-11 rounded-xl object-cover bg-rose-card"
                              />
                            )}
                            <div>
                              <strong className="font-mono text-sm text-burgundy-dark">{o.orderNumber}</strong>
                              <span className="block text-xs text-ink-muted">
                                {o.shippingAddress.fullName} · {o.items.length} item(s)
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <strong className="text-sm text-burgundy-primary">{formatEGP(o.totalAmount)}</strong>
                            <span
                              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                                STATUS_STYLE[o.status] || STATUS_STYLE.Confirmed
                              }`}
                            >
                              {o.status}
                            </span>
                            <span className="text-[11px] text-ink-muted hidden sm:inline">
                              {new Date(o.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ORDERS TAB */}
              {tab === 'orders' && (
                <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-rose-bg border-b border-rose-border text-xs uppercase text-ink-muted">
                      <tr>
                        <th className="px-5 py-4">Order ID</th>
                        <th className="px-5 py-4">Client & Address</th>
                        <th className="px-5 py-4">Items</th>
                        <th className="px-5 py-4">Total</th>
                        <th className="px-5 py-4">Payment</th>
                        <th className="px-5 py-4">Receipt review</th>
                        <th className="px-5 py-4">Fulfillment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-border">
                      {orders.map((order) => (
                        <tr key={order._id} className="hover:bg-rose-bg/30">
                          <td className="px-5 py-4 font-mono font-bold text-burgundy-dark whitespace-nowrap">
                            {order.orderNumber}
                            <span className="block text-[11px] font-sans font-normal text-ink-muted">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-semibold text-ink-dark">{order.shippingAddress.fullName}</div>
                            <div className="text-xs text-ink-muted">{order.shippingAddress.phone}</div>
                            <div className="text-xs text-ink-muted">
                              {order.shippingAddress.street}, {order.shippingAddress.city}
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="space-y-1">
                              {order.items.map((it, idx) => (
                                <div key={idx} className="text-xs text-ink-dark">
                                  <strong>{it.qty}×</strong> {it.name}
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="px-5 py-4 font-bold text-burgundy-primary whitespace-nowrap">
                            {formatEGP(order.totalAmount)}
                          </td>
                          <td className="px-5 py-4 text-xs text-ink-muted">{order.paymentMethod}<span className="block mt-1">{order.paymentStatus}</span>{order.paymentSenderPhone && <span dir="ltr" className="block mt-1 text-ink-dark">From: {order.paymentSenderPhone}</span>}</td>
                          <td className="px-5 py-4 min-w-[190px]">
                            {order.receiptUrl ? <button type="button" onClick={() => handleViewReceipt(order.receiptUrl)} className="block mb-2 text-xs font-bold text-burgundy-primary underline">View transfer receipt</button> : <span className="block mb-2 text-xs text-ink-muted">No receipt</span>}
                            {order.receiptUrl && <select value={order.paymentStatus} onChange={(e) => handlePaymentReview(order._id, e.target.value)} className="max-w-full px-2 py-1.5 rounded-lg border border-rose-border bg-white text-xs">
                              {['Submitted', 'Paid', 'Rejected'].map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>}
                          </td>
                          <td className="px-5 py-4">
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                              className="px-3 py-1.5 rounded-full border border-rose-border bg-rose-bg text-xs font-bold text-burgundy-dark outline-none cursor-pointer"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PRODUCTS TAB */}
              {tab === 'products' && (
                <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-rose-bg border-b border-rose-border text-xs uppercase text-ink-muted">
                      <tr>
                        <th className="px-5 py-4">Perfume</th>
                        <th className="px-5 py-4">Category & Family</th>
                        <th className="px-5 py-4">Price</th>
                        <th className="px-5 py-4">Stock</th>
                        <th className="px-5 py-4">Featured</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-border">
                      {products.map((prod) => (
                        <tr key={prod._id} className="hover:bg-rose-bg/30">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={resolveImageUrl(prod.image)}
                                alt={prod.name}
                                className="w-12 h-12 rounded-xl object-cover bg-rose-card flex-shrink-0"
                              />
                              <div>
                                <div className="font-serif font-bold text-ink-dark">{prod.name}</div>
                                <span className="text-[11px] bg-rose-card text-burgundy-primary px-2 py-0.5 rounded-full font-semibold">
                                  {prod.badge}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs text-ink-muted">
                            <div>{Array.isArray(prod.category) ? prod.category.join(', ') : prod.category}</div>
                            <div className="capitalize font-semibold text-ink-dark">{prod.family}</div>
                          </td>
                          <td className="px-5 py-4 font-bold text-burgundy-primary whitespace-nowrap">
                            {formatEGP(prod.price)}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                                prod.stock > 5 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                              }`}
                            >
                              {prod.stock} units
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(prod)}
                              className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                                prod.isFeatured
                                  ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                                  : 'bg-rose-bg border-rose-border text-ink-muted hover:border-burgundy-primary'
                              }`}
                              title="Click to toggle Featured on Home"
                            >
                              {prod.isFeatured ? '★ Featured' : 'Standard'}
                            </button>
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(prod)}
                              className="p-2 rounded-lg border border-rose-border text-ink-dark hover:bg-rose-card hover:text-burgundy-primary transition"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod._id, prod.name)}
                              className="p-2 rounded-lg border border-rose-border text-red-600 hover:bg-red-50 transition"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* USERS TAB */}
              {tab === 'users' && (
                <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-rose-bg border-b border-rose-border text-xs uppercase text-ink-muted">
                      <tr>
                        <th className="px-5 py-4">Name</th>
                        <th className="px-5 py-4">Email & Phone</th>
                        <th className="px-5 py-4">City / Address</th>
                        <th className="px-5 py-4">Role</th>
                        <th className="px-5 py-4">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-border">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-rose-bg/30">
                          <td className="px-5 py-4 font-semibold text-ink-dark">{u.name}</td>
                          <td className="px-5 py-4 text-xs">
                            <div>{u.email}</div>
                            <div className="text-ink-muted">{u.phone || '—'}</div>
                          </td>
                          <td className="px-5 py-4 text-xs text-ink-muted">
                            {u.city} {u.address ? `— ${u.address}` : ''}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                                u.role === 'admin'
                                  ? 'bg-burgundy-primary text-gold-accent'
                                  : 'bg-rose-card text-burgundy-primary'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs text-ink-muted">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* MESSAGES TAB */}
              {tab === 'messages' && (
                <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm divide-y divide-rose-border">
                  {messages.length === 0 ? (
                    <div className="p-10 text-center text-sm text-ink-muted">No concierge inquiries submitted yet.</div>
                  ) : (
                    messages.map((m) => (
                      <div key={m._id} className="p-6 flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex items-center gap-2">
                            <strong className="font-serif text-base text-burgundy-dark">{m.subject}</strong>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                m.status === 'New' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>
                          <p className="text-xs text-ink-muted">
                            From <strong>{m.name}</strong> ({m.email}) · {new Date(m.createdAt).toLocaleString()}
                          </p>
                          <p className="text-sm text-ink-dark pt-2">{m.message}</p>
                        </div>

                        {m.status === 'New' && (
                          <button
                            type="button"
                            onClick={() => handleReviewMessage(m._id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy-primary text-white text-xs font-semibold hover:bg-burgundy-dark transition"
                          >
                            <CheckCircle2 size={14} /> Mark Reviewed
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TELEGRAM BOT SETTINGS TAB */}
              {tab === 'telegram' && (
                <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm p-7 sm:p-9 space-y-6 max-w-3xl">
                  <div className="flex items-start justify-between flex-wrap gap-4 pb-5 border-b border-rose-border">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-burgundy-primary text-gold-accent flex items-center justify-center flex-shrink-0">
                        <Bot size={24} />
                      </div>
                      <div>
                        <h2 className="font-serif text-2xl font-bold text-burgundy-dark">
                          Telegram Bot & Account Linking
                        </h2>
                        <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                          Link your Telegram account with the bot in 1 click to get instant notifications for new orders, dispatch updates, and client messages.
                        </p>
                      </div>
                    </div>

                    {tgSettings.telegramChatId ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                        <CheckCircle2 size={14} /> Connected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
                        Not Linked Yet
                      </span>
                    )}
                  </div>

                  {tgSettings.telegramChatId && (
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-700 block">
                          Linked Telegram Account
                        </span>
                        <p className="font-serif text-lg font-bold text-ink-dark">
                          {tgSettings.telegramAccountLabel || `Chat ID: ${tgSettings.telegramChatId}`}
                        </p>
                        <p className="text-xs text-ink-muted font-mono">
                          Chat ID: {tgSettings.telegramChatId}{' '}
                          {tgSettings.telegramBotUsername ? `· Bot: @${tgSettings.telegramBotUsername}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleUnlinkTelegramAccount}
                        disabled={tgLinking}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 transition"
                      >
                        <Unlink size={14} /> Unlink Account
                      </button>
                    </div>
                  )}

                  <div className="bg-rose-bg border border-rose-border rounded-2xl p-5 space-y-4">
                    <div>
                      <strong className="text-sm font-serif text-burgundy-dark block">
                        Quick Connect Your Telegram Account
                      </strong>
                      <p className="text-xs text-ink-muted mt-0.5">
                        Create a bot via <strong>@BotFather</strong> (<code className="bg-white px-1 rounded">/newbot</code>), paste the Bot Token below, press Start in the bot, and click Link Account.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ink-dark mb-1.5">1. Telegram Bot Token</label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={tgSettings.telegramBotToken}
                          onChange={(e) => setTgSettings({ ...tgSettings, telegramBotToken: e.target.value })}
                          placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                          className="flex-1 min-w-[220px] px-4 py-2.5 rounded-xl border border-rose-border bg-white focus:border-burgundy-primary outline-none text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyBot}
                          disabled={tgLinking}
                          className="px-4 py-2.5 rounded-xl bg-burgundy-light text-white text-xs font-bold hover:bg-burgundy-dark transition disabled:opacity-60"
                        >
                          Verify Bot
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {tgSettings.telegramBotUsername && (
                        <a
                          href={`https://t.me/${tgSettings.telegramBotUsername}?start=hojayira_admin`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 transition shadow-sm"
                        >
                          <ExternalLink size={14} />
                          2. Open @{tgSettings.telegramBotUsername} in Telegram
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleLinkTelegramAccount}
                        disabled={tgLinking}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition shadow-sm disabled:opacity-60"
                      >
                        <Link2 size={15} />
                        {tgLinking ? 'Detecting Account...' : 'Link Telegram Account (Auto-Detect)'}
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSaveTelegram} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-ink-dark mb-1.5">
                        Chat ID (Auto-filled when linked, or enter manually)
                      </label>
                      <input
                        type="text"
                        value={tgSettings.telegramChatId}
                        onChange={(e) => setTgSettings({ ...tgSettings, telegramChatId: e.target.value })}
                        placeholder="Auto-detected after clicking Link Telegram Account"
                        className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-xs font-mono"
                      />
                    </div>

                    <div className="bg-rose-bg/60 border border-rose-border rounded-2xl p-4 space-y-2.5">
                      <label className="flex items-center gap-2.5 text-xs font-bold text-burgundy-dark cursor-pointer">
                        <input
                          type="checkbox"
                          checked={tgSettings.telegramEnabled}
                          onChange={(e) => setTgSettings({ ...tgSettings, telegramEnabled: e.target.checked })}
                          className="accent-burgundy-primary w-4 h-4"
                        />
                        Enable Telegram Bot Alerts
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 pl-1">
                        <label className="flex items-center gap-2 text-xs text-ink-dark cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tgSettings.notifyOnNewOrder}
                            onChange={(e) => setTgSettings({ ...tgSettings, notifyOnNewOrder: e.target.checked })}
                            className="accent-burgundy-primary w-4 h-4"
                          />
                          New Order Placed
                        </label>
                        <label className="flex items-center gap-2 text-xs text-ink-dark cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tgSettings.notifyOnStatusChange}
                            onChange={(e) => setTgSettings({ ...tgSettings, notifyOnStatusChange: e.target.checked })}
                            className="accent-burgundy-primary w-4 h-4"
                          />
                          Order Dispatched / Updated
                        </label>
                        <label className="flex items-center gap-2 text-xs text-ink-dark cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tgSettings.notifyOnMessage}
                            onChange={(e) => setTgSettings({ ...tgSettings, notifyOnMessage: e.target.checked })}
                            className="accent-burgundy-primary w-4 h-4"
                          />
                          Contact Messages
                        </label>
                      </div>
                    </div>

                    {tgStatus.text && (
                      <div
                        className={`p-3 rounded-xl text-xs font-semibold border ${
                          tgStatus.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        {tgStatus.text}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={tgSaving}
                        className="px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition disabled:opacity-60"
                      >
                        {tgSaving ? 'Saving...' : 'Save Telegram Settings'}
                      </button>
                      <button
                        type="button"
                        onClick={handleTestTelegram}
                        disabled={tgTesting}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-burgundy-primary text-burgundy-primary text-xs font-bold hover:bg-burgundy-primary hover:text-white transition disabled:opacity-60"
                      >
                        <Send size={14} />
                        {tgTesting ? 'Sending Test...' : 'Send Test Message'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* FULL SITE & CONTENT CMS EDITOR TAB */}
              {tab === 'cms' && (
                <AdminSiteEditor
                  products={products}
                  onToggleFeatured={handleToggleFeatured}
                  onOpenEditProduct={openEditModal}
                />
              )}

              {/* ADMIN SECURITY (EMAIL & PASSWORD) TAB */}
              {tab === 'security' && (
                <div className="bg-white rounded-2xl border border-rose-border luxury-shadow-sm p-7 sm:p-9 space-y-6 max-w-2xl">
                  <div className="flex items-start gap-4 pb-5 border-b border-rose-border">
                    <div className="w-12 h-12 rounded-2xl bg-burgundy-primary text-gold-accent flex items-center justify-center flex-shrink-0">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-burgundy-dark">
                        Admin Credentials & Security
                      </h2>
                      <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                        Change your administrator email address, display name, or password securely. Your session updates automatically without logging out.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleUpdateCredentials} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ink-dark mb-1.5">Admin Display Name</label>
                        <input
                          type="text"
                          required
                          value={credForm.name}
                          onChange={(e) => setCredForm({ ...credForm, name: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink-dark mb-1.5">Admin Login Email *</label>
                        <input
                          type="email"
                          required
                          value={credForm.email}
                          onChange={(e) => setCredForm({ ...credForm, email: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                        />
                      </div>
                    </div>

                    {user?.authProvider !== 'google' && (
                      <div>
                        <label className="block text-xs font-bold text-ink-dark mb-1.5">
                          Current Password * (Required to confirm changes)
                        </label>
                        <input
                          type="password"
                          required
                          value={credForm.currentPassword}
                          onChange={(e) => setCredForm({ ...credForm, currentPassword: e.target.value })}
                          placeholder="Enter current password"
                          className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rose-border">
                      <div>
                        <label className="block text-xs font-bold text-ink-dark mb-1.5">
                          New Password (Leave blank to keep current)
                        </label>
                        <input
                          type="password"
                          value={credForm.newPassword}
                          onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })}
                          placeholder="Min 6 characters"
                          className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink-dark mb-1.5">Confirm New Password</label>
                        <input
                          type="password"
                          value={credForm.confirmPassword}
                          onChange={(e) => setCredForm({ ...credForm, confirmPassword: e.target.value })}
                          placeholder="Repeat new password"
                          className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                        />
                      </div>
                    </div>

                    {credStatus.text && (
                      <div
                        className={`flex items-center gap-2 p-3 rounded-xl text-xs font-semibold border ${
                          credStatus.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        {credStatus.type === 'success' && <CheckCircle2 size={15} />}
                        {credStatus.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={credSaving}
                      className="px-7 py-3 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition disabled:opacity-60"
                    >
                      {credSaving ? 'Updating...' : 'Update Email & Password'}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[120] bg-burgundy-dark/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-2xl border border-rose-border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-burgundy-primary text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">
                {editingId ? 'Edit Fragrance' : 'Create New Fragrance'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold-accent hover:text-burgundy-dark"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Badge Label</label>
                  <input
                    type="text"
                    value={prodForm.badge}
                    onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                    placeholder="Best Seller / New Arrival"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Price (EGP) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Old Price (EGP)</label>
                  <input
                    type="number"
                    min={0}
                    value={prodForm.oldPrice}
                    onChange={(e) => setProdForm({ ...prodForm, oldPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5">Categories</label>
                  <div className="flex flex-wrap gap-2">
                    {(siteConfig?.shopFilters?.categories?.length
                      ? siteConfig.shopFilters.categories
                      : [
                          { val: 'womens', labelEn: "Women's" },
                          { val: 'sets', labelEn: 'Sets' },
                          { val: 'unisex', labelEn: 'Unisex' },
                        ]
                    ).map((cat) => (
                      <button
                        key={cat.val}
                        type="button"
                        onClick={() => toggleCategory(cat.val)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                          prodForm.category.includes(cat.val)
                            ? 'bg-burgundy-primary text-white border-burgundy-primary'
                            : 'bg-rose-bg text-ink-dark border-rose-border'
                        }`}
                      >
                        {cat.labelEn || cat.val}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Fragrance Family</label>
                  <select
                    value={prodForm.family}
                    onChange={(e) => setProdForm({ ...prodForm, family: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none"
                  >
                    {(siteConfig?.shopFilters?.families?.length
                      ? siteConfig.shopFilters.families
                      : [
                          { val: 'floral', labelEn: 'Floral & Rose' },
                          { val: 'sweet', labelEn: 'Sweet & Gourmand' },
                          { val: 'oriental', labelEn: 'Oriental Amber & Oud' },
                        ]
                    ).map((fam) => (
                      <option key={fam.val} value={fam.val}>
                        {fam.labelEn || fam.val}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(siteConfig?.shopFilters?.customGroups || []).length > 0 && (
                <div className="bg-rose-bg/40 border border-rose-border rounded-xl p-3.5 space-y-3">
                  <span className="block text-xs font-bold text-burgundy-dark">
                    Custom Filters / Attributes (فلاتر وخصائص المنتج المضافة من الإعدادات)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {siteConfig.shopFilters.customGroups.map((grp) => {
                      const selectedVals = Array.isArray(prodForm.customFilters?.[grp.key])
                        ? prodForm.customFilters[grp.key]
                        : [];
                      return (
                        <div key={grp.key}>
                          <label className="block text-[11px] font-bold text-ink-dark mb-1.5">
                            {grp.labelEn || grp.key} {grp.labelAr ? `(${grp.labelAr})` : ''}
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {(grp.options || []).map((opt) => {
                              const active = selectedVals.includes(opt.val);
                              return (
                                <button
                                  key={opt.val}
                                  type="button"
                                  onClick={() => toggleCustomFilter(grp.key, opt.val)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                                    active
                                      ? 'bg-burgundy-primary text-white border-burgundy-primary'
                                      : 'bg-white text-ink-dark border-rose-border hover:border-burgundy-primary'
                                  }`}
                                >
                                  {opt.labelEn || opt.val}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1">Product Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-card border border-rose-border text-burgundy-primary text-xs font-bold cursor-pointer hover:bg-gold-accent/40">
                    <Upload size={14} />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={prodForm.desc}
                  onChange={(e) => setProdForm({ ...prodForm, desc: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Top Notes</label>
                  <input
                    type="text"
                    value={prodForm.notes?.top || ''}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, notes: { ...(prodForm.notes || {}), top: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-rose-border bg-rose-bg/40 outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Heart Notes</label>
                  <input
                    type="text"
                    value={prodForm.notes?.heart || ''}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, notes: { ...(prodForm.notes || {}), heart: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-rose-border bg-rose-bg/40 outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Base Notes</label>
                  <input
                    type="text"
                    value={prodForm.notes?.base || ''}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, notes: { ...(prodForm.notes || {}), base: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-rose-border bg-rose-bg/40 outline-none text-xs"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.isFeatured}
                  onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                  className="accent-burgundy-primary w-4 h-4"
                />
                Feature on Home Page
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-rose-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-rose-border text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProd}
                  className="px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition"
                >
                  {savingProd ? 'Saving...' : editingId ? 'Update Fragrance' : 'Create Fragrance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
