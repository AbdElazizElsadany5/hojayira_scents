import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  ShoppingCart,
  Truck,
  CreditCard,
  Banknote,
  Smartphone,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import api, { formatEGP, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const normalizePhoneInput = (value) =>
  value.replace(/[٠-٩۰-۹]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660);
  });

const CheckoutPage = () => {
  const { items, subtotal, shippingCost, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { t, isAr, siteConfig } = useLanguage();
  const navigate = useNavigate();

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address || '',
    city: user?.city || 'Cairo',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [paymentSenderPhone, setPaymentSenderPhone] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError('');

    try {
      let uploadedReceiptUrl = receiptUrl;
      if (paymentMethod !== 'Cash on Delivery' && receiptFile && !uploadedReceiptUrl) {
        setUploadingReceipt(true);
        const formData = new FormData();
        formData.append('receipt', receiptFile);
        const upload = await api.post('/orders/receipt-upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        uploadedReceiptUrl = upload.data.receiptUrl;
        setReceiptUrl(uploadedReceiptUrl);
        setUploadingReceipt(false);
      }
      const payload = {
        items: items.map((i) => ({
          product: i._id,
          name: i.name,
          image: i.image,
          price: i.price,
          qty: i.qty,
        })),
        shippingAddress: shipping,
        paymentMethod,
        paymentSenderPhone,
        receiptUrl: uploadedReceiptUrl,
      };
      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data);
      clearCart();
    } catch (err) {
      setUploadingReceipt(false);
      setError(err.response?.data?.message || 'Unable to place order. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="bg-white rounded-3xl border border-rose-border p-8 sm:p-12 text-center luxury-shadow-lg space-y-6">
          <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={42} />
          </div>
          <div>
            <span className="text-xs font-bold tracking-[3px] uppercase text-burgundy-light">
              {t('orderConfirmed')}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy-dark mt-2">
              {t('thankYou')} {placedOrder.shippingAddress.fullName}
            </h1>
            {placedOrder.paymentStatus === 'Submitted' && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{isAr ? 'وصل إيصال التحويل. طلبك بانتظار مراجعة الدفع من الإدارة.' : 'Your receipt was sent. The order is waiting for the admin to review payment.'}</p>}
          </div>

          <div className="bg-rose-bg border border-rose-border rounded-2xl p-5 text-sm space-y-3">
            <div className="flex justify-between">
              <span className="text-ink-muted">{t('orderNumber')}</span>
              <strong className="text-burgundy-dark font-mono text-base">{placedOrder.orderNumber}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">{t('paymentMethod')}</span>
              <strong className="text-ink-dark">{placedOrder.paymentMethod}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">{t('deliveryAddress')}</span>
              <strong className="text-ink-dark">
                {placedOrder.shippingAddress.street}, {placedOrder.shippingAddress.city}
              </strong>
            </div>
            <div className="flex justify-between pt-2 border-t border-rose-border">
              <span className="font-bold text-burgundy-dark">{t('totalPayable')}</span>
              <strong className="text-lg text-burgundy-primary">{formatEGP(placedOrder.totalAmount, isAr)}</strong>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {user && (
              <Link
                to="/profile"
                className="px-7 py-3 rounded-full bg-burgundy-primary text-white font-semibold text-sm hover:bg-burgundy-dark transition"
              >
                {t('viewInProfile')}
              </Link>
            )}
            <Link
              to="/products"
              className="px-7 py-3 rounded-full border border-burgundy-primary text-burgundy-primary font-semibold text-sm hover:bg-burgundy-primary hover:text-white transition"
            >
              {t('continueShopping')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-card border border-rose-border flex items-center justify-center text-burgundy-primary mx-auto mb-5">
          <ShoppingCart size={28} />
        </div>
        <h2 className="font-serif text-3xl font-bold text-burgundy-dark mb-2">{t('bagEmpty')}</h2>
        <p className="text-sm text-ink-muted mb-7">{t('bagEmptySub')}</p>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="px-8 py-3 rounded-full bg-burgundy-primary text-white font-semibold text-sm hover:bg-burgundy-dark transition"
        >
          {t('exploreCollection')}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-6 py-12 lg:py-16">
      <div className="mb-10">
        <span className="text-xs font-bold tracking-[3px] uppercase text-burgundy-light">{t('boutiqueCheckout')}</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy-dark mt-1">{t('completeOrder')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 items-start">
        <div className="space-y-7">
          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-rose-border luxury-shadow-sm space-y-5">
            <h3 className="font-serif text-xl font-bold text-burgundy-dark flex items-center gap-2 pb-3 border-b border-rose-border">
              <Truck size={20} className="text-burgundy-primary" />
              {t('deliveryDetails')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('fullName')} *</label>
                <input
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('phoneNum')} *</label>
                <input
                  type="tel"
                  required
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  placeholder="01012345678"
                  className="w-full px-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('emailAddress')}</label>
                <input
                  type="email"
                  value={shipping.email}
                  onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('cityLabel')} *</label>
                <select
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                >
                  <option value="Cairo">{isAr ? 'القاهرة (توصيل في اليوم التالي)' : 'Cairo (Next-Day Express)'}</option>
                  <option value="Giza">{isAr ? 'الجيزة (توصيل في اليوم التالي)' : 'Giza (Next-Day Express)'}</option>
                  <option value="Alexandria">{isAr ? 'الإسكندرية (2-3 أيام)' : 'Alexandria (2-3 Days)'}</option>
                  <option value="Delta & Canal">{isAr ? 'الدلتا ومدن القناة' : 'Delta & Canal Cities'}</option>
                  <option value="Upper Egypt & Red Sea">{isAr ? 'الصعيد والبحر الأحمر' : 'Upper Egypt & Red Sea'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('streetAddress')} *</label>
              <input
                type="text"
                required
                value={shipping.street}
                onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('giftNotes')}</label>
              <textarea
                rows={2}
                value={shipping.notes}
                onChange={(e) => setShipping({ ...shipping, notes: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm resize-none"
              />
            </div>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-rose-border luxury-shadow-sm space-y-4">
            <h3 className="font-serif text-xl font-bold text-burgundy-dark flex items-center gap-2 pb-3 border-b border-rose-border">
              <Lock size={19} className="text-burgundy-primary" />
              {t('paymentMethod')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'Cash on Delivery', label: t('cod'), icon: Banknote, desc: t('codSub') },
                { id: 'Instapay', label: 'InstaPay', icon: Smartphone, desc: isAr ? 'تحويل إلى إنستا باي' : 'Transfer with InstaPay' },
                { id: 'Vodafone Cash', label: 'Vodafone Cash', icon: Smartphone, desc: isAr ? 'تحويل بمحفظة فودافون كاش' : 'Transfer with Vodafone Cash' },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-4 rounded-2xl border ${isAr ? 'text-right' : 'text-left'} transition ${
                      active
                        ? 'border-burgundy-primary bg-rose-card/70 ring-1 ring-burgundy-primary'
                        : 'border-rose-border bg-rose-bg/40 hover:border-burgundy-light'
                    }`}
                  >
                    <Icon size={20} className={active ? 'text-burgundy-primary' : 'text-ink-muted'} />
                    <div className="font-bold text-xs text-ink-dark mt-2">{m.label}</div>
                    <div className="text-[11px] text-ink-muted mt-0.5">{m.desc}</div>
                  </button>
                );
              })}
            </div>
            {paymentMethod !== 'Cash on Delivery' && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 space-y-4">
                <div>
                  <p className="text-sm font-bold text-burgundy-dark">{isAr ? 'حوّل المبلغ ثم ارفع صورة الإيصال' : 'Transfer the total and upload your receipt'}</p>
                  <p className="text-xs text-ink-muted mt-1">{isAr ? 'سيظل الطلب قيد مراجعة الدفع حتى يتأكد الأدمن من التحويل.' : 'Your order stays under payment review until an admin confirms the transfer.'}</p>
                </div>
                <div className="rounded-xl bg-white border border-amber-200 p-4">
                  <span className="block text-[11px] text-ink-muted mb-1">{paymentMethod === 'Instapay' ? 'InstaPay' : 'Vodafone Cash'}</span>
                  <strong dir="ltr" className="text-lg text-burgundy-dark select-all">{paymentMethod === 'Instapay' ? (siteConfig?.siteInfo?.instapayNumber || '') : (siteConfig?.siteInfo?.vodafoneCashNumber || '')}</strong>
                  {!(paymentMethod === 'Instapay' ? siteConfig?.siteInfo?.instapayNumber : siteConfig?.siteInfo?.vodafoneCashNumber) && <p className="text-xs text-red-700 mt-1">{isAr ? 'رقم التحويل غير متاح حالياً. يرجى التواصل مع المتجر.' : 'The store has not configured a transfer number yet. Please contact the store.'}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-dark mb-1.5">{isAr ? 'رقم الموبايل اللي حولت منه *' : 'Phone number you transferred from *'}</label>
                  <input type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required minLength={8} maxLength={20} value={paymentSenderPhone} onChange={(e) => setPaymentSenderPhone(normalizePhoneInput(e.target.value))} placeholder="01xxxxxxxxx" className="w-full px-4 py-3 rounded-xl border border-rose-border bg-white focus:border-burgundy-primary outline-none text-sm" />
                  <p className="text-[11px] text-ink-muted mt-1">{isAr ? 'اكتب رقم الحساب أو المحفظة التي أرسلت منها التحويل لمطابقة الإيصال.' : 'Enter the account or wallet phone number used to send the transfer so we can match your receipt.'}</p>
                </div>
                <label className="block text-xs font-bold text-ink-dark">{isAr ? 'صورة إيصال التحويل (JPG / PNG / WebP، حتى 4 ميجابايت)' : 'Transfer receipt (JPG / PNG / WebP, up to 4 MB)'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" required className="block w-full mt-2 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-burgundy-primary file:px-4 file:py-2 file:text-white" onChange={(e) => { setReceiptFile(e.target.files?.[0] || null); setReceiptUrl(''); }} />
                </label>
                {receiptFile && <p className="text-xs text-emerald-700">{isAr ? 'تم اختيار:' : 'Selected:'} {receiptFile.name}</p>}
              </div>
            )}
          </div>
        </div>

        <aside className="bg-white p-7 sm:p-8 rounded-2xl border border-rose-border luxury-shadow-md sticky top-28 space-y-5">
          <h3 className="font-serif text-xl font-bold text-burgundy-dark pb-3 border-b border-rose-border">
            {t('orderSummary')} ({items.length})
          </h3>

          <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-3">
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.name}
                  className="w-14 h-14 rounded-xl object-cover bg-rose-card flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-sm font-bold text-ink-dark truncate">{item.name}</p>
                  <p className="text-xs text-ink-muted">
                    {item.qty} × {formatEGP(item.price, isAr)}
                  </p>
                </div>
                <span className="text-sm font-bold text-burgundy-primary">
                  {formatEGP(item.price * item.qty, isAr)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-rose-border pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>{t('subtotal')}</span>
              <span className="font-semibold text-ink-dark">{formatEGP(subtotal, isAr)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>{t('expressDelivery')}</span>
              <span className="font-semibold text-emerald-700">
                {shippingCost === 0 ? t('freeLabel') : formatEGP(shippingCost, isAr)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-burgundy-dark pt-2 border-t border-rose-border">
              <span>{t('totalPayable')}</span>
              <span>{formatEGP(totalAmount, isAr)}</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploadingReceipt || (paymentMethod !== 'Cash on Delivery' && (!receiptFile || paymentSenderPhone.replace(/\D/g, '').length < 8 || !(paymentMethod === 'Instapay' ? siteConfig?.siteInfo?.instapayNumber : siteConfig?.siteInfo?.vodafoneCashNumber)))}
            className="w-full py-4 rounded-full bg-burgundy-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-burgundy-dark transition luxury-shadow-md disabled:opacity-60"
          >
            {uploadingReceipt ? (isAr ? 'جاري رفع الإيصال...' : 'Uploading receipt...') : submitting ? t('confirmingOrder') : t('placeOrder')} <ArrowIcon size={17} />
          </button>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;
