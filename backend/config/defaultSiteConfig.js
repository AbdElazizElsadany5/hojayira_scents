const DEFAULT_SITE_INFO = {
  brandName: 'Hojayira',
  brandNameAr: 'هجيره',
  brandSub: 'SCENTS',
  brandSubAr: 'سنتس',
  brandAdminSub: 'SCENTS ADMIN',
  whatsappNumber: '+20 102 170 9254',
  whatsappUrl: 'https://wa.me/201021709254',
  secondaryPhone: '01021876304',
  instapayNumber: '',
  vodafoneCashNumber: '',
  contactEmail: 'concierge@hojayira-scents.com',
  instagramUrl: 'https://instagram.com/hojayira_scents',
  facebookUrl: 'https://facebook.com/HojayiraScents',
  freeShippingThreshold: 2000,
  shippingFee: 90,
  paymentBadges: ['VISA', 'MASTERCARD', 'INSTAPAY', 'CASH ON DELIVERY'],
};

const DEFAULT_HOME_MEDIA = {
  heroImage: '/images/hero_bottle_nobg.png',
  bannerImage: '/images/perfume-3.jpg',
  aboutImage: '/images/image.png',
};

const DEFAULT_HOME_COLLECTIONS = [
  {
    id: 'womens',
    titleEn: "Women's Perfumes",
    titleAr: 'عطور نسائية',
    subtitleEn: 'Elegance in Every Spray',
    subtitleAr: 'أناقة في كل رشة',
    image: '/images/hero_perfume_burgundy.jpg',
    link: '/products?category=womens',
  },
  {
    id: 'signature',
    titleEn: 'Signature Bottles',
    titleAr: 'الزجاجات المميزة',
    subtitleEn: 'Strength in Every Scent',
    subtitleAr: 'فخامة وثبات استثنائي',
    image: '/images/perfume-5.jpg',
    link: '/products?category=all',
  },
  {
    id: 'unisex',
    titleEn: 'Unisex & Pure Oils',
    titleAr: 'للجنسين والدهن النقي',
    subtitleEn: 'For Every Personality',
    subtitleAr: 'لكل شخصية متفردة',
    image: '/images/perfume-1.jpg',
    link: '/products?category=unisex',
  },
  {
    id: 'sets',
    titleEn: 'Luxury Sets',
    titleAr: 'مجموعات الهدايا',
    subtitleEn: 'The Perfect Gift',
    subtitleAr: 'الهدية المثالية لمن تحب',
    image: '/images/perfume-2.jpg',
    link: '/products?category=sets',
  },
];

const DEFAULT_SHOP_FILTERS = {
  categories: [
    { val: 'womens', labelEn: "Women's Perfumes", labelAr: 'عطور نسائية' },
    { val: 'sets', labelEn: 'Luxury Sets & Decants', labelAr: 'مجموعات الهدايا والديكانت' },
    { val: 'unisex', labelEn: 'Unisex & Pure Oils', labelAr: 'للجنسين والدهن النقي' },
  ],
  families: [
    { val: 'floral', labelEn: 'Floral & Rose', labelAr: 'زهور وورد' },
    { val: 'sweet', labelEn: 'Sweet & Gourmand', labelAr: 'سويت وفانيليا' },
    { val: 'oriental', labelEn: 'Oriental Amber & Oud', labelAr: 'عنبر شرقي وعود' },
  ],
  priceRanges: [
    { val: 'under-1500', labelEn: 'Under 1,500 EGP', labelAr: 'أقل من 1,500 ج.م', min: 0, max: 1499 },
    { val: '1500-3000', labelEn: '1,500 — 3,000 EGP', labelAr: '1,500 — 3,000 ج.م', min: 1500, max: 3000 },
    { val: 'above-3000', labelEn: 'Above 3,000 EGP', labelAr: 'أكثر من 3,000 ج.م', min: 3001, max: null },
  ],
  customGroups: [],
};

const DEFAULT_CARE_CONTENT = {
  shippingTitleEn: 'White Glove Fragrance Delivery',
  shippingTitleAr: 'توصيل فاخر وآمن للعطور',
  shippingIntroEn:
    'Every bottle from Hojayira Scents is nestled in shock-absorbent thermal velvet wrapping to shield rare oils from temperature shifts during transit.',
  shippingIntroAr:
    'كل زجاجة من هجيره سنتس تُغلف بعناية في عبوات مخملية عازلة للصدمات والحرارة لحماية الزيوت العطرية أثناء الشحن.',
  shippingLinesEn:
    'Cairo & Giza: Next-day express delivery (within 24 hours).\nAlexandria & Delta: 2–3 business days.\nUpper Egypt & Coast: 3–4 business days.',
  shippingLinesAr:
    'القاهرة والجيزة: توصيل سريع في اليوم التالي (خلال 24 ساعة).\nالإسكندرية والدلتا: من 2 إلى 3 أيام عمل.\nالصعيد والسواحل: من 3 إلى 4 أيام عمل.',
  returnsTitleEn: '14-Day Boutique Guarantee',
  returnsTitleAr: 'ضمان البوتيك لمدة 14 يوماً',
  returnsIntroEn:
    'We stand behind the authenticity and prestige of our formulations. If you are not completely enchanted with your selection, we offer a hassle-free exchange or full refund within 14 days of receipt.',
  returnsIntroAr:
    'نضمن أصالة وجودة جميع تركيباتنا العطرية. إذا لم تكن راضياً تماماً عن اختيارك، نتيح الاستبدال أو الاسترجاع الكامل خلال 14 يوماً من الاستلام.',
  returnsLinesEn:
    'Items must remain in original luxury packaging with seal unbroken.\nDiscovery sets and decant sample vials are eligible for exchange if damaged in transit.\nRefunds are processed within 3–5 business days.',
  returnsLinesAr:
    'يجب أن تكون المنتجات في عبوتها الفاخرة الأصلية وبختمها السليم.\nمجموعات التجربة والديكانت قابلة للاستبدال في حالة التلف أثناء الشحن.\nتتم معالجة المبالغ المستردة خلال 3–5 أيام عمل.',
  privacyTitleEn: 'Client Confidentiality & Privacy',
  privacyTitleAr: 'سرية وخصوصية العملاء',
  privacyBodyEn:
    'At Hojayira Scents, client privacy is sacred. Your contact details and order history are securely stored and never shared with external third parties.',
  privacyBodyAr:
    'في هجيره سنتس، خصوصية عملائنا أولوية قصوى. يتم حفظ بيانات التواصل وسجل الطلبات بأمان تام ولا تتم مشاركتها مع أي طرف ثالث.',
  faqItems: [
    {
      qEn: 'Are your perfumes original and authentic?',
      qAr: 'هل العطور أصلية ومضمونة؟',
      aEn: 'Yes. We source verified authentic concentrates and designer flacons directly, hand-inspected by perfumer Hojayira Ibrahim.',
      aAr: 'نعم، نوفر خلاصات عطرية أصلية وزجاجات فاخرة مفحوصة بعناية وتحت إشراف مباشر.',
    },
    {
      qEn: 'How long does the fragrance last?',
      qAr: 'كم يدوم ثبات العطر؟',
      aEn: 'Our formulations have an oil concentration of 25%–35% (Extrait & Eau de Parfum), ensuring a projection of 8–14 hours on skin.',
      aAr: 'تتميز تركيباتنا بتركيز زيت عطري من 25% إلى 35% (Extrait & EDP) مما يمنحك ثباتاً وفوحاناً من 8 إلى 18 ساعة.',
    },
    {
      qEn: 'Can I create a bespoke gift box?',
      qAr: 'هل يمكنني تجهيز بوكس هدايا مخصص؟',
      aEn: 'Absolutely! Message us on WhatsApp or write your preferences in the order notes during checkout.',
      aAr: 'بالتأكيد! راسلنا على واتساب أو اكتب طلبك الخاص في ملاحظات التوصيل عند إتمام الطلب.',
    },
  ],
};

function mergePublicSiteConfig(settingDoc) {
  const doc = settingDoc?.toObject ? settingDoc.toObject() : settingDoc || {};
  return {
    siteInfo: {
      ...DEFAULT_SITE_INFO,
      ...(doc.siteInfo || {}),
      paymentBadges:
        Array.isArray(doc.siteInfo?.paymentBadges) && doc.siteInfo.paymentBadges.length
          ? doc.siteInfo.paymentBadges
          : DEFAULT_SITE_INFO.paymentBadges,
    },
    homeMedia: {
      ...DEFAULT_HOME_MEDIA,
      ...(doc.homeMedia || {}),
    },
    homeCollections:
      Array.isArray(doc.homeCollections) && doc.homeCollections.length
        ? doc.homeCollections
        : DEFAULT_HOME_COLLECTIONS,
    shopFilters: {
      categories:
        Array.isArray(doc.shopFilters?.categories) && doc.shopFilters.categories.length
          ? doc.shopFilters.categories
          : DEFAULT_SHOP_FILTERS.categories,
      families:
        Array.isArray(doc.shopFilters?.families) && doc.shopFilters.families.length
          ? doc.shopFilters.families
          : DEFAULT_SHOP_FILTERS.families,
      priceRanges:
        Array.isArray(doc.shopFilters?.priceRanges) && doc.shopFilters.priceRanges.length
          ? doc.shopFilters.priceRanges
          : DEFAULT_SHOP_FILTERS.priceRanges,
      customGroups: Array.isArray(doc.shopFilters?.customGroups)
        ? doc.shopFilters.customGroups
        : DEFAULT_SHOP_FILTERS.customGroups,
    },
    careContent: {
      ...DEFAULT_CARE_CONTENT,
      ...(doc.careContent || {}),
      faqItems:
        Array.isArray(doc.careContent?.faqItems) && doc.careContent.faqItems.length
          ? doc.careContent.faqItems
          : DEFAULT_CARE_CONTENT.faqItems,
    },
    translations: {
      en: { ...(doc.translations?.en || {}) },
      ar: { ...(doc.translations?.ar || {}) },
    },
  };
}

module.exports = {
  DEFAULT_SITE_INFO,
  DEFAULT_HOME_MEDIA,
  DEFAULT_HOME_COLLECTIONS,
  DEFAULT_SHOP_FILTERS,
  DEFAULT_CARE_CONTENT,
  mergePublicSiteConfig,
};
