import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatEGP, resolveImageUrl } from '../services/api';

const ProductCard = ({ product }) => {
  const { addToCart, showToast } = useCart();
  const { isWishlisted, toggleWishlist } = useAuth();
  const { t, isAr } = useLanguage();
  const navigate = useNavigate();

  const wishlisted = isWishlisted(product._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product._id);
    if (res?.requiresAuth) {
      showToast(isAr ? 'يرجى تسجيل الدخول لحفظ المفضلة' : 'Please sign in to save favorites');
      navigate('/login');
    } else {
      showToast(
        wishlisted
          ? isAr
            ? 'تمت الإزالة من المفضلة'
            : 'Removed from favorites'
          : isAr
          ? 'تم الحفظ في المفضلة'
          : 'Saved to favorites'
      );
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl p-5 border border-rose-border luxury-shadow-sm hover:-translate-y-1.5 hover:luxury-shadow-md transition-all duration-300 flex flex-col">
      {/* Badge */}
      {product.badge && (
        <span className="absolute top-7 left-7 z-10 bg-burgundy-primary text-gold-accent text-[11px] font-semibold px-3 py-1 rounded-full tracking-wide">
          {product.badge}
        </span>
      )}

      {/* Wishlist Heart */}
      <button
        type="button"
        onClick={handleWishlist}
        className={`absolute top-7 right-7 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition ${
          wishlisted
            ? 'bg-burgundy-primary border-burgundy-primary text-white'
            : 'bg-white/90 border-rose-border text-ink-muted hover:text-burgundy-primary hover:border-burgundy-primary'
        }`}
        title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
      >
        <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
      </button>

      {/* Thumbnail */}
      <Link
        to={`/products/${product._id}`}
        className="block rounded-xl overflow-hidden bg-rose-card aspect-square mb-4"
      >
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>

      {/* Rating */}
      <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1.5">
        <div className="flex items-center text-amber-500">
          <Star size={13} fill="currentColor" />
        </div>
        <span className="font-semibold text-ink-dark">{product.rating}</span>
        <span>
          · {product.numReviews} {t('reviews')}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-serif text-[18px] font-bold text-ink-dark leading-snug mb-2 line-clamp-2 min-h-[46px]">
        <Link to={`/products/${product._id}`} className="hover:text-burgundy-primary transition">
          {product.name}
        </Link>
      </h3>

      {/* Price */}
      <div className="flex items-baseline gap-2 mb-4 mt-auto">
        <span className="text-[19px] font-bold text-burgundy-primary">{formatEGP(product.price, isAr)}</span>
        {product.oldPrice > product.price && (
          <span className="text-xs text-ink-muted line-through">{formatEGP(product.oldPrice, isAr)}</span>
        )}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => addToCart(product, 1)}
          disabled={product.stock === 0}
          className="py-2.5 px-3 rounded-full bg-burgundy-primary text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-burgundy-dark transition disabled:opacity-50"
        >
          <ShoppingCart size={14} />
          {product.stock === 0 ? t('outOfStock') : t('addToBag')}
        </button>
        <Link
          to={`/products/${product._id}`}
          className="py-2.5 px-3 rounded-full border border-burgundy-primary text-burgundy-primary text-xs font-semibold text-center hover:bg-burgundy-primary hover:text-white transition"
        >
          {t('viewDetails')}
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
