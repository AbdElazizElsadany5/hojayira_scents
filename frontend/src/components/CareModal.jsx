import { useState, useEffect } from 'react';
import { X, Shield, Truck, RotateCcw, Search, HelpCircle, Lock, CheckCircle2 } from 'lucide-react';
import api, { formatEGP } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const CareModal = ({ isOpen, initialTab = 'shipping', onClose }) => {
  const { t, isAr, siteConfig } = useLanguage();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [orderQuery, setOrderQuery] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  const info = siteConfig?.siteInfo || {};
  const care = siteConfig?.careContent || {};

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;
    setTrackingLoading(true);
    setTrackError('');
    setTrackedOrder(null);
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(orderQuery.trim())}`);
      setTrackedOrder(data);
    } catch (err) {
      setTrackError(
        err.response?.data?.message || (isAr ? 'الطلب غير موجود. جرب رقم الطلب مثل HOJ-8492.' : 'Order not found. Try HOJ-8492.')
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  const tabs = [
    { id: 'shipping', label: t('shippingPolicy'), icon: Truck },
    { id: 'returns', label: t('returnRefund'), icon: RotateCcw },
    { id: 'track', label: t('trackOrder'), icon: Search },
    { id: 'faq', label: t('faqSupport'), icon: HelpCircle },
    { id: 'privacy', label: isAr ? 'سياسة الخصوصية' : 'Privacy Policy', icon: Lock },
  ];

  const steps = ['Confirmed', 'Handcrafted', 'In Transit', 'Delivered'];
  const currentStepIdx = trackedOrder ? Math.max(0, steps.indexOf(trackedOrder.status)) : 0;

  const shippingLines = String(isAr ? care.shippingLinesAr || care.shippingLinesEn || '' : care.shippingLinesEn || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const returnsLines = String(isAr ? care.returnsLinesAr || care.returnsLinesEn || '' : care.returnsLinesEn || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const faqItems = Array.isArray(care.faqItems) ? care.faqItems : [];

  return (
    <div
      className="fixed inset-0 z-[110] bg-burgundy-dark/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl border border-rose-border shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-burgundy-primary text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield className="text-gold-accent" size={20} />
            <h3 className="font-serif text-lg font-bold">
              {isAr
                ? `${info.brandNameAr || 'هجيره'} خدمة العملاء`
                : `${info.brandName || 'Hojayira'} Client Concierge`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold-accent hover:text-burgundy-dark transition"
          >
            <X size={17} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto bg-rose-bg border-b border-rose-border px-4 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition ${
                  active
                    ? 'border-burgundy-primary text-burgundy-dark bg-white/60'
                    : 'border-transparent text-ink-muted hover:text-burgundy-primary'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto text-sm text-ink-dark space-y-4">
          {activeTab === 'shipping' && (
            <div className="space-y-3">
              <h4 className="font-serif text-lg font-bold text-burgundy-dark">
                {isAr ? care.shippingTitleAr || care.shippingTitleEn : care.shippingTitleEn}
              </h4>
              <p className="text-ink-muted leading-relaxed">
                {isAr ? care.shippingIntroAr || care.shippingIntroEn : care.shippingIntroEn}
              </p>
              {shippingLines.length > 0 && (
                <div className="bg-rose-bg border border-rose-border rounded-xl p-4 space-y-2">
                  <strong className="text-burgundy-dark block">
                    {isAr ? 'مواعيد التوصيل:' : 'Delivery Timelines:'}
                  </strong>
                  <ul className={`list-disc ${isAr ? 'pr-5' : 'pl-5'} space-y-1 text-ink-muted`}>
                    {shippingLines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p>
                <strong>{isAr ? 'التوصيل المجاني:' : 'Complimentary Delivery:'}</strong>{' '}
                {isAr
                  ? `الطلبات فوق ${formatEGP(info.freeShippingThreshold ?? 2000, true)} تحصل على شحن مجاني. تكلفة الشحن العادي ${formatEGP(info.shippingFee ?? 90, true)}.`
                  : `Orders exceeding ${formatEGP(info.freeShippingThreshold ?? 2000)} receive automatic free insured delivery. Standard shipping is ${formatEGP(info.shippingFee ?? 90)}.`}
              </p>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-3">
              <h4 className="font-serif text-lg font-bold text-burgundy-dark">
                {isAr ? care.returnsTitleAr || care.returnsTitleEn : care.returnsTitleEn}
              </h4>
              <p className="text-ink-muted leading-relaxed">
                {isAr ? care.returnsIntroAr || care.returnsIntroEn : care.returnsIntroEn}
              </p>
              {returnsLines.length > 0 && (
                <div className="bg-rose-bg border border-rose-border rounded-xl p-4 space-y-2">
                  <strong className="text-burgundy-dark block">
                    {isAr ? 'شروط الاسترجاع:' : 'Return Conditions:'}
                  </strong>
                  <ul className={`list-disc ${isAr ? 'pr-5' : 'pl-5'} space-y-1 text-ink-muted`}>
                    {returnsLines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'track' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-serif text-lg font-bold text-burgundy-dark">
                  {isAr ? 'تتبع حالة الطلب مباشرة' : 'Live Order Tracking'}
                </h4>
                <p className="text-ink-muted text-xs mt-1">
                  {isAr ? 'أدخل رقم الطلب (مثال: HOJ-8492) أو رقم الهاتف لمتابعة حالة الشحن.' : 'Enter your Order ID (e.g. HOJ-8492) or phone number to check live fulfillment status.'}
                </p>
              </div>
              <form onSubmit={handleTrack} className="flex gap-2">
                <input
                  type="text"
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder={isAr ? 'رقم الطلب أو الهاتف' : 'Enter Order ID (e.g. HOJ-8492) or phone'}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="px-5 py-2.5 rounded-xl bg-burgundy-primary text-white font-semibold hover:bg-burgundy-dark transition disabled:opacity-60"
                >
                  {trackingLoading ? (isAr ? 'جاري البحث...' : 'Checking...') : isAr ? 'تتبع' : 'Track'}
                </button>
              </form>

              {trackError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {trackError}
                </div>
              )}

              {trackedOrder && (
                <div className="bg-rose-bg border border-rose-border rounded-2xl p-4 space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-2 border-b border-rose-border pb-3">
                    <div>
                      <span className="text-xs text-ink-muted">{t('orderNumber')}</span>
                      <p className="font-bold text-burgundy-dark">{trackedOrder.orderNumber}</p>
                    </div>
                    <div className={isAr ? 'text-left' : 'text-right'}>
                      <span className="text-xs text-ink-muted">{t('total')}</span>
                      <p className="font-bold text-burgundy-primary">{formatEGP(trackedOrder.totalAmount, isAr)}</p>
                    </div>
                  </div>

                  {trackedOrder.status === 'Cancelled' ? (
                    <div className="text-red-700 font-semibold text-xs">
                      {isAr ? 'تم إلغاء هذا الطلب.' : 'This order has been cancelled.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {steps.map((st, idx) => {
                        const done = idx <= currentStepIdx;
                        return (
                          <div key={st} className="flex flex-col items-center gap-1">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                done
                                  ? 'bg-burgundy-primary text-white'
                                  : 'bg-white border border-rose-border text-ink-muted'
                              }`}
                            >
                              {done ? <CheckCircle2 size={14} /> : idx + 1}
                            </div>
                            <span className={`text-[11px] font-medium ${done ? 'text-burgundy-dark font-bold' : 'text-ink-muted'}`}>
                              {st}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="text-xs text-ink-muted">
                    {isAr ? 'التوصيل إلى:' : 'Delivering to:'}{' '}
                    <strong className="text-ink-dark">{trackedOrder.shippingAddress.fullName}</strong> —{' '}
                    {trackedOrder.shippingAddress.street}, {trackedOrder.shippingAddress.city}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-3">
              <h4 className="font-serif text-lg font-bold text-burgundy-dark">
                {isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
              </h4>
              {faqItems.map((item, idx) => (
                <div key={idx}>
                  <strong className="text-burgundy-dark">
                    {isAr ? item.qAr || item.qEn : item.qEn}
                  </strong>
                  <p className="text-ink-muted mt-1">{isAr ? item.aAr || item.aEn : item.aEn}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-3">
              <h4 className="font-serif text-lg font-bold text-burgundy-dark">
                {isAr ? care.privacyTitleAr || care.privacyTitleEn : care.privacyTitleEn}
              </h4>
              <p className="text-ink-muted leading-relaxed">
                {isAr ? care.privacyBodyAr || care.privacyBodyEn : care.privacyBodyEn}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareModal;
