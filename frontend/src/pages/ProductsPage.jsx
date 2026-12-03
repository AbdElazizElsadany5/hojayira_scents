import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';

const ProductsPage = () => {
  const { t, isAr, siteConfig } = useLanguage();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [priceRange, setPriceRange] = useState('all');
  const [family, setFamily] = useState('all');
  const [customSelected, setCustomSelected] = useState({});
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const shopFilters = siteConfig?.shopFilters || { categories: [], families: [], priceRanges: [], customGroups: [] };
  const customGroups = Array.isArray(shopFilters.customGroups) ? shopFilters.customGroups : [];
  const categoryOptions = [
    { val: 'all', label: t('allFragrances') },
    ...(shopFilters.categories || []).map((c) => ({
      val: c.val,
      label: isAr ? c.labelAr || c.labelEn : c.labelEn,
    })),
  ];
  const familyOptions = [
    { val: 'all', label: t('allFamilies') },
    ...(shopFilters.families || []).map((f) => ({
      val: f.val,
      label: isAr ? f.labelAr || f.labelEn : f.labelEn,
    })),
  ];
  const priceOptions = [
    { val: 'all', label: t('allPrices'), min: null, max: null },
    ...(shopFilters.priceRanges || []).map((r) => ({
      val: r.val,
      label: isAr ? r.labelAr || r.labelEn : r.labelEn,
      min: r.min !== '' && r.min !== undefined && r.min !== null ? Number(r.min) : null,
      max: r.max !== '' && r.max !== undefined && r.max !== null ? Number(r.max) : null,
    })),
  ];

  const matchPriceRange = (price, rangeVal) => {
    if (rangeVal === 'all') return true;
    const found = priceOptions.find((r) => r.val === rangeVal);
    if (found) {
      const aboveMin = found.min === null || price >= found.min;
      const belowMax = found.max === null || price <= found.max;
      return aboveMin && belowMax;
    }
    if (rangeVal === 'under-1500') return price < 1500;
    if (rangeVal === '1500-3000') return price >= 1500 && price <= 3000;
    if (rangeVal === 'above-3000') return price > 3000;
    return true;
  };

  useEffect(() => {
    const urlCat = searchParams.get('category');
    const urlSearch = searchParams.get('search');
    if (urlCat) setCategory(urlCat);
    if (urlSearch !== null) setSearchQuery(urlSearch);
  }, [searchParams]);

  useEffect(() => {
    api
      .get('/products')
      .then((res) => setProducts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    let result = products.filter((p) => {
      const cats = Array.isArray(p.category) ? p.category : [p.category];
      const matchCat = category === 'all' || cats.includes(category);

      const matchPrice = matchPriceRange(p.price, priceRange);

      const matchFamily = family === 'all' || p.family === family;

      const matchCustom = customGroups.every((grp) => {
        const chosen = customSelected[grp.key] || 'all';
        if (chosen === 'all') return true;
        const vals = Array.isArray(p.customFilters?.[grp.key]) ? p.customFilters[grp.key] : [];
        return vals.includes(chosen);
      });

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q);

      return matchCat && matchPrice && matchFamily && matchCustom && matchSearch;
    });

    if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating-desc') {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }
    return result;
  }, [products, category, priceRange, family, customSelected, customGroups, searchQuery, sortBy]);

  const resetFilters = () => {
    setCategory('all');
    setPriceRange('all');
    setFamily('all');
    setCustomSelected({});
    setSearchQuery('');
    setSortBy('featured');
  };

  const activeFilterCount =
    Number(category !== 'all') +
    Number(priceRange !== 'all') +
    Number(family !== 'all') +
    Object.values(customSelected).filter((value) => value !== 'all').length;

  const countByCustom = (groupKey, val) =>
    val === 'all'
      ? products.length
      : products.filter((p) => {
          const vals = Array.isArray(p.customFilters?.[groupKey]) ? p.customFilters[groupKey] : [];
          return vals.includes(val);
        }).length;

  const countByCat = (val) =>
    val === 'all'
      ? products.length
      : products.filter((p) => (Array.isArray(p.category) ? p.category : [p.category]).includes(val)).length;

  const countByPrice = (val) =>
    val === 'all' ? products.length : products.filter((p) => matchPriceRange(p.price, val)).length;

  const countByFam = (val) =>
    val === 'all' ? products.length : products.filter((p) => p.family === val).length;

  return (
    <div>
      {/* Banner */}
      <div className="bg-gradient-to-br from-burgundy-dark to-burgundy-light text-white py-14 text-center">
        <div className="max-w-[1240px] mx-auto px-6">
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-2">{t('shopBannerTitle')}</h1>
          <p className="text-gold-accent text-sm sm:text-base">{t('shopBannerSub')}</p>
        </div>
      </div>

      {/* Main Shop Grid */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-14 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5 lg:gap-9">
        <div className="lg:hidden">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((open) => !open)}
            className="w-full min-h-12 flex items-center justify-between gap-3 rounded-xl border border-rose-border bg-white px-4 text-sm font-bold text-burgundy-dark luxury-shadow-sm"
          >
            <span className="flex items-center gap-2"><SlidersHorizontal size={17} />{t('filters')}</span>
            <span className="flex items-center gap-2">
              {activeFilterCount > 0 && <span className="min-w-6 h-6 px-1.5 rounded-full bg-burgundy-primary text-white text-xs flex items-center justify-center">{activeFilterCount}</span>}
              <span className="text-xs text-ink-muted">{mobileFiltersOpen ? 'Hide filters' : 'Show filters'}</span>
            </span>
          </button>
        </div>
        {/* Sidebar Filters */}
        <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block bg-white p-4 sm:p-7 rounded-2xl border border-rose-border h-fit luxury-shadow-sm`}>
          <div className="flex items-center justify-between pb-3 mb-6 border-b-2 border-rose-border">
            <h3 className="font-serif text-xl font-bold text-burgundy-dark flex items-center gap-2">
              <SlidersHorizontal size={18} />
              {t('filters')}
            </h3>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-burgundy-primary underline hover:text-gold-accent transition"
            >
              {t('resetAll')}
            </button>
          </div>

          {/* Categories */}
          <div className="mb-7">
            <h4 className="font-serif text-base font-bold text-burgundy-dark pb-2 mb-3 border-b border-rose-border">
              {t('categories')}
            </h4>
            <div className="space-y-2.5">
              {categoryOptions.map((opt) => (
                <label
                  key={opt.val}
                  className="flex min-h-10 items-center justify-between gap-2 text-[13.5px] cursor-pointer text-ink-dark hover:text-burgundy-primary"
                >
                  <span className="min-w-0 flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="category"
                      checked={category === opt.val}
                      onChange={() => setCategory(opt.val)}
                      className="accent-burgundy-primary w-4 h-4 cursor-pointer"
                    />
                    {opt.label}
                  </span>
                  <span className="text-[11px] bg-rose-bg border border-rose-border text-ink-muted px-2 py-0.5 rounded-full">
                    {countByCat(opt.val)}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="mb-7">
            <h4 className="font-serif text-base font-bold text-burgundy-dark pb-2 mb-3 border-b border-rose-border">
              {t('priceRangeEGP')}
            </h4>
            <div className="space-y-2.5">
              {priceOptions.map((opt) => (
                <label
                  key={opt.val}
                  className="flex min-h-10 items-center justify-between gap-2 text-[13.5px] cursor-pointer text-ink-dark hover:text-burgundy-primary"
                >
                  <span className="min-w-0 flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="price"
                      checked={priceRange === opt.val}
                      onChange={() => setPriceRange(opt.val)}
                      className="accent-burgundy-primary w-4 h-4 cursor-pointer"
                    />
                    {opt.label}
                  </span>
                  <span className="text-[11px] bg-rose-bg border border-rose-border text-ink-muted px-2 py-0.5 rounded-full">
                    {countByPrice(opt.val)}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Fragrance Family */}
          <div>
            <h4 className="font-serif text-base font-bold text-burgundy-dark pb-2 mb-3 border-b border-rose-border">
              {t('fragranceFamily')}
            </h4>
            <div className="space-y-2.5">
              {familyOptions.map((opt) => (
                <label
                  key={opt.val}
                  className="flex min-h-10 items-center justify-between gap-2 text-[13.5px] cursor-pointer text-ink-dark hover:text-burgundy-primary"
                >
                  <span className="min-w-0 flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="family"
                      checked={family === opt.val}
                      onChange={() => setFamily(opt.val)}
                      className="accent-burgundy-primary w-4 h-4 cursor-pointer"
                    />
                    {opt.label}
                  </span>
                  <span className="text-[11px] bg-rose-bg border border-rose-border text-ink-muted px-2 py-0.5 rounded-full">
                    {countByFam(opt.val)}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Dynamic Custom Filter Groups from Admin CMS */}
          {customGroups.map((grp) => {
            const activeVal = customSelected[grp.key] || 'all';
            const grpLabel = isAr ? grp.labelAr || grp.labelEn : grp.labelEn;
            const opts = [
              { val: 'all', label: isAr ? 'الكل' : 'All' },
              ...(grp.options || []).map((o) => ({
                val: o.val,
                label: isAr ? o.labelAr || o.labelEn : o.labelEn,
              })),
            ];
            return (
              <div key={grp.key} className="mt-7">
                <h4 className="font-serif text-base font-bold text-burgundy-dark pb-2 mb-3 border-b border-rose-border">
                  {grpLabel}
                </h4>
                <div className="space-y-2.5">
                  {opts.map((opt) => (
                    <label
                      key={opt.val}
                      className="flex min-h-10 items-center justify-between gap-2 text-[13.5px] cursor-pointer text-ink-dark hover:text-burgundy-primary"
                    >
                      <span className="min-w-0 flex items-center gap-2.5">
                        <input
                          type="radio"
                          name={`custom_${grp.key}`}
                          checked={activeVal === opt.val}
                          onChange={() =>
                            setCustomSelected((prev) => ({ ...prev, [grp.key]: opt.val }))
                          }
                          className="accent-burgundy-primary w-4 h-4 cursor-pointer"
                        />
                        {opt.label}
                      </span>
                      <span className="text-[11px] bg-rose-bg border border-rose-border text-ink-muted px-2 py-0.5 rounded-full">
                        {countByCustom(grp.key, opt.val)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="lg:hidden w-full mt-6 min-h-11 rounded-full bg-burgundy-primary text-white text-sm font-bold"
          >
            {`Show ${filteredProducts.length} results`}
          </button>
        </aside>

        {/* Right Grid Area */}
        <section>
          <div className="bg-white border border-rose-border rounded-xl px-5 py-4 mb-7 flex flex-wrap items-center justify-between gap-4 luxury-shadow-sm">
            <div className="text-sm font-semibold text-ink-dark">
              {t('showing')} <span className="text-burgundy-primary font-bold">{filteredProducts.length}</span>{' '}
              {t('of')} <span className="text-burgundy-primary font-bold">{products.length}</span> {t('fragrances')}
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search
                  size={15}
                  className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-ink-muted`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className={`w-full sm:w-52 ${
                    isAr ? 'pr-9 pl-4' : 'pl-9 pr-4'
                  } py-2 rounded-full border border-rose-border bg-rose-bg text-xs focus:bg-white focus:border-burgundy-primary outline-none transition`}
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span>{t('sort')}</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3.5 py-2 rounded-full border border-rose-border bg-rose-bg text-ink-dark font-medium focus:bg-white focus:border-burgundy-primary outline-none cursor-pointer"
                >
                  <option value="featured">{t('featured')}</option>
                  <option value="price-asc">{t('priceLowHigh')}</option>
                  <option value="price-desc">{t('priceHighLow')}</option>
                  <option value="rating-desc">{t('topRated')}</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white rounded-2xl p-5 border border-rose-border animate-pulse h-[390px]" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-rose-border py-16 px-6 text-center">
              <Search size={42} className="mx-auto text-burgundy-primary/50 mb-4" />
              <h3 className="font-serif text-2xl font-bold text-burgundy-dark mb-2">{t('noMatchTitle')}</h3>
              <p className="text-sm text-ink-muted max-w-md mx-auto mb-6">{t('noMatchDesc')}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burgundy-primary text-white text-sm font-semibold hover:bg-burgundy-dark transition"
              >
                <RotateCcw size={15} /> {t('resetAllFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductsPage;
