import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingCart, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatEGP, resolveImageUrl } from '../services/api';

const CartDrawer = () => {
  const {
    items,
    totalItems,
    subtotal,
    shippingCost,
    totalAmount,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQty,
    removeFromCart,
    showToast,
  } = useCart();
  const { user } = useAuth();
  const { t, isAr, siteConfig } = useLanguage();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const freeShippingTarget = Math.max(1, Number(siteConfig?.siteInfo?.freeShippingThreshold ?? 2000));
  const remainingForFree = Math.max(0, freeShippingTarget - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeShippingTarget) * 100));

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div
        className="fixed inset-0 bg-burgundy-dark/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-rose-bg h-full flex flex-col shadow-2xl border-l border-rose-border">
        <div className="bg-burgundy-primary text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingCart className="text-gold-accent" size={22} />
            <div>
              <h3 className="font-serif text-xl font-bold leading-none">{t('yourFragranceBag')}</h3>
              <p className="text-xs text-gold-accent mt-1">
                {totalItems} {t('curatedItems')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold-accent hover:text-burgundy-dark transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-3 bg-white border-b border-rose-border">
          <div className="flex items-center justify-between text-xs font-medium mb-1.5">
            <span className="flex items-center gap-1.5 text-ink-dark">
              <Sparkles size={14} className="text-burgundy-primary" />
              {remainingForFree === 0
                ? t('unlockedFreeShip')
                : `${t('addPrefix')} ${formatEGP(remainingForFree, isAr)} ${t('addMoreForFree')}`}
            </span>
            <span className="text-burgundy-primary font-bold">{progressPct}%</span>
          </div>
          <div className="w-full h-1.5 bg-rose-card rounded-full overflow-hidden">
            <div
              className="h-full bg-burgundy-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-rose-card border border-rose-border flex items-center justify-center text-burgundy-primary mb-4">
                <ShoppingCart size={28} />
              </div>
              <h4 className="font-serif text-xl font-bold text-burgundy-dark mb-2">{t('bagEmpty')}</h4>
              <p className="text-sm text-ink-muted max-w-xs mb-6">{t('bagEmptySub')}</p>
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  navigate('/products');
                }}
                className="px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-sm font-semibold hover:bg-burgundy-dark transition"
              >
                {t('exploreCollection')}
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item._id}
                className="flex gap-4 bg-white p-3.5 rounded-2xl border border-rose-border luxury-shadow-sm"
              >
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-rose-card flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-serif font-bold text-sm text-ink-dark truncate">{item.name}</h4>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item._id)}
                      className="text-ink-muted hover:text-red-600 transition"
                      title={t('removeCol')}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-burgundy-primary mt-1">{formatEGP(item.price, isAr)}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-rose-border rounded-full bg-rose-bg">
                      <button
                        type="button"
                        onClick={() => updateQty(item._id, item.qty - 1)}
                        className="w-7 h-7 flex items-center justify-center text-ink-dark hover:text-burgundy-primary"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item._id, item.qty + 1)}
                        className="w-7 h-7 flex items-center justify-center text-ink-dark hover:text-burgundy-primary"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-ink-muted">
                      {formatEGP(item.price * item.qty, isAr)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="bg-white border-t border-rose-border p-6 space-y-3">
            <div className="flex justify-between text-sm text-ink-muted">
              <span>{t('subtotal')}</span>
              <span className="font-semibold text-ink-dark">{formatEGP(subtotal, isAr)}</span>
            </div>
            <div className="flex justify-between text-sm text-ink-muted">
              <span>{t('shippingCairoEgypt')}</span>
              <span className="font-semibold text-emerald-700">
                {shippingCost === 0 ? t('freeLabel') : formatEGP(shippingCost, isAr)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-burgundy-dark pt-2 border-t border-rose-border">
              <span>{t('total')}</span>
              <span>{formatEGP(totalAmount, isAr)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-3 rounded-full border border-burgundy-primary text-burgundy-primary font-semibold text-xs hover:bg-rose-card transition"
              >
                {t('viewFullCart')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  if (!user) {
                    showToast(
                      isAr
                        ? 'يرجى تسجيل الدخول أو إنشاء حساب لإتمام الطلب'
                        : 'Please sign in or create an account to place an order'
                    );
                    navigate('/login?redirect=/checkout');
                  } else {
                    navigate('/checkout');
                  }
                }}
                className="py-3 rounded-full bg-burgundy-primary text-white font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-burgundy-dark transition luxury-shadow-md"
              >
                {t('checkout')} <ArrowIcon size={15} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
