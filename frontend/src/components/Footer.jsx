import { Link } from 'react-router-dom';
import { Instagram, Facebook, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Footer = ({ onOpenCare }) => {
  const { t, isAr, siteConfig } = useLanguage();
  const info = siteConfig?.siteInfo || {};
  const paymentBadges =
    Array.isArray(info.paymentBadges) && info.paymentBadges.length
      ? info.paymentBadges
      : ['VISA', 'MASTERCARD', 'INSTAPAY', 'CASH ON DELIVERY'];

  return (
    <footer className="bg-burgundy-dark text-white pt-12 pb-6 border-t border-gold-accent/15">
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-[1.8fr_1fr_1fr] gap-10 mb-9">
          {/* Col 1: Brand & Socials */}
          <div>
            <Link to="/" className="inline-block mb-2">
              <span className="font-serif text-2xl font-bold text-white block leading-none">
                {isAr ? info.brandNameAr || 'هجيره' : info.brandName || 'Hojayira'}
              </span>
              <span className="text-[11px] tracking-[4px] uppercase text-gold-accent block mt-1">
                {isAr ? info.brandSubAr || 'سنتس' : info.brandSub || 'SCENTS'}
              </span>
            </Link>
            <p className="text-[#D6BDC2] text-[13px] mb-4">{t('footerTagline')}</p>
            <div className="flex items-center gap-3">
              {info.instagramUrl && (
                <a
                  href={info.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 border border-gold-accent/25 flex items-center justify-center text-gold-accent hover:bg-gold-accent hover:text-burgundy-dark transition"
                  title="Instagram"
                >
                  <Instagram size={16} />
                </a>
              )}
              {info.facebookUrl && (
                <a
                  href={info.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 border border-gold-accent/25 flex items-center justify-center text-gold-accent hover:bg-gold-accent hover:text-burgundy-dark transition"
                  title="Facebook"
                >
                  <Facebook size={16} />
                </a>
              )}
              {info.whatsappUrl && (
                <a
                  href={info.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 border border-gold-accent/25 flex items-center justify-center text-gold-accent hover:bg-gold-accent hover:text-burgundy-dark transition"
                  title="WhatsApp"
                >
                  <MessageCircle size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Explore */}
          <div>
            <h4
              className={`font-serif text-[19px] text-white mb-5 relative pb-2 after:content-[''] after:absolute after:bottom-0 ${
                isAr ? 'after:right-0' : 'after:left-0'
              } after:w-7 after:h-[2px] after:bg-gold-accent`}
            >
              {t('explore')}
            </h4>
            <ul className="space-y-3 text-sm text-[#D6BDC2]">
              <li>
                <Link to="/" className="hover:text-white transition">
                  {t('home')}
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-white transition">
                  {t('allFragrances')}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  {t('myAccount')}
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-white transition">
                  {t('checkout')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care */}
          <div>
            <h4
              className={`font-serif text-[19px] text-white mb-5 relative pb-2 after:content-[''] after:absolute after:bottom-0 ${
                isAr ? 'after:right-0' : 'after:left-0'
              } after:w-7 after:h-[2px] after:bg-gold-accent`}
            >
              {t('customerCare')}
            </h4>
            <ul className="space-y-3 text-sm text-[#D6BDC2]">
              <li>
                <button type="button" onClick={() => onOpenCare('shipping')} className="hover:text-white transition">
                  {t('shippingPolicy')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCare('returns')} className="hover:text-white transition">
                  {t('returnRefund')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCare('track')} className="hover:text-white transition">
                  {t('trackOrder')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCare('faq')} className="hover:text-white transition">
                  {t('faqSupport')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gold-accent/15 pt-6 flex flex-wrap justify-between items-center gap-4 text-[13px] text-[#9C7D84]">
          <div>{t('rightsReserved')}</div>
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-gold-accent tracking-wide">
            {paymentBadges.map((badge, idx) => (
              <span key={`${badge}-${idx}`} className="px-3 py-1 bg-white/5 border border-gold-accent/20 rounded-md">
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
