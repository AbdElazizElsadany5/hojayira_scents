import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatEGP, resolveImageUrl } from '../services/api';

const CartPage = () => {
  const { items, subtotal, shippingCost, totalAmount, updateQty, removeFromCart, showToast } = useCart();
  const { user } = useAuth();
  const { t, isAr } = useLanguage();
  const navigate = useNavigate();

  const ArrowForward = isAr ? ArrowLeft : ArrowRight;
  const ArrowBack = isAr ? ArrowRight : ArrowLeft;

  return (
    <div>
      <div className="bg-gradient-to-br from-burgundy-dark to-burgundy-light text-white py-12 text-center">
        <div className="max-w-[1240px] mx-auto px-6">
          <h1 className="font-serif text-4xl font-bold">{t('yourCart')}</h1>
          <p className="text-gold-accent text-sm mt-1">{t('bagEmptySub')}</p>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-6 py-12 lg:py-16">
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-rose-border p-12 text-center max-w-xl mx-auto luxury-shadow-sm">
            <div className="w-16 h-16 rounded-full bg-rose-card border border-rose-border flex items-center justify-center text-burgundy-primary mx-auto mb-4">
              <ShoppingCart size={28} />
            </div>
            <h2 className="font-serif text-2xl font-bold text-burgundy-dark mb-2">{t('bagEmpty')}</h2>
            <p className="text-sm text-ink-muted mb-6">{t('bagEmptySub')}</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-burgundy-primary text-white text-sm font-semibold hover:bg-burgundy-dark transition"
            >
              {t('exploreCollection')} <ArrowForward size={16} />
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-rose-border luxury-shadow-md p-6 sm:p-10 space-y-8">
            <div className="overflow-x-auto">
              <table className={`w-full ${isAr ? 'text-right' : 'text-left'} border-collapse`}>
                <thead>
                  <tr className="border-b border-rose-border text-xs uppercase text-ink-muted">
                    <th className="pb-4 font-bold">{t('productCol')}</th>
                    <th className="pb-4 font-bold">{t('priceCol')}</th>
                    <th className="pb-4 font-bold">{t('qtyCol')}</th>
                    <th className="pb-4 font-bold">{t('totalCol')}</th>
                    <th className={`pb-4 ${isAr ? 'text-left' : 'text-right'} font-bold`}>{t('removeCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-border">
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td className="py-5 pr-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={resolveImageUrl(item.image)}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover bg-rose-card border border-rose-border flex-shrink-0"
                          />
                          <Link
                            to={`/products/${item._id}`}
                            className="font-serif font-bold text-base text-ink-dark hover:text-burgundy-primary transition"
                          >
                            {item.name}
                          </Link>
                        </div>
                      </td>
                      <td className="py-5 pr-4 text-sm font-semibold text-ink-dark whitespace-nowrap">
                        {formatEGP(item.price, isAr)}
                      </td>
                      <td className="py-5 pr-4">
                        <div className="inline-flex items-center border border-rose-border rounded-full bg-rose-bg px-1.5">
                          <button
                            type="button"
                            onClick={() => updateQty(item._id, item.qty - 1)}
                            className="w-8 h-8 flex items-center justify-center text-ink-dark hover:text-burgundy-primary"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item._id, item.qty + 1)}
                            className="w-8 h-8 flex items-center justify-center text-ink-dark hover:text-burgundy-primary"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </td>
                      <td className="py-5 pr-4 text-sm font-bold text-burgundy-primary whitespace-nowrap">
                        {formatEGP(item.price * item.qty, isAr)}
                      </td>
                      <td className={`py-5 ${isAr ? 'text-left' : 'text-right'}`}>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item._id)}
                          className="p-2 rounded-full text-ink-muted hover:text-red-600 hover:bg-red-50 transition"
                          title={t('removeCol')}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-6 border-t border-rose-border flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-burgundy-primary hover:underline"
              >
                <ArrowBack size={16} /> {t('continueShopping')}
              </Link>

              <div className="w-full md:w-96 bg-rose-bg border border-rose-border rounded-2xl p-6 space-y-3">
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
                <div className="flex justify-between text-lg font-bold text-burgundy-dark pt-3 border-t border-rose-border">
                  <span>{t('total')}</span>
                  <span>{formatEGP(totalAmount, isAr)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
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
                  className="w-full mt-2 py-3.5 rounded-full bg-burgundy-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-burgundy-dark transition shadow"
                >
                  {t('proceedCheckout')} <ArrowForward size={17} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
