import { useEffect, useMemo, useState } from 'react';
import {
  Globe,
  Home,
  SlidersHorizontal,
  FileText,
  Save,
  RotateCcw,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  Star,
  Pencil,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const TextPair = ({ label, k, draft, onChangeText, multiline = false, rows = 2 }) => {
  const enVal = draft.translations?.en?.[k] ?? '';
  const arVal = draft.translations?.ar?.[k] ?? '';
  return (
    <div className="bg-rose-bg/40 border border-rose-border rounded-xl p-3.5 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-burgundy-dark">{label}</span>
        <span className="text-[10px] font-mono text-ink-muted">{k}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-bold uppercase text-ink-muted mb-1">English</label>
          {multiline ? (
            <textarea
              rows={rows}
              value={enVal}
              onChange={(e) => onChangeText('en', k, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white text-xs outline-none focus:border-burgundy-primary"
            />
          ) : (
            <input
              type="text"
              value={enVal}
              onChange={(e) => onChangeText('en', k, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white text-xs outline-none focus:border-burgundy-primary"
            />
          )}
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase text-ink-muted mb-1">العربية (Arabic)</label>
          {multiline ? (
            <textarea
              rows={rows}
              dir="rtl"
              value={arVal}
              onChange={(e) => onChangeText('ar', k, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white text-xs outline-none focus:border-burgundy-primary"
            />
          ) : (
            <input
              type="text"
              dir="rtl"
              value={arVal}
              onChange={(e) => onChangeText('ar', k, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white text-xs outline-none focus:border-burgundy-primary"
            />
          )}
        </div>
      </div>
    </div>
  );
};

const ImageField = ({ label, value, onChange, uploading, onUpload }) => (
  <div className="bg-rose-bg/40 border border-rose-border rounded-xl p-3.5 space-y-2.5">
    <label className="block text-xs font-bold text-burgundy-dark">{label}</label>
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
      <img
        src={resolveImageUrl(value)}
        alt={label}
        className="w-16 h-16 rounded-xl object-cover bg-burgundy-dark border border-rose-border flex-shrink-0"
      />
      <div className="flex-1 flex flex-col sm:flex-row gap-2 min-w-0">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/..."
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-rose-border bg-white text-xs outline-none focus:border-burgundy-primary"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-rose-border text-burgundy-primary text-xs font-bold cursor-pointer hover:bg-gold-accent/30 transition whitespace-nowrap">
          <Upload size={14} />
          {uploading ? 'Uploading...' : 'Upload Image'}
          <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
        </label>
      </div>
    </div>
  </div>
);

const AdminSiteEditor = ({ products = [], onToggleFeatured, onOpenEditProduct }) => {
  const { siteConfig, applySiteConfig, defaultTranslations } = useLanguage();
  const [subTab, setSubTab] = useState('site');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [rawSearch, setRawSearch] = useState('');

  const buildInitialDraft = (cfg) => ({
    siteInfo: { ...(cfg?.siteInfo || {}) },
    homeMedia: { ...(cfg?.homeMedia || {}) },
    homeCollections: (cfg?.homeCollections || []).map((c) => ({ ...c })),
    shopFilters: {
      categories: (cfg?.shopFilters?.categories || []).map((c) => ({ ...c })),
      families: (cfg?.shopFilters?.families || []).map((f) => ({ ...f })),
      priceRanges: (cfg?.shopFilters?.priceRanges || []).map((p) => ({ ...p })),
      customGroups: (cfg?.shopFilters?.customGroups || []).map((g) => ({
        ...g,
        options: (g.options || []).map((o) => ({ ...o })),
      })),
    },
    careContent: {
      ...(cfg?.careContent || {}),
      faqItems: (cfg?.careContent?.faqItems || []).map((q) => ({ ...q })),
    },
    translations: {
      en: { ...(defaultTranslations?.en || {}), ...(cfg?.translations?.en || {}) },
      ar: { ...(defaultTranslations?.ar || {}), ...(cfg?.translations?.ar || {}) },
    },
  });

  const [draft, setDraft] = useState(() => buildInitialDraft(siteConfig));

  useEffect(() => {
    setDraft(buildInitialDraft(siteConfig));
  }, [siteConfig]);

  const setSiteInfoField = (field, val) => {
    setDraft((prev) => ({ ...prev, siteInfo: { ...prev.siteInfo, [field]: val } }));
  };

  const setHomeMediaField = (field, val) => {
    setDraft((prev) => ({ ...prev, homeMedia: { ...prev.homeMedia, [field]: val } }));
  };

  const setTranslation = (lng, key, val) => {
    setDraft((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lng]: { ...prev.translations[lng], [key]: val },
      },
    }));
  };

  const uploadImage = async (file, key, onDone) => {
    if (!file) return;
    setUploadingKey(key);
    setStatus({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/products/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onDone(data.imageUrl);
      setStatus({ type: 'success', text: 'Image uploaded! Click Save Changes to publish.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Image upload failed' });
    } finally {
      setUploadingKey('');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const payload = {
        ...draft,
        siteInfo: {
          ...draft.siteInfo,
          freeShippingThreshold: Number(draft.siteInfo.freeShippingThreshold) || 0,
          shippingFee: Number(draft.siteInfo.shippingFee) || 0,
        },
        shopFilters: {
          categories: draft.shopFilters.categories.filter((c) => c.val?.trim()),
          families: draft.shopFilters.families.filter((f) => f.val?.trim()),
          priceRanges: draft.shopFilters.priceRanges
            .filter((p) => p.val?.trim())
            .map((p) => ({
              ...p,
              min: p.min === '' || p.min === null || p.min === undefined ? null : Number(p.min),
              max: p.max === '' || p.max === null || p.max === undefined ? null : Number(p.max),
            })),
          customGroups: (draft.shopFilters.customGroups || [])
            .filter((g) => g.key?.trim())
            .map((g) => ({
              ...g,
              options: (g.options || []).filter((o) => o.val?.trim()),
            })),
        },
      };
      const { data } = await api.put('/admin/site', payload);
      if (data.site) {
        applySiteConfig(data.site);
      }
      setStatus({ type: 'success', text: 'All changes saved and published live across the site!' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Failed to save changes' });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all site text, images, filters, and settings back to factory defaults? (Telegram settings will NOT be affected.)')) {
      return;
    }
    setResetting(true);
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/admin/site/reset');
      if (data.site) {
        applySiteConfig(data.site);
      }
      setStatus({ type: 'success', text: 'Storefront reset to defaults!' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Reset failed' });
    } finally {
      setResetting(false);
    }
  };

  const allKeys = useMemo(() => Object.keys(defaultTranslations?.en || {}), [defaultTranslations]);
  const filteredKeys = useMemo(() => {
    const q = rawSearch.trim().toLowerCase();
    if (!q) return allKeys;
    return allKeys.filter(
      (k) =>
        k.toLowerCase().includes(q) ||
        String(draft.translations.en[k] || '')
          .toLowerCase()
          .includes(q) ||
        String(draft.translations.ar[k] || '')
          .toLowerCase()
          .includes(q)
    );
  }, [allKeys, rawSearch, draft.translations]);

  const tabs = [
    { id: 'site', label: 'Contact, payment & footer', arLabel: 'بيانات الموقع والفوتر', icon: Globe },
    { id: 'home', label: 'Homepage & collections', arLabel: 'الرئيسية والصور', icon: Home },
    { id: 'shop', label: 'Shop, products & filters', arLabel: 'المنتجات والفلاتر', icon: SlidersHorizontal },
    { id: 'pages', label: 'Policies & page text', arLabel: 'السياسات وكل النصوص', icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white rounded-2xl border border-rose-border p-5 luxury-shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-burgundy-dark">
            Edit website content
          </h2>
          <p className="text-xs text-ink-muted mt-1">Choose a section to edit the matching part of the storefront. Save & Publish All applies your changes across the site.</p><p dir="rtl" className="text-xs text-ink-muted mt-1">اختار القسم لتعديل الجزء المقابل في الموقع. زر حفظ ونشر الكل يطبق التغييرات على الموقع.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting || saving}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-rose-border text-xs font-semibold text-ink-muted hover:text-red-600 hover:border-red-300 transition disabled:opacity-50"
          >
            <RotateCcw size={14} /> {resetting ? 'Resetting...' : 'Reset Defaults'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || resetting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition shadow disabled:opacity-50"
          >
            <Save size={15} /> {saving ? 'Saving...' : 'Save & Publish All'}
          </button>
        </div>
      </div>

      {status.text && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold border ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {status.type === 'success' && <CheckCircle2 size={16} />}
          {status.text}
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          const active = subTab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setSubTab(tb.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                active
                  ? 'bg-burgundy-primary text-white border-burgundy-primary shadow'
                  : 'bg-white text-ink-dark border-rose-border hover:border-burgundy-primary'
              }`}
            >
              <Icon size={15} />
              <span>{tb.label}</span>
              <span className={`text-[10px] ${active ? 'text-gold-accent' : 'text-ink-muted'}`}>
                ({tb.arLabel})
              </span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: SITE INFO, CONTACT, SHIPPING & FOOTER */}
      {subTab === 'site' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              Brand, Contact, Social Links & Shipping Pricing
            </h3>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h4 className="font-bold text-sm text-burgundy-dark">Payment transfer accounts</h4>
              <p className="text-xs text-ink-muted mt-1 mb-3">These numbers appear to customers at checkout. Leave empty to disable that payment option.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold mb-1">InstaPay account / phone</label><input dir="ltr" value={draft.siteInfo.instapayNumber || ''} onChange={(e) => setSiteInfoField('instapayNumber', e.target.value)} placeholder="Account alias or phone number" className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-white outline-none focus:border-burgundy-primary" /></div>
                <div><label className="block text-xs font-bold mb-1">Vodafone Cash number</label><input dir="ltr" value={draft.siteInfo.vodafoneCashNumber || ''} onChange={(e) => setSiteInfoField('vodafoneCashNumber', e.target.value)} placeholder="01xxxxxxxxx" className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-white outline-none focus:border-burgundy-primary" /></div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Brand Name (English)</label>
                <input
                  type="text"
                  value={draft.siteInfo.brandName || ''}
                  onChange={(e) => setSiteInfoField('brandName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">اسم البراند بالعربي (هجيره)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={draft.siteInfo.brandNameAr || ''}
                  onChange={(e) => setSiteInfoField('brandNameAr', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Brand Sub-title (SCENTS)</label>
                <input
                  type="text"
                  value={draft.siteInfo.brandSub || ''}
                  onChange={(e) => setSiteInfoField('brandSub', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">الوصف الفرعي بالعربي (سنتس)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={draft.siteInfo.brandSubAr || ''}
                  onChange={(e) => setSiteInfoField('brandSubAr', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Admin Sidebar Label</label>
                <input
                  type="text"
                  value={draft.siteInfo.brandAdminSub || ''}
                  onChange={(e) => setSiteInfoField('brandAdminSub', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">WhatsApp Display Number</label>
                <input
                  type="text"
                  value={draft.siteInfo.whatsappNumber || ''}
                  onChange={(e) => setSiteInfoField('whatsappNumber', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">WhatsApp URL (https://wa.me/...)</label>
                <input
                  type="text"
                  value={draft.siteInfo.whatsappUrl || ''}
                  onChange={(e) => setSiteInfoField('whatsappUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Secondary Phone</label>
                <input
                  type="text"
                  value={draft.siteInfo.secondaryPhone || ''}
                  onChange={(e) => setSiteInfoField('secondaryPhone', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Contact Email</label>
                <input
                  type="email"
                  value={draft.siteInfo.contactEmail || ''}
                  onChange={(e) => setSiteInfoField('contactEmail', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Instagram URL</label>
                <input
                  type="text"
                  value={draft.siteInfo.instagramUrl || ''}
                  onChange={(e) => setSiteInfoField('instagramUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Facebook URL</label>
                <input
                  type="text"
                  value={draft.siteInfo.facebookUrl || ''}
                  onChange={(e) => setSiteInfoField('facebookUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Free Shipping Over (EGP)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.siteInfo.freeShippingThreshold ?? 2000}
                  onChange={(e) => setSiteInfoField('freeShippingThreshold', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Standard Shipping Fee (EGP)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.siteInfo.shippingFee ?? 90}
                  onChange={(e) => setSiteInfoField('shippingFee', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Footer Payment Badges (comma separated)</label>
                <input
                  type="text"
                  value={(draft.siteInfo.paymentBadges || []).join(', ')}
                  onChange={(e) =>
                    setSiteInfoField(
                      'paymentBadges',
                      e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/40 outline-none focus:border-burgundy-primary"
                />
              </div>
            </div>

            <div className="pt-2">
              <TextPair
                label="Boutique Location / Address (عنوان البوتيك واللوكيشن)"
                k="boutiqueAddress"
                draft={draft}
                onChangeText={setTranslation}
              />
            </div>
          </div>

          {/* Navbar Texts */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              Navbar Labels (شريط التنقل العلوي)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Home Link" k="home" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Collections Link" k="collections" draft={draft} onChangeText={setTranslation} />
              <TextPair label="About Link" k="about" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Contact Link" k="contact" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Shop Link" k="shop" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Cart Label" k="yourCart" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>

          {/* Footer Texts */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              Footer Texts (نصوص الفوتر)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Footer Tagline" k="footerTagline" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Rights Reserved Copyright" k="rightsReserved" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Explore Column Title" k="explore" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Customer Care Column Title" k="customerCare" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Shipping Policy Link" k="shippingPolicy" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Return & Refund Link" k="returnRefund" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Track Order Link" k="trackOrder" draft={draft} onChangeText={setTranslation} />
              <TextPair label="FAQ & Support Link" k="faqSupport" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: HOME PAGE SECTIONS, IMAGES & COLLECTIONS */}
      {subTab === 'home' && (
        <div className="space-y-6">
          {/* Hero */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              1. Hero Section (القسم الرئيسي)
            </h3>
            <ImageField
              label="Hero Perfume Bottle Image"
              value={draft.homeMedia.heroImage}
              onChange={(v) => setHomeMediaField('heroImage', v)}
              uploading={uploadingKey === 'heroImage'}
              onUpload={(e) => uploadImage(e.target.files?.[0], 'heroImage', (url) => setHomeMediaField('heroImage', url))}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Hero Tagline Line 1" k="heroTagline1" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Hero Tagline Line 2" k="heroTagline2" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Primary Button" k="shopCollection" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Secondary Button" k="exploreCollections" draft={draft} onChangeText={setTranslation} />
            </div>
            <TextPair label="Hero Description" k="heroDesc" draft={draft} onChangeText={setTranslation} multiline />
          </div>

          {/* Trust Bar */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              2. Trust Strip Badges (شريط المزايا)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Badge 1 Title" k="freeShipping" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 1 Subtitle" k="freeShippingSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 2 Title" k="premiumQuality" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 2 Subtitle" k="premiumQualitySub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 3 Title" k="securePayment" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 3 Subtitle" k="securePaymentSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 4 Title" k="support247" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Badge 4 Subtitle" k="support247Sub" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>

          {/* Collections Section + Cards */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-border pb-2">
              <h3 className="font-serif text-lg font-bold text-burgundy-dark">
                3. Collections Section & Cards (قسم المجموعات والكروت)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    homeCollections: [
                      ...prev.homeCollections,
                      {
                        id: `col-${Date.now()}`,
                        titleEn: 'New Collection',
                        titleAr: 'مجموعة جديدة',
                        subtitleEn: 'Signature Reserve',
                        subtitleAr: 'إصدار مميز',
                        image: '/images/hero_perfume_burgundy.jpg',
                        link: '/products',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-card border border-rose-border text-xs font-bold text-burgundy-primary hover:bg-burgundy-primary hover:text-white transition"
              >
                <Plus size={14} /> Add Collection Card
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Section Kicker" k="signatureCategories" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Section Title" k="ourCollections" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Section Subtitle" k="ourCollectionsSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="View All Button" k="viewAll" draft={draft} onChangeText={setTranslation} />
            </div>

            <div className="space-y-3 pt-2">
              {draft.homeCollections.map((col, idx) => (
                <div
                  key={col.id || idx}
                  className="border border-rose-border rounded-2xl p-4 bg-rose-bg/30 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-burgundy-dark">Collection Card #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                    <input
                      type="text"
                      value={col.titleEn || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.map((c, i) =>
                            i === idx ? { ...c, titleEn: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Title (EN)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={col.titleAr || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.map((c, i) =>
                            i === idx ? { ...c, titleAr: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="العنوان (عربي)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <input
                      type="text"
                      value={col.subtitleEn || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.map((c, i) =>
                            i === idx ? { ...c, subtitleEn: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="Subtitle (EN)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={col.subtitleAr || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.map((c, i) =>
                            i === idx ? { ...c, subtitleAr: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="الوصف المختصر (عربي)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <input
                      type="text"
                      value={col.link || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.map((c, i) =>
                            i === idx ? { ...c, link: e.target.value } : c
                          ),
                        }))
                      }
                      placeholder="/products?category=womens"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none font-mono"
                    />
                  </div>
                  <ImageField
                    label={`Card #${idx + 1} Image`}
                    value={col.image}
                    onChange={(v) =>
                      setDraft((prev) => ({
                        ...prev,
                        homeCollections: prev.homeCollections.map((c, i) => (i === idx ? { ...c, image: v } : c)),
                      }))
                    }
                    uploading={uploadingKey === `col-${idx}`}
                    onUpload={(e) =>
                      uploadImage(e.target.files?.[0], `col-${idx}`, (url) =>
                        setDraft((prev) => ({
                          ...prev,
                          homeCollections: prev.homeCollections.map((c, i) => (i === idx ? { ...c, image: url } : c)),
                        }))
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Featured Fragrances on Home */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              3.5 Featured Fragrances Section on Home (العطور المميزة في الصفحة الرئيسية)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <TextPair label="Section Kicker" k="featuredTag" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Section Heading" k="featuredTitle" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Section Subtitle" k="featuredSub" draft={draft} onChangeText={setTranslation} />
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-burgundy-dark mb-2">
                Select & Edit Featured Products shown on Home (اختر أو عدّل المنتجات الظاهرة في قسم المميزة بالهوم):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {products.map((prod) => (
                  <div
                    key={prod._id}
                    className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border transition ${
                      prod.isFeatured
                        ? 'bg-amber-50/70 border-amber-300'
                        : 'bg-rose-bg/30 border-rose-border'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={resolveImageUrl(prod.image)}
                        alt={prod.name}
                        className="w-10 h-10 rounded-lg object-cover bg-rose-card flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink-dark truncate">{prod.name}</p>
                        <p className="text-[11px] text-burgundy-primary font-semibold">{prod.price} EGP</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {onToggleFeatured && (
                        <button
                          type="button"
                          onClick={() => onToggleFeatured(prod)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition inline-flex items-center gap-1 ${
                            prod.isFeatured
                              ? 'bg-burgundy-primary text-gold-accent border-burgundy-primary'
                              : 'bg-white text-ink-muted border-rose-border hover:border-burgundy-primary'
                          }`}
                          title="Toggle Featured on Home"
                        >
                          <Star size={11} fill={prod.isFeatured ? 'currentColor' : 'none'} />
                          {prod.isFeatured ? 'Featured' : 'Feature'}
                        </button>
                      )}
                      {onOpenEditProduct && (
                        <button
                          type="button"
                          onClick={() => onOpenEditProduct(prod)}
                          className="p-1.5 rounded-lg bg-white border border-rose-border text-ink-dark hover:text-burgundy-primary"
                          title="Edit Product Details"
                        >
                          <Pencil size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Banner + Why Choose + About + Contact/Newsletter */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              4. Mid-Page Cinematic Banner (البانر الأوسط)
            </h3>
            <ImageField
              label="Banner Image"
              value={draft.homeMedia.bannerImage}
              onChange={(v) => setHomeMediaField('bannerImage', v)}
              uploading={uploadingKey === 'bannerImage'}
              onUpload={(e) =>
                uploadImage(e.target.files?.[0], 'bannerImage', (url) => setHomeMediaField('bannerImage', url))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Top Kicker" k="limitedReserves" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Title Line 1" k="timelessTitle1" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Title Line 2" k="timelessTitle2" draft={draft} onChangeText={setTranslation} />
              <TextPair label="CTA Button" k="shopNow" draft={draft} onChangeText={setTranslation} />
            </div>
            <TextPair label="Banner Description" k="timelessDesc" draft={draft} onChangeText={setTranslation} multiline />
          </div>

          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              5. Why Choose Hojayira (لماذا تختار هجيره)
            </h3>
            <TextPair label="Section Heading" k="whyChoose" draft={draft} onChangeText={setTranslation} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Card 1 Title" k="why1Title" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 1 Desc" k="why1Desc" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 2 Title" k="why2Title" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 2 Desc" k="why2Desc" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 3 Title" k="why3Title" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 3 Desc" k="why3Desc" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 4 Title" k="why4Title" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Card 4 Desc" k="why4Desc" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              6. About Us Section (قسم من نحن)
            </h3>
            <ImageField
              label="About Section Image"
              value={draft.homeMedia.aboutImage}
              onChange={(v) => setHomeMediaField('aboutImage', v)}
              uploading={uploadingKey === 'aboutImage'}
              onUpload={(e) =>
                uploadImage(e.target.files?.[0], 'aboutImage', (url) => setHomeMediaField('aboutImage', url))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Heritage Tag" k="heritageTag" draft={draft} onChangeText={setTranslation} />
              <TextPair label="About Heading" k="aboutTitle" draft={draft} onChangeText={setTranslation} />
            </div>
            <TextPair label="Paragraph 1" k="aboutP1" draft={draft} onChangeText={setTranslation} multiline />
            <TextPair label="Paragraph 2" k="aboutP2" draft={draft} onChangeText={setTranslation} multiline />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Feature 1 Title" k="pureIngredients" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Feature 1 Desc" k="pureIngredientsDesc" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Feature 2 Title" k="bespokeGifting" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Feature 2 Desc" k="bespokeGiftingDesc" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              7. Contact Concierge & Newsletter (تواصل معنا والنشرة البريدية)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Contact Tag" k="getInTouch" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Contact Heading" k="contactTitle" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Contact Subtitle" k="contactSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Boutique Card Title" k="boutiqueTitle" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Boutique Card Subtitle" k="boutiqueSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Boutique Address" k="boutiqueAddress" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Newsletter Heading" k="stayUpdated" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Newsletter Subtitle" k="stayUpdatedSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Subscribe Button" k="subscribe" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Email Input Placeholder" k="emailPlaceholder" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PRODUCTS PAGE, FILTERS & PRODUCT DETAILS */}
      {subTab === 'shop' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              Shop Banner & General Filter Labels (بنر صفحة المنتجات والفلاتر)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Shop Page Title" k="shopBannerTitle" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Shop Page Subtitle" k="shopBannerSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Filters Heading" k="filters" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Reset Filters Label" k="resetAll" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Categories Heading" k="categories" draft={draft} onChangeText={setTranslation} />
              <TextPair label="All Categories Label" k="allFragrances" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Price Range Heading" k="priceRangeEGP" draft={draft} onChangeText={setTranslation} />
              <TextPair label="All Prices Label" k="allPrices" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Family Heading" k="fragranceFamily" draft={draft} onChangeText={setTranslation} />
              <TextPair label="All Families Label" k="allFamilies" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Search Input Placeholder" k="searchPlaceholder" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Empty Filter Message Title" k="noMatchTitle" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>

          {/* Dynamic Categories */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-rose-border pb-2">
              <h3 className="font-serif text-lg font-bold text-burgundy-dark">
                Shop Categories Filter Options (أقسام التصفية — متزامنة مع إضافة وتعديل المنتجات)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    shopFilters: {
                      ...prev.shopFilters,
                      categories: [
                        ...prev.shopFilters.categories,
                        { val: `cat_${Date.now().toString().slice(-4)}`, labelEn: 'New Category', labelAr: 'قسم جديد' },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-rose-card border border-rose-border text-xs font-bold text-burgundy-primary"
              >
                <Plus size={14} /> Add Category
              </button>
            </div>
            {draft.shopFilters.categories.map((cat, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-[160px_1fr_1fr_auto] gap-2.5 items-center text-xs">
                <input
                  type="text"
                  value={cat.val || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        categories: prev.shopFilters.categories.map((c, i) =>
                          i === idx ? { ...c, val: e.target.value } : c
                        ),
                      },
                    }))
                  }
                  placeholder="slug (e.g. womens)"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-rose-bg/40 font-mono outline-none"
                />
                <input
                  type="text"
                  value={cat.labelEn || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        categories: prev.shopFilters.categories.map((c, i) =>
                          i === idx ? { ...c, labelEn: e.target.value } : c
                        ),
                      },
                    }))
                  }
                  placeholder="English Label"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={cat.labelAr || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        categories: prev.shopFilters.categories.map((c, i) =>
                          i === idx ? { ...c, labelAr: e.target.value } : c
                        ),
                      },
                    }))
                  }
                  placeholder="الاسم بالعربي"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        categories: prev.shopFilters.categories.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* Dynamic Families */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-rose-border pb-2">
              <h3 className="font-serif text-lg font-bold text-burgundy-dark">
                Fragrance Families Options (العائلات العطرية)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    shopFilters: {
                      ...prev.shopFilters,
                      families: [
                        ...prev.shopFilters.families,
                        { val: `fam_${Date.now().toString().slice(-4)}`, labelEn: 'Woody & Musk', labelAr: 'أخشاب ومسك' },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-rose-card border border-rose-border text-xs font-bold text-burgundy-primary"
              >
                <Plus size={14} /> Add Family
              </button>
            </div>
            {draft.shopFilters.families.map((fam, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-[160px_1fr_1fr_auto] gap-2.5 items-center text-xs">
                <input
                  type="text"
                  value={fam.val || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        families: prev.shopFilters.families.map((f, i) =>
                          i === idx ? { ...f, val: e.target.value } : f
                        ),
                      },
                    }))
                  }
                  placeholder="slug (e.g. floral)"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-rose-bg/40 font-mono outline-none"
                />
                <input
                  type="text"
                  value={fam.labelEn || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        families: prev.shopFilters.families.map((f, i) =>
                          i === idx ? { ...f, labelEn: e.target.value } : f
                        ),
                      },
                    }))
                  }
                  placeholder="English Label"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={fam.labelAr || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        families: prev.shopFilters.families.map((f, i) =>
                          i === idx ? { ...f, labelAr: e.target.value } : f
                        ),
                      },
                    }))
                  }
                  placeholder="الاسم بالعربي"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        families: prev.shopFilters.families.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* Dynamic Price Ranges */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-rose-border pb-2">
              <h3 className="font-serif text-lg font-bold text-burgundy-dark">
                Price Filter Ranges (نطاقات الأسعار)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    shopFilters: {
                      ...prev.shopFilters,
                      priceRanges: [
                        ...prev.shopFilters.priceRanges,
                        { val: `price_${Date.now().toString().slice(-4)}`, labelEn: '1,000 — 2,000 EGP', labelAr: '1,000 — 2,000 ج.م', min: 1000, max: 2000 },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-rose-card border border-rose-border text-xs font-bold text-burgundy-primary"
              >
                <Plus size={14} /> Add Price Range
              </button>
            </div>
            {draft.shopFilters.priceRanges.map((pr, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-[120px_1fr_1fr_95px_95px_auto] gap-2.5 items-center text-xs"
              >
                <input
                  type="text"
                  value={pr.val || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        priceRanges: prev.shopFilters.priceRanges.map((p, i) =>
                          i === idx ? { ...p, val: e.target.value } : p
                        ),
                      },
                    }))
                  }
                  placeholder="key"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-rose-bg/40 font-mono outline-none"
                />
                <input
                  type="text"
                  value={pr.labelEn || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        priceRanges: prev.shopFilters.priceRanges.map((p, i) =>
                          i === idx ? { ...p, labelEn: e.target.value } : p
                        ),
                      },
                    }))
                  }
                  placeholder="English Label"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={pr.labelAr || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        priceRanges: prev.shopFilters.priceRanges.map((p, i) =>
                          i === idx ? { ...p, labelAr: e.target.value } : p
                        ),
                      },
                    }))
                  }
                  placeholder="الاسم بالعربي"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <input
                  type="number"
                  value={pr.min ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        priceRanges: prev.shopFilters.priceRanges.map((p, i) =>
                          i === idx ? { ...p, min: e.target.value } : p
                        ),
                      },
                    }))
                  }
                  placeholder="Min EGP"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <input
                  type="number"
                  value={pr.max ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        priceRanges: prev.shopFilters.priceRanges.map((p, i) =>
                          i === idx ? { ...p, max: e.target.value } : p
                        ),
                      },
                    }))
                  }
                  placeholder="Max EGP"
                  className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      shopFilters: {
                        ...prev.shopFilters,
                        priceRanges: prev.shopFilters.priceRanges.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* Custom Dynamic Filter Groups */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-border pb-2">
              <div>
                <h3 className="font-serif text-lg font-bold text-burgundy-dark">
                  Custom Filter Groups & Options (إضافة عناصر ومجموعات فلترة مخصصة)
                </h3>
                <p className="text-[11px] text-ink-muted">
                  أي مجموعة أو خيار تضيفه هنا يظهر فوراً في صفحة المتجر للفلترة، وكذلك داخل شاشة إضافة وتعديل المنتجات لربط المنتج بها.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    shopFilters: {
                      ...prev.shopFilters,
                      customGroups: [
                        ...(prev.shopFilters.customGroups || []),
                        {
                          key: `filter_${Date.now().toString().slice(-4)}`,
                          labelEn: 'Bottle Size',
                          labelAr: 'حجم العبوة',
                          options: [
                            { val: '50ml', labelEn: '50 ml', labelAr: '50 مل' },
                            { val: '100ml', labelEn: '100 ml', labelAr: '100 مل' },
                          ],
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-burgundy-primary text-white text-xs font-bold hover:bg-burgundy-dark transition"
              >
                <Plus size={14} /> Add Custom Filter Group
              </button>
            </div>

            {(draft.shopFilters.customGroups || []).length === 0 ? (
              <p className="text-xs text-ink-muted py-3 text-center bg-rose-bg/30 rounded-xl border border-dashed border-rose-border">
                لا توجد مجموعات فلترة إضافية بعد. اضغط &quot;Add Custom Filter Group&quot; لإضافة فلاتر جديدة (مثل الحجم، التركيز، المناسبة).
              </p>
            ) : (
              <div className="space-y-4">
                {(draft.shopFilters.customGroups || []).map((grp, gIdx) => (
                  <div key={gIdx} className="border border-rose-border rounded-2xl p-4 bg-rose-bg/30 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr_1fr_auto] gap-2.5 items-center text-xs">
                      <input
                        type="text"
                        value={grp.key || ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            shopFilters: {
                              ...prev.shopFilters,
                              customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                i === gIdx ? { ...g, key: e.target.value } : g
                              ),
                            },
                          }))
                        }
                        placeholder="group key (e.g. size)"
                        className="px-3 py-2 rounded-lg border border-rose-border bg-white font-mono outline-none"
                      />
                      <input
                        type="text"
                        value={grp.labelEn || ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            shopFilters: {
                              ...prev.shopFilters,
                              customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                i === gIdx ? { ...g, labelEn: e.target.value } : g
                              ),
                            },
                          }))
                        }
                        placeholder="Group Name (EN)"
                        className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none font-semibold"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={grp.labelAr || ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            shopFilters: {
                              ...prev.shopFilters,
                              customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                i === gIdx ? { ...g, labelAr: e.target.value } : g
                              ),
                            },
                          }))
                        }
                        placeholder="اسم الفلتر (عربي)"
                        className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            shopFilters: {
                              ...prev.shopFilters,
                              customGroups: prev.shopFilters.customGroups.filter((_, i) => i !== gIdx),
                            },
                          }))
                        }
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete Group"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Options inside group */}
                    <div className="pl-3 border-l-2 border-gold-accent/40 space-y-2">
                      {(grp.options || []).map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className="grid grid-cols-1 sm:grid-cols-[140px_1fr_1fr_auto] gap-2 items-center text-xs"
                        >
                          <input
                            type="text"
                            value={opt.val || ''}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                shopFilters: {
                                  ...prev.shopFilters,
                                  customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                    i === gIdx
                                      ? {
                                          ...g,
                                          options: g.options.map((o, j) =>
                                            j === oIdx ? { ...o, val: e.target.value } : o
                                          ),
                                        }
                                      : g
                                  ),
                                },
                              }))
                            }
                            placeholder="value slug"
                            className="px-2.5 py-1.5 rounded-lg border border-rose-border bg-white font-mono outline-none"
                          />
                          <input
                            type="text"
                            value={opt.labelEn || ''}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                shopFilters: {
                                  ...prev.shopFilters,
                                  customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                    i === gIdx
                                      ? {
                                          ...g,
                                          options: g.options.map((o, j) =>
                                            j === oIdx ? { ...o, labelEn: e.target.value } : o
                                          ),
                                        }
                                      : g
                                  ),
                                },
                              }))
                            }
                            placeholder="Option (EN)"
                            className="px-2.5 py-1.5 rounded-lg border border-rose-border bg-white outline-none"
                          />
                          <input
                            type="text"
                            dir="rtl"
                            value={opt.labelAr || ''}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                shopFilters: {
                                  ...prev.shopFilters,
                                  customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                    i === gIdx
                                      ? {
                                          ...g,
                                          options: g.options.map((o, j) =>
                                            j === oIdx ? { ...o, labelAr: e.target.value } : o
                                          ),
                                        }
                                      : g
                                  ),
                                },
                              }))
                            }
                            placeholder="الخيار (عربي)"
                            className="px-2.5 py-1.5 rounded-lg border border-rose-border bg-white outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                shopFilters: {
                                  ...prev.shopFilters,
                                  customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                    i === gIdx ? { ...g, options: g.options.filter((_, j) => j !== oIdx) } : g
                                  ),
                                },
                              }))
                            }
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            shopFilters: {
                              ...prev.shopFilters,
                              customGroups: prev.shopFilters.customGroups.map((g, i) =>
                                i === gIdx
                                  ? {
                                      ...g,
                                      options: [
                                        ...(g.options || []),
                                        {
                                          val: `opt_${Date.now().toString().slice(-4)}`,
                                          labelEn: 'New Option',
                                          labelAr: 'خيار جديد',
                                        },
                                      ],
                                    }
                                  : g
                              ),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-burgundy-primary hover:underline pt-1"
                      >
                        <Plus size={13} /> Add Option to {grp.labelEn || 'Group'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Details Texts */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              Product Card & Details Page Copy (نصوص كروت وصفحة المنتج)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TextPair label="Add to Bag Button" k="addToBag" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Buy Now Button" k="buyNow" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Out of Stock Label" k="outOfStock" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Artisanal Edition Kicker" k="artisanalEdition" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Olfactory Architecture Heading" k="olfactoryArch" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Easy Returns Label" k="easyReturns" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Easy Returns Subtitle" k="easyReturnsSub" draft={draft} onChangeText={setTranslation} />
              <TextPair label="Authentic Badge Subtitle" k="secureSub" draft={draft} onChangeText={setTranslation} />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: POLICIES & ALL TRANSLATION KEYS */}
      {subTab === 'pages' && (
        <div className="space-y-6">
          {/* Customer Care Modal Policies */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-burgundy-dark border-b border-rose-border pb-2">
              Customer Care Policies (سياسات الشحن والاسترجاع والخصوصية والأسئلة الشائعة)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Shipping Title (EN)</label>
                <input
                  type="text"
                  value={draft.careContent.shippingTitleEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, shippingTitleEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">عنوان سياسة الشحن (عربي)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={draft.careContent.shippingTitleAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, shippingTitleAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Shipping Intro (EN)</label>
                <textarea
                  rows={2}
                  value={draft.careContent.shippingIntroEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, shippingIntroEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">مقدمة الشحن (عربي)</label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={draft.careContent.shippingIntroAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, shippingIntroAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Shipping Timelines (one per line, EN)</label>
                <textarea
                  rows={3}
                  value={draft.careContent.shippingLinesEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, shippingLinesEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">مواعيد الشحن (سطر لكل بند - عربي)</label>
                <textarea
                  rows={3}
                  dir="rtl"
                  value={draft.careContent.shippingLinesAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, shippingLinesAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Returns Title (EN)</label>
                <input
                  type="text"
                  value={draft.careContent.returnsTitleEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, returnsTitleEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">عنوان الاسترجاع (عربي)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={draft.careContent.returnsTitleAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, returnsTitleAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Returns Intro (EN)</label>
                <textarea
                  rows={2}
                  value={draft.careContent.returnsIntroEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, returnsIntroEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">مقدمة الاسترجاع (عربي)</label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={draft.careContent.returnsIntroAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, returnsIntroAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Returns Conditions (one per line, EN)</label>
                <textarea
                  rows={3}
                  value={draft.careContent.returnsLinesEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, returnsLinesEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">شروط الاسترجاع (سطر لكل بند - عربي)</label>
                <textarea
                  rows={3}
                  dir="rtl"
                  value={draft.careContent.returnsLinesAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, returnsLinesAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Privacy Policy (EN)</label>
                <textarea
                  rows={2}
                  value={draft.careContent.privacyBodyEn || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, privacyBodyEn: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">سياسة الخصوصية (عربي)</label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={draft.careContent.privacyBodyAr || ''}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, careContent: { ...p.careContent, privacyBodyAr: e.target.value } }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                />
              </div>
            </div>

            {/* FAQ Editor */}
            <div className="pt-3 border-t border-rose-border space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-base font-bold text-burgundy-dark">FAQ Items (الأسئلة الشائعة)</h4>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      careContent: {
                        ...p.careContent,
                        faqItems: [
                          ...(p.careContent.faqItems || []),
                          { qEn: 'New Question?', qAr: 'سؤال جديد؟', aEn: 'Answer here.', aAr: 'الإجابة هنا.' },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-card border border-rose-border text-xs font-bold text-burgundy-primary"
                >
                  <Plus size={14} /> Add FAQ
                </button>
              </div>
              {(draft.careContent.faqItems || []).map((faq, idx) => (
                <div key={idx} className="bg-rose-bg/40 border border-rose-border rounded-xl p-3 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-burgundy-dark">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          careContent: {
                            ...p.careContent,
                            faqItems: p.careContent.faqItems.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="text-red-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={faq.qEn || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          careContent: {
                            ...p.careContent,
                            faqItems: p.careContent.faqItems.map((q, i) =>
                              i === idx ? { ...q, qEn: e.target.value } : q
                            ),
                          },
                        }))
                      }
                      placeholder="Question (EN)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={faq.qAr || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          careContent: {
                            ...p.careContent,
                            faqItems: p.careContent.faqItems.map((q, i) =>
                              i === idx ? { ...q, qAr: e.target.value } : q
                            ),
                          },
                        }))
                      }
                      placeholder="السؤال (عربي)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <textarea
                      rows={2}
                      value={faq.aEn || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          careContent: {
                            ...p.careContent,
                            faqItems: p.careContent.faqItems.map((q, i) =>
                              i === idx ? { ...q, aEn: e.target.value } : q
                            ),
                          },
                        }))
                      }
                      placeholder="Answer (EN)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                    <textarea
                      rows={2}
                      dir="rtl"
                      value={faq.aAr || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          careContent: {
                            ...p.careContent,
                            faqItems: p.careContent.faqItems.map((q, i) =>
                              i === idx ? { ...q, aAr: e.target.value } : q
                            ),
                          },
                        }))
                      }
                      placeholder="الإجابة (عربي)"
                      className="px-3 py-2 rounded-lg border border-rose-border bg-white outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Complete Searchable Dictionary of ALL Website Texts */}
          <div className="bg-white rounded-2xl border border-rose-border p-6 luxury-shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-border pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-burgundy-dark">
                  All Page Texts Dictionary ({filteredKeys.length} keys)
                </h3>
                <p className="text-xs text-ink-muted">
                  ابحث عن أي كلمة أو جملة موجودة في أي صفحة (السلة، الدفع، العناوين، الأزرار) وعدّلها بالإنجليزية والعربية.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={rawSearch}
                  onChange={(e) => setRawSearch(e.target.value)}
                  placeholder="Search any text or key..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-full border border-rose-border bg-rose-bg/50 text-xs outline-none focus:bg-white focus:border-burgundy-primary"
                />
              </div>
            </div>

            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {filteredKeys.map((k) => (
                <TextPair key={k} label={k} k={k} draft={draft} onChangeText={setTranslation} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSiteEditor;
