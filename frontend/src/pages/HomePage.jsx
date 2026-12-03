import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  Gem,
  ShieldCheck,
  Headphones,
  Clock,
  Leaf,
  Gift,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Package,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import ProductCard from '../components/ProductCard';

const HomePage = () => {
  const { t, isAr, siteConfig } = useLanguage();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState({ sending: false, success: '', error: '' });
  const [subEmail, setSubEmail] = useState('');
  const [subMsg, setSubMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .get('/products')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const marked = list.filter((p) => p.isFeatured);
        setFeaturedProducts((marked.length > 0 ? marked : list.slice(0, 4)));
      })
      .catch(() => {});
  }, []);

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const info = siteConfig?.siteInfo || {};
  const media = siteConfig?.homeMedia || {};
  const rawCollections = siteConfig?.homeCollections || [];

  const collections = rawCollections.map((col) => ({
    id: col.id || col.titleEn,
    title: isAr ? col.titleAr || col.titleEn : col.titleEn,
    subtitle: isAr ? col.subtitleAr || col.subtitleEn : col.subtitleEn,
    image: resolveImageUrl(col.image || '/images/hero_perfume_burgundy.jpg'),
    link: col.link || '/products',
  }));

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ sending: true, success: '', error: '' });
    try {
      const { data } = await api.post('/contact', contactForm);
      setContactStatus({ sending: false, success: data.message, error: '' });
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setContactStatus({
        sending: false,
        success: '',
        error: err.response?.data?.message || 'Could not send message. Please try again.',
      });
    }
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!subEmail.trim()) return;
    setSubMsg({ type: '', text: '' });
    try {
      const { data } = await api.post('/contact/subscribe', { email: subEmail });
      setSubMsg({ type: 'success', text: data.message });
      setSubEmail('');
    } catch (err) {
      setSubMsg({ type: 'error', text: err.response?.data?.message || 'Subscription failed' });
    }
  };

  return (
    <div>
      {/* 1. Hero Section (Full-Viewport Seamless Burgundy Satin + Full Uncropped Bottle) */}
      <section className="relative min-h-[calc(100vh-82px)] bg-gradient-to-br from-[#350109] via-[#2B0007] to-[#1D0004] text-white overflow-hidden flex items-center">
        {/* Subtle warm rose-gold ambient glow behind bottle side */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isAr
              ? 'radial-gradient(circle at 28% 50%, rgba(224,188,176,0.16) 0%, transparent 55%)'
              : 'radial-gradient(circle at 72% 50%, rgba(224,188,176,0.16) 0%, transparent 55%)',
          }}
        />

        <div className="relative z-10 max-w-[1260px] w-full mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Text Column (Left in EN, Right in AR automatically via grid + dir) */}
          <div
            className={`lg:col-span-6 text-center ${
              isAr ? 'lg:text-right' : 'lg:text-left'
            } space-y-6 order-2 lg:order-1`}
          >
            <div className={`inline-flex flex-col items-center ${isAr ? 'lg:items-end' : 'lg:items-start'}`}>
              <h1 className="font-serif text-6xl sm:text-7xl font-bold tracking-wide leading-none drop-shadow">
                {isAr ? info.brandNameAr || 'هجيره' : info.brandName || 'Hojayira'}
              </h1>
              <span className="inline-block text-xs sm:text-sm tracking-[7px] text-gold-accent uppercase mt-3">
                — {isAr ? info.brandSubAr || 'سنتس' : info.brandSub || 'SCENTS'} —
              </span>
            </div>

            <h2 className="font-serif italic text-3xl sm:text-[42px] font-normal text-gold-accent leading-snug">
              {t('heroTagline1')}
              <br />
              {t('heroTagline2')}
            </h2>

            <p className="text-[#EAD3D7] text-base sm:text-[17px] max-w-lg mx-auto lg:mx-0 leading-relaxed">
              {t('heroDesc')}
            </p>

            <div className="pt-3 flex flex-wrap justify-center lg:justify-start gap-4">
              <Link
                to="/products"
                className="inline-flex items-center gap-3 px-9 py-4 rounded-full bg-gold-accent text-burgundy-dark font-bold text-sm hover:bg-white hover:-translate-y-0.5 transition-all duration-300 shadow-[0_14px_30px_rgba(0,0,0,0.4)]"
              >
                {t('shopCollection')} <ArrowIcon size={17} />
              </Link>
              <a
                href="#collections"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-gold-accent/45 text-gold-accent font-semibold text-sm hover:bg-white/10 transition"
              >
                {t('exploreCollections')}
              </a>
            </div>
          </div>

          {/* Full Uncropped Bottle Seamless Background Column (Right in EN, Left in AR) */}
          <div className="lg:col-span-6 flex items-center justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-[440px] sm:max-w-[540px] lg:max-w-[590px] aspect-square flex items-center justify-center">
              <img
                src={resolveImageUrl(media.heroImage || '/images/hero_bottle_nobg.png')}
                alt="Hojayira Signature Fragrance"
                className="w-full h-full object-contain select-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Item Trust Strip */}
      <section className="bg-white border-b border-rose-border">
        <div className="max-w-[1240px] mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: t('freeShipping'), sub: t('freeShippingSub') },
            { icon: Gem, title: t('premiumQuality'), sub: t('premiumQualitySub') },
            { icon: ShieldCheck, title: t('securePayment'), sub: t('securePaymentSub') },
            { icon: Headphones, title: t('support247'), sub: t('support247Sub') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3.5 justify-center lg:justify-start">
                <div className="w-11 h-11 rounded-full bg-rose-card border border-rose-border flex items-center justify-center text-burgundy-primary flex-shrink-0">
                  <Icon size={19} />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-ink-dark">{item.title}</h4>
                  <p className="text-[11.5px] text-ink-muted">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Our Collections */}
      <section id="collections" className="py-16 lg:py-20 bg-rose-bg">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold tracking-[3px] uppercase text-burgundy-light block mb-1.5">
                {t('signatureCategories')}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-dark">{t('ourCollections')}</h2>
              <p className="text-sm text-ink-muted mt-1">{t('ourCollectionsSub')}</p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-rose-border text-xs font-bold text-burgundy-primary hover:bg-burgundy-primary hover:text-white transition"
            >
              {t('viewAll')} <ArrowIcon size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {collections.map((col) => (
              <Link
                key={col.title}
                to={col.link}
                className="group bg-white rounded-2xl overflow-hidden border border-rose-border luxury-shadow-sm hover:-translate-y-1.5 hover:luxury-shadow-md transition-all duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-burgundy-dark relative">
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-burgundy-dark/60 via-transparent to-transparent" />
                </div>
                <div className="p-4 text-center">
                  <h3 className="font-serif text-lg font-bold text-ink-dark group-hover:text-burgundy-primary transition">
                    {col.title}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">{col.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3.5. Featured Fragrances Section */}
      {featuredProducts.length > 0 && (
        <section id="featured" className="py-16 lg:py-20 bg-white border-t border-rose-border">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold tracking-[3px] uppercase text-burgundy-light block mb-1.5">
                  {t('featuredTag')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-dark">{t('featuredTitle')}</h2>
                <p className="text-sm text-ink-muted mt-1">{t('featuredSub')}</p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-bg border border-rose-border text-xs font-bold text-burgundy-primary hover:bg-burgundy-primary hover:text-white transition"
              >
                {t('viewAll')} <ArrowIcon size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Mid-page Cinematic Banner */}
      <section className="relative bg-gradient-to-r from-burgundy-dark via-burgundy-primary to-[#6a1b2b] text-white overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div className={`space-y-4 text-center ${isAr ? 'lg:text-right' : 'lg:text-left'}`}>
            <span className="text-xs tracking-[3.5px] uppercase text-gold-accent font-semibold block">
              {t('limitedReserves')}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
              {t('timelessTitle1')}
              <br />
              <span className="font-normal italic text-gold-accent">{t('timelessTitle2')}</span>
            </h2>
            <p className="text-[#E6CED3] text-sm sm:text-base max-w-lg mx-auto lg:mx-0">{t('timelessDesc')}</p>
            <div className="pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-white text-burgundy-dark font-bold text-sm hover:bg-gold-accent transition shadow-lg"
              >
                {t('shopNow')} <ArrowIcon size={16} />
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <img
              src={resolveImageUrl(media.bannerImage || '/images/perfume-3.jpg')}
              alt="Hojayira Curated Trio"
              className="w-72 sm:w-80 rounded-3xl border-4 border-gold-accent/25 shadow-2xl object-cover aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 5. Why Choose Hojayira? */}
      <section className="py-16 lg:py-20 bg-rose-bg">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-dark">{t('whyChoose')}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Gem, title: t('why1Title'), desc: t('why1Desc') },
              { icon: Package, title: t('why2Title'), desc: t('why2Desc') },
              { icon: Clock, title: t('why3Title'), desc: t('why3Desc') },
              { icon: Headphones, title: t('why4Title'), desc: t('why4Desc') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-6 border border-rose-border text-center luxury-shadow-sm space-y-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-rose-card border border-rose-border text-burgundy-primary flex items-center justify-center mx-auto">
                    <Icon size={22} />
                  </div>
                  <h4 className="font-serif text-lg font-bold text-ink-dark">{item.title}</h4>
                  <p className="text-xs text-ink-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. About Section */}
      <section id="about" className="py-16 lg:py-20 bg-white border-y border-rose-border">
        <div className="max-w-[1240px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div className="rounded-3xl overflow-hidden border border-rose-border luxury-shadow-lg bg-rose-card aspect-square max-w-[520px] mx-auto w-full">
            <img
              src={resolveImageUrl(media.aboutImage || '/images/image.png')}
              alt="Our Craft & Heritage"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <span className="text-xs font-bold tracking-[3px] uppercase text-burgundy-light block mb-2.5">
              {t('heritageTag')}
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-ink-dark leading-tight mb-5">
              {t('aboutTitle')}
            </h3>
            <p className="text-ink-muted text-[15px] leading-relaxed mb-4">{t('aboutP1')}</p>
            <p className="text-ink-muted text-[15px] leading-relaxed mb-7">{t('aboutP2')}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { icon: Leaf, title: t('pureIngredients'), desc: t('pureIngredientsDesc') },
                { icon: Gift, title: t('bespokeGifting'), desc: t('bespokeGiftingDesc') },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-card border border-rose-border flex items-center justify-center text-burgundy-primary flex-shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4 className="font-serif text-sm font-bold text-ink-dark">{feat.title}</h4>
                      <p className="text-xs text-ink-muted mt-0.5">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Contact Concierge Section */}
      <section id="contact" className="py-16 lg:py-20 bg-rose-bg">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-xs font-bold tracking-[3px] uppercase text-burgundy-light block mb-2">
              {t('getInTouch')}
            </span>
            <h2 className="font-serif text-4xl font-bold text-ink-dark mb-2.5">{t('contactTitle')}</h2>
            <p className="text-ink-muted text-[15px] max-w-xl mx-auto">{t('contactSub')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white p-8 rounded-2xl border border-rose-border luxury-shadow-md">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('fullName')}</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder={isAr ? 'أحمد حسن' : 'Ahmed Hassan'}
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('emailAddress')}</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="ahmed@example.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('subject')}</label>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    placeholder={isAr ? 'استفسار عن عطر أو طلب خاص' : 'Fragrance Inquiry or Bespoke Order'}
                    className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-dark mb-1.5">{t('message')}</label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder={isAr ? 'كيف يمكننا مساعدتك اليوم؟' : 'How may our fragrance concierge assist you today?'}
                    className="w-full px-4 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm resize-none"
                  />
                </div>

                {contactStatus.success && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    <CheckCircle2 size={16} />
                    {contactStatus.success}
                  </div>
                )}
                {contactStatus.error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                    {contactStatus.error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={contactStatus.sending}
                  className="px-8 py-3 rounded-full bg-burgundy-primary text-white font-semibold text-sm hover:bg-burgundy-dark transition inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {contactStatus.sending ? t('sending') : t('sendMessage')} <ArrowIcon size={16} />
                </button>
              </form>
            </div>

            <div className="bg-burgundy-primary text-white p-8 rounded-2xl flex flex-col justify-between luxury-shadow-lg">
              <div>
                <h3 className="font-serif text-3xl font-bold mb-2">{t('boutiqueTitle')}</h3>
                <p className="text-[#D6BDC2] text-sm mb-8">{t('boutiqueSub')}</p>

                <ul className="space-y-6">
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-gold-accent flex-shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-semibold">{t('boutiqueAddressLabel')}</strong>
                      <span className="text-sm text-[#D6BDC2]">{t('boutiqueAddress')}</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-gold-accent flex-shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-semibold">{t('conciergePhoneLabel')}</strong>
                      <span className="text-sm text-[#D6BDC2]" dir="ltr">
                        {info.whatsappNumber && (
                          <a
                            href={info.whatsappUrl || 'https://wa.me/201021709254'}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-white"
                          >
                            {info.whatsappNumber}
                          </a>
                        )}
                        {info.whatsappNumber && info.secondaryPhone ? ' / ' : ''}
                        {info.secondaryPhone && (
                          <a href={`tel:${info.secondaryPhone}`} className="hover:text-white">
                            {info.secondaryPhone}
                          </a>
                        )}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-gold-accent flex-shrink-0">
                      <Mail size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-semibold">{t('clientRelationsLabel')}</strong>
                      <span className="text-sm text-[#D6BDC2]">{info.contactEmail || 'concierge@hojayira-scents.com'}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Stay Updated Strip */}
      <section className="bg-gradient-to-r from-[#f7d8de] via-rose-card to-[#f2cdd4] py-14 border-t border-rose-border">
        <div className="max-w-2xl mx-auto px-6 text-center space-y-4">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy-dark">{t('stayUpdated')}</h2>
          <p className="text-sm text-ink-muted">{t('stayUpdatedSub')}</p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2">
            <input
              type="email"
              required
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              className="flex-1 px-5 py-3 rounded-full bg-white border border-rose-border text-sm outline-none focus:border-burgundy-primary"
            />
            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-burgundy-dark text-white text-xs font-bold hover:bg-burgundy-primary transition shadow"
            >
              {t('subscribe')}
            </button>
          </form>
          {subMsg.text && (
            <p className={`text-xs font-bold ${subMsg.type === 'success' ? 'text-emerald-800' : 'text-red-700'}`}>
              {subMsg.text}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
