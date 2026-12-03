import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Truck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api, { formatEGP, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, showToast } = useCart();
  const { isWishlisted, toggleWishlist, user } = useAuth();
  const { t, isAr } = useLanguage();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="bg-white rounded-3xl h-[480px] border border-rose-border" />
          <div className="space-y-4">
            <div className="h-10 bg-white rounded-xl w-3/4" />
            <div className="h-6 bg-white rounded-xl w-1/3" />
            <div className="h-32 bg-white rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-24 text-center">
        <h2 className="font-serif text-3xl font-bold text-burgundy-dark mb-3">{t('noMatchTitle')}</h2>
        <Link
          to="/products"
          className="inline-block px-7 py-3 rounded-full bg-burgundy-primary text-white text-sm font-semibold hover:bg-burgundy-dark transition"
        >
          {t('continueShopping')}
        </Link>
      </div>
    );
  }

  const discountPct =
    product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const wishlisted = isWishlisted(product._id);

  return (
    <main className="max-w-[1240px] mx-auto px-6 py-12 lg:py-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs sm:text-sm text-ink-muted mb-8">
        <Link to="/" className="hover:text-burgundy-primary transition">
          {t('home')}
        </Link>
        <span>›</span>
        <Link to="/products" className="hover:text-burgundy-primary transition">
          {t('allFragrances')}
        </Link>
        <span>›</span>
        <strong className="text-ink-dark">{product.name}</strong>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        {/* Clean Single Product Image */}
        <div className="bg-white rounded-3xl overflow-hidden border border-rose-border luxury-shadow-md aspect-square relative">
          {product.badge && (
            <span className="absolute top-5 left-5 z-10 bg-burgundy-primary text-gold-accent text-xs font-semibold px-4 py-1.5 rounded-full">
              {product.badge}
            </span>
          )}
          <img src={resolveImageUrl(product.image)} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold tracking-[2.5px] uppercase text-burgundy-light">
                {t('artisanalEdition')}
              </span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  product.stock > 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {product.stock > 0 ? `${t('inStock')} (${product.stock} ${t('left')})` : t('outOfStock')}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-dark mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center text-amber-500">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={15} fill={s <= Math.round(product.rating) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span className="text-sm text-ink-muted">
                ({product.rating}) · {product.numReviews} {t('verifiedReviews')}
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-4 pb-5 border-b border-rose-border">
            <span className="text-3xl font-bold text-burgundy-primary">{formatEGP(product.price, isAr)}</span>
            {product.oldPrice > product.price && (
              <>
                <span className="text-lg text-ink-muted line-through">{formatEGP(product.oldPrice, isAr)}</span>
                <span className="bg-rose-card border border-rose-border text-burgundy-primary text-xs font-bold px-3 py-1 rounded-full">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          <p className="text-[15px] text-ink-muted leading-relaxed">{product.desc}</p>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center bg-white border border-rose-border rounded-full px-3 h-[50px]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 flex items-center justify-center text-ink-dark hover:text-burgundy-primary"
              >
                <Minus size={16} />
              </button>
              <span className="w-9 text-center font-bold text-sm">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                className="w-8 h-8 flex items-center justify-center text-ink-dark hover:text-burgundy-primary"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, qty)}
              disabled={product.stock === 0}
              className="flex-1 min-w-[180px] h-[50px] rounded-full bg-burgundy-primary text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-burgundy-dark transition luxury-shadow-md disabled:opacity-50"
            >
              <ShoppingCart size={18} />
              {t('addToBag')}
            </button>

            <button
              type="button"
              onClick={() => {
                addToCart(product, qty, false);
                if (!user) {
                  showToast(isAr ? 'يرجى تسجيل الدخول أو إنشاء حساب لإتمام الطلب' : 'Please sign in or create an account to place an order');
                  navigate('/login?redirect=/checkout');
                } else {
                  navigate('/checkout');
                }
              }}
              disabled={product.stock === 0}
              className="h-[50px] px-6 rounded-full bg-gold-accent text-burgundy-dark font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-burgundy-dark hover:text-white transition disabled:opacity-50"
            >
              {t('buyNow')} <ArrowIcon size={16} />
            </button>

            <button
              type="button"
              onClick={async () => {
                const res = await toggleWishlist(product._id);
                if (res?.requiresAuth) {
                  showToast(isAr ? 'يرجى تسجيل الدخول لحفظ المفضلة' : 'Please sign in to save favorites');
                  navigate('/login');
                }
              }}
              className={`w-[50px] h-[50px] rounded-full border flex items-center justify-center transition ${
                wishlisted
                  ? 'bg-burgundy-primary border-burgundy-primary text-white'
                  : 'bg-white border-rose-border text-ink-muted hover:border-burgundy-primary hover:text-burgundy-primary'
              }`}
              title="Save to wishlist"
            >
              <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="bg-white border border-rose-border rounded-xl p-3 text-center">
              <Truck size={18} className="mx-auto text-burgundy-primary mb-1" />
              <span className="block text-[11px] font-bold text-ink-dark">{t('freeShipping')}</span>
              <span className="block text-[10px] text-ink-muted">{t('freeShippingSub')}</span>
            </div>
            <div className="bg-white border border-rose-border rounded-xl p-3 text-center">
              <RotateCcw size={18} className="mx-auto text-burgundy-primary mb-1" />
              <span className="block text-[11px] font-bold text-ink-dark">{t('easyReturns')}</span>
              <span className="block text-[10px] text-ink-muted">{t('easyReturnsSub')}</span>
            </div>
            <div className="bg-white border border-rose-border rounded-xl p-3 text-center">
              <ShieldCheck size={18} className="mx-auto text-burgundy-primary mb-1" />
              <span className="block text-[11px] font-bold text-ink-dark">{t('securePayment')}</span>
              <span className="block text-[10px] text-ink-muted">{t('secureSub')}</span>
            </div>
          </div>

          {/* Compact Olfactory Architecture */}
          <div className="bg-white rounded-2xl p-6 border border-rose-border luxury-shadow-sm">
            <h4 className="font-serif text-lg font-bold text-burgundy-dark mb-4 flex items-center gap-2">
              <Sparkles size={17} className="text-burgundy-primary" />
              {t('olfactoryArch')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted block mb-1">
                  {t('topNotes')}
                </span>
                <p className="font-serif text-sm font-semibold text-ink-dark">
                  {product.notes?.top || 'Italian Bergamot & Pink Peppercorn'}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted block mb-1">
                  {t('heartNotes')}
                </span>
                <p className="font-serif text-sm font-semibold text-ink-dark">
                  {product.notes?.heart || 'Turkish Damask Rose & Jasmine'}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted block mb-1">
                  {t('baseNotes')}
                </span>
                <p className="font-serif text-sm font-semibold text-ink-dark">
                  {product.notes?.base || 'Madagascar Bourbon Vanilla & Amber'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProductDetailsPage;
