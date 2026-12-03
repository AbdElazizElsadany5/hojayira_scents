import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const LanguageContext = createContext(null);

export const DEFAULT_SITE_CONFIG = {
  siteInfo: {
    brandName: 'Hojayira',
    brandNameAr: 'هجيره',
    brandSub: 'SCENTS',
    brandSubAr: 'سنتس',
    brandAdminSub: 'SCENTS ADMIN',
    whatsappNumber: '+20 102 170 9254',
    whatsappUrl: 'https://wa.me/201021709254',
    secondaryPhone: '01021876304',
    contactEmail: 'concierge@hojayira-scents.com',
    instagramUrl: 'https://instagram.com/hojayira_scents',
    facebookUrl: 'https://facebook.com/HojayiraScents',
    freeShippingThreshold: 2000,
    shippingFee: 90,
    paymentBadges: ['VISA', 'MASTERCARD', 'INSTAPAY', 'CASH ON DELIVERY'],
  },
  homeMedia: {
    heroImage: '/images/hero_bottle_nobg.png',
    bannerImage: '/images/perfume-3.jpg',
    aboutImage: '/images/image.png',
  },
  homeCollections: [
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
  ],
  shopFilters: {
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
  },
  careContent: {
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
  },
  translations: { en: {}, ar: {} },
};

export const TRANSLATIONS = {
  en: {
    // Nav & Auth
    home: 'Home',
    shop: 'Shop',
    about: 'About',
    collections: 'Collections',
    contact: 'Contact',
    admin: 'Admin',
    signIn: 'Sign In',
    myAccount: 'My Account',
    logout: 'Logout',
    yourCart: 'Your Cart',
    // Hero
    heroTagline1: 'More Than a Fragrance,',
    heroTagline2: 'A Signature',
    heroDesc:
      'Immerse yourself in rare botanicals and exquisite essences curated for timeless distinction and captivating luxury.',
    shopCollection: 'Shop the Collection',
    exploreCollections: 'Explore Collections',
    // Trust bar
    freeShipping: 'Free Shipping',
    freeShippingSub: 'On Orders Over 2,000 EGP',
    premiumQuality: 'Premium Quality',
    premiumQualitySub: 'Luxury Fragrances',
    securePayment: 'Secure Payment',
    securePaymentSub: 'Safe & Encrypted',
    support247: '24/7 Support',
    support247Sub: 'Always Here for You',
    // Collections
    signatureCategories: 'Signature Categories',
    ourCollections: 'Our Collections',
    ourCollectionsSub: 'Discover our exclusive fragrance collections',
    viewAll: 'View All',
    colWomens: "Women's Perfumes",
    colWomensSub: 'Elegance in Every Spray',
    colSignature: 'Signature Bottles',
    colSignatureSub: 'Strength in Every Scent',
    colUnisex: 'Unisex & Pure Oils',
    colUnisexSub: 'For Every Personality',
    colSets: 'Luxury Sets',
    colSetsSub: 'The Perfect Gift',
    // Featured Fragrances on Home
    featuredTag: 'Curated Selection',
    featuredTitle: 'Featured Fragrances',
    featuredSub: 'Our most coveted artisanal creations and signature best-sellers',
    // Banner
    limitedReserves: 'Limited Artisanal Reserves',
    timelessTitle1: 'A Timeless Scent',
    timelessTitle2: 'For Unforgettable Moments',
    timelessDesc:
      'Hand-poured luxury extracts and exclusive gift coffrets delivered straight to your doorstep across Egypt.',
    shopNow: 'Shop Now',
    // Why choose
    whyChoose: 'Why Choose Hojayira?',
    why1Title: 'Luxury Quality',
    why1Desc: 'Masterfully crafted using world-renowned oils and rare botanicals.',
    why2Title: 'Elegant Packaging',
    why2Desc: 'Velvet keepsake coffrets and heavyweight crystal glass vessels.',
    why3Title: 'Long-Lasting Scent',
    why3Desc: 'Concentrated Extrait & EDP formulas radiating for over 18 hours.',
    why4Title: 'Exceptional Support',
    why4Desc: 'Bespoke consultations and instant WhatsApp & Telegram order tracking.',
    // About
    heritageTag: 'Our Heritage & Craft',
    aboutTitle: 'About Hojayira — A Journey of Elegance & Passion',
    aboutP1:
      "Hojayira Scents was born from a simple belief: that fragrance is more than just a scent — it's a feeling, a memory, and an indelible part of who you are.",
    aboutP2:
      "We craft luxurious perfumes with the world's finest ingredients, blending time-honored artisanal perfumery with modern elegance.",
    pureIngredients: 'Pure Ingredients',
    pureIngredientsDesc: 'Sustainably harvested botanicals without harsh synthetics.',
    bespokeGifting: 'Bespoke Gifting',
    bespokeGiftingDesc: 'Signature keepsake boxes ready for every special occasion.',
    // Contact
    getInTouch: 'Get in Touch',
    contactTitle: 'Contact Our Concierge',
    contactSub: 'Have an inquiry or seek a bespoke fragrance consultation? Our consultants reply instantly.',
    fullName: 'Full Name',
    emailAddress: 'Email Address',
    subject: 'Subject',
    message: 'Message',
    sendMessage: 'Send Message',
    sending: 'Sending...',
    boutiqueTitle: 'Hojayira Flagship Boutique',
    boutiqueSub: 'Experience our entire library of scents in an opulent, private fragrance lounge.',
    boutiqueAddressLabel: 'Boutique Address',
    boutiqueAddress: '74 El-Thawra Avenue, Heliopolis, Cairo, Egypt',
    conciergePhoneLabel: 'Private Concierge & WhatsApp',
    clientRelationsLabel: 'Client Relations',
    // Stay updated
    stayUpdated: 'Stay Updated',
    stayUpdatedSub: 'Get the latest limited-edition launches, seasonal offers, and new collections.',
    emailPlaceholder: 'Your Email Address',
    subscribe: 'Subscribe',
    // Products & Shop
    shopBannerTitle: 'Our Fragrance Collection',
    shopBannerSub: 'Discover your signature scent crafted with timeless distinction',
    filters: 'Filters',
    resetAll: 'Reset All',
    categories: 'Categories',
    allFragrances: 'All Fragrances',
    womensPerfumes: "Women's Perfumes",
    luxurySetsDecants: 'Luxury Sets & Decants',
    unisexPureOils: 'Unisex & Pure Oils',
    priceRangeEGP: 'Price Range (EGP)',
    allPrices: 'All Prices',
    under1500: 'Under 1,500 EGP',
    range1500_3000: '1,500 — 3,000 EGP',
    above3000: 'Above 3,000 EGP',
    fragranceFamily: 'Fragrance Family',
    allFamilies: 'All Families',
    floralRose: 'Floral & Rose',
    sweetGourmand: 'Sweet & Gourmand',
    orientalAmber: 'Oriental Amber & Oud',
    showing: 'Showing',
    of: 'of',
    fragrances: 'Fragrances',
    searchPlaceholder: 'Search fragrance...',
    sort: 'Sort:',
    featured: 'Featured',
    priceLowHigh: 'Price: Low to High',
    priceHighLow: 'Price: High to Low',
    topRated: 'Top Rated',
    noMatchTitle: 'No Fragrances Match',
    noMatchDesc: 'No creations match your current filters. Adjust your selection or reset to explore all perfumes.',
    resetAllFilters: 'Reset All Filters',
    // Product Card & Details
    addToBag: 'Add to Bag',
    outOfStock: 'Out of Stock',
    viewDetails: 'View Details',
    reviews: 'Reviews',
    artisanalEdition: 'Hojayira Artisanal Edition',
    inStock: 'In Stock',
    left: 'left',
    verifiedReviews: 'Verified Reviews',
    buyNow: 'Buy Now',
    easyReturns: 'Easy Returns',
    easyReturnsSub: '14-Day Guarantee',
    secureSub: '100% Authentic',
    olfactoryArch: 'Olfactory Architecture',
    topNotes: 'Top Notes',
    heartNotes: 'Heart Notes',
    baseNotes: 'Base Notes',
    // Cart & Checkout
    yourFragranceBag: 'Your Fragrance Bag',
    curatedItems: 'curated item(s)',
    unlockedFreeShip: 'Unlocked Complimentary Insured Express Delivery!',
    addMoreForFree: 'for Free Express Shipping',
    addPrefix: 'Add',
    bagEmpty: 'Your Bag is Empty',
    bagEmptySub: 'Explore our signature artisanal fragrances and exclusive gift boxes to craft your collection.',
    exploreCollection: 'Explore Collection',
    subtotal: 'Subtotal',
    shippingCairoEgypt: 'Shipping (Cairo & Egypt)',
    freeLabel: 'Complimentary (Free)',
    total: 'Total',
    viewFullCart: 'View Full Cart',
    checkout: 'Checkout',
    continueShopping: 'Continue Shopping',
    proceedCheckout: 'Proceed to Checkout',
    productCol: 'Product',
    priceCol: 'Price',
    qtyCol: 'Quantity',
    totalCol: 'Total',
    removeCol: 'Remove',
    // Checkout
    boutiqueCheckout: 'Boutique Checkout',
    completeOrder: 'Complete Your Fragrance Order',
    deliveryDetails: '1. Delivery Details',
    phoneNum: 'Phone Number',
    cityLabel: 'Governorate / City',
    streetAddress: 'Street Address & Apartment',
    giftNotes: 'Gift Wrap / Concierge Notes',
    paymentMethod: '2. Payment Method',
    cod: 'Cash on Delivery',
    codSub: 'Pay courier on arrival',
    card: 'Credit / Debit Card',
    cardSub: 'Visa / Mastercard',
    instapay: 'Instapay / Wallet',
    instapaySub: 'Instant EGP transfer',
    orderSummary: 'Order Summary',
    expressDelivery: 'Express Delivery',
    totalPayable: 'Total Payable',
    placeOrder: 'Place Luxury Order',
    confirmingOrder: 'Confirming Order...',
    orderConfirmed: 'Order Confirmed',
    thankYou: 'Thank You,',
    orderNumber: 'Order Number',
    deliveryAddress: 'Delivery Address',
    viewInProfile: 'View Order in Profile',
    // Footer
    footerTagline: 'Collection of Luxury Fragrances',
    explore: 'Explore',
    customerCare: 'Customer Care',
    shippingPolicy: 'Shipping Policy',
    returnRefund: 'Return & Refund',
    trackOrder: 'Track Order',
    faqSupport: 'FAQ & Support',
    rightsReserved: '© 2026 Hojayira Scents. All rights reserved.',
  },
  ar: {
    // Nav & Auth
    home: 'الرئيسية',
    shop: 'المتجر',
    about: 'من نحن',
    collections: 'المجموعات',
    contact: 'تواصل معنا',
    admin: 'الإدارة',
    signIn: 'تسجيل الدخول',
    myAccount: 'حسابي',
    logout: 'تسجيل الخروج',
    yourCart: 'سلة التسوق',
    // Hero
    heroTagline1: 'أكثر من مجرد عطر،',
    heroTagline2: 'إنه بصمتك الخاصة',
    heroDesc:
      'انغمسي في أرقى الزيوت العطرية والنباتات النادرة المصممة لتمنحكِ حضوراً استثنائياً وفخامة لا تُنسى.',
    shopCollection: 'تسوق المجموعة',
    exploreCollections: 'اكتشف المجموعات',
    // Trust bar
    freeShipping: 'شحن مجاني',
    freeShippingSub: 'للطلبات فوق 2,000 ج.م',
    premiumQuality: 'جودة فاخرة',
    premiumQualitySub: 'عطور أصلية فائقة الثبات',
    securePayment: 'دفع آمن',
    securePaymentSub: 'تشفير وحماية كاملة',
    support247: 'دعم متواصل',
    support247Sub: 'في خدمتك دائماً',
    // Collections
    signatureCategories: 'تصنيفاتنا المميزة',
    ourCollections: 'مجموعاتنا المختارة',
    ourCollectionsSub: 'اكتشفي تشكيلتنا الحصرية من العطور الفاخرة',
    viewAll: 'عرض الكل',
    colWomens: 'عطور نسائية',
    colWomensSub: 'أناقة في كل رشة',
    colSignature: 'الزجاجات المميزة',
    colSignatureSub: 'فخامة وثبات استثنائي',
    colUnisex: 'للجنسين والدهن النقي',
    colUnisexSub: 'لكل شخصية متفردة',
    colSets: 'مجموعات الهدايا',
    colSetsSub: 'الهدية المثالية لمن تحب',
    // Featured Fragrances on Home
    featuredTag: 'إصدارات مختارة',
    featuredTitle: 'العطور المميزة',
    featuredSub: 'أكثر عطورنا طلباً وفخامة من تشكيلتنا الحصرية',
    // Banner
    limitedReserves: 'إصدارات حرفية محدودة',
    timelessTitle1: 'عبق خالد',
    timelessTitle2: 'للحظات لا تُنسى',
    timelessDesc:
      'خلاصات عطرية فاخرة وبوكسات هدايا حصرية تصلكِ أينما كنتِ في جميع محافظات مصر.',
    shopNow: 'تسوق الآن',
    // Why choose
    whyChoose: 'لماذا تختار هجيره؟',
    why1Title: 'جودة استثنائية',
    why1Desc: 'تركيبة احترافية من أرقى الزيوت العطرية العالمية والمستخلصات الطبيعية.',
    why2Title: 'تغليف فاخر',
    why2Desc: 'صناديق مخملية تذكارية وزجاجات كريستال فاخرة بلمسات ذهبية.',
    why3Title: 'ثبات يدوم طويلاً',
    why3Desc: 'تركيز عالٍ من Extrait & EDP يدوم فوحانه لأكثر من 18 ساعة.',
    why4Title: 'خدمة عملاء راقية',
    why4Desc: 'استشارات عطرية خاصة ومتابعة فورية لطلبك عبر واتساب وتليجرام.',
    // About
    heritageTag: 'تراثنا وحرفيتنا',
    aboutTitle: 'عن هجيره — رحلة من الأناقة والشغف',
    aboutP1:
      'وُلدت هجيره سنتس من إيمان بسيط: أن العطر ليس مجرد رائحة — بل هو إحساس وذكرى وجزء لا يُمحى من هويتك.',
    aboutP2:
      'نصنع عطورنا الفاخرة من أنقى المكونات العالمية، لنمزج بين فن العطور الأصيل والأناقة العصرية الراقية.',
    pureIngredients: 'مكونات نقية',
    pureIngredientsDesc: 'نباتات مختارة بعناية دون أي مواد صناعية قاسية.',
    bespokeGifting: 'هدايا مخصصة',
    bespokeGiftingDesc: 'بوكسات هدايا فاخرة جاهزة لكل مناسبة سعيدة.',
    // Contact
    getInTouch: 'تواصل معنا',
    contactTitle: 'تحدث مع مستشار العطور',
    contactSub: 'هل لديكِ استفسار أو طلب بوكس هدايا خاص؟ مستشارونا جاهزون للرد عليكِ فوراً.',
    fullName: 'الاسم الكامل',
    emailAddress: 'البريد الإلكتروني',
    subject: 'الموضوع',
    message: 'الرسالة',
    sendMessage: 'إرسال الرسالة',
    sending: 'جاري الإرسال...',
    boutiqueTitle: 'بوتيك هجيره الرئيسي',
    boutiqueSub: 'استمتعي بتجربة مجموعتنا الكاملة في صالة العطور الخاصة بنا.',
    boutiqueAddressLabel: 'عنوان البوتيك',
    boutiqueAddress: '74 شارع الثورة، مصر الجديدة، القاهرة، مصر',
    conciergePhoneLabel: 'الخط الساخن وواتساب',
    clientRelationsLabel: 'خدمة العملاء',
    // Stay updated
    stayUpdated: 'اشترك ليصلك الجديد',
    stayUpdatedSub: 'احصل على أحدث الإصدارات المحدودة والعروض الموسمية والمجموعات الجديدة.',
    emailPlaceholder: 'بريدك الإلكتروني',
    subscribe: 'اشتراك',
    // Products & Shop
    shopBannerTitle: 'مجموعة عطورنا',
    shopBannerSub: 'اختاري عطركِ المميز المصنوع بفخامة لا مثيل لها',
    filters: 'تصفية النتائج',
    resetAll: 'إعادة ضبط',
    categories: 'الأقسام',
    allFragrances: 'جميع العطور',
    womensPerfumes: 'عطور نسائية',
    luxurySetsDecants: 'مجموعات الهدايا والديكانت',
    unisexPureOils: 'للجنسين والدهن النقي',
    priceRangeEGP: 'نطاق السعر (ج.م)',
    allPrices: 'كل الأسعار',
    under1500: 'أقل من 1,500 ج.م',
    range1500_3000: '1,500 — 3,000 ج.م',
    above3000: 'أكثر من 3,000 ج.م',
    fragranceFamily: 'العائلة العطرية',
    allFamilies: 'كل العائلات',
    floralRose: 'زهور وورد',
    sweetGourmand: 'سويت وفانيليا',
    orientalAmber: 'عنبر شرقي وعود',
    showing: 'عرض',
    of: 'من أصل',
    fragrances: 'عطر',
    searchPlaceholder: 'ابحث عن عطر...',
    sort: 'ترتيب:',
    featured: 'المميزة',
    priceLowHigh: 'السعر: من الأقل للأعلى',
    priceHighLow: 'السعر: من الأعلى للأقل',
    topRated: 'الأعلى تقييماً',
    noMatchTitle: 'لا توجد عطور مطابقة',
    noMatchDesc: 'لا توجد نتائج تطابق الفلاتر الحالية. يمكنك تعديل اختياراتك أو إعادة الضبط.',
    resetAllFilters: 'عرض جميع العطور',
    // Product Card & Details
    addToBag: 'أضف للسلة',
    outOfStock: 'نفذت الكمية',
    viewDetails: 'التفاصيل',
    reviews: 'تقييم',
    artisanalEdition: 'إصدار هجيره الحرفي',
    inStock: 'متوفر',
    left: 'متبقي',
    verifiedReviews: 'تقييم موثق',
    buyNow: 'اطلب الآن',
    easyReturns: 'استرجاع سهل',
    easyReturnsSub: 'ضمان 14 يوماً',
    secureSub: 'أصلي 100%',
    olfactoryArch: 'الهرم العطري',
    topNotes: 'مقدمة العطر',
    heartNotes: 'قلب العطر',
    baseNotes: 'قاعدة العطر',
    // Cart & Checkout
    yourFragranceBag: 'سلة عطورك',
    curatedItems: 'منتج مختار',
    unlockedFreeShip: 'تم تفعيل الشحن السريع المجاني لطلبك!',
    addMoreForFree: 'إضافية للحصول على شحن مجاني',
    addPrefix: 'أضف',
    bagEmpty: 'سلتك فارغة حالياً',
    bagEmptySub: 'تصفح مجموعتنا الفاخرة من العطور وبوكسات الهدايا لبدء طلبك.',
    exploreCollection: 'تصفح العطور',
    subtotal: 'المجموع الفرعي',
    shippingCairoEgypt: 'الشحن (القاهرة والمحافظات)',
    freeLabel: 'مجاني',
    total: 'الإجمالي',
    viewFullCart: 'عرض السلة كاملة',
    checkout: 'إتمام الطلب',
    continueShopping: 'متابعة التسوق',
    proceedCheckout: 'إتمام الشراء',
    productCol: 'المنتج',
    priceCol: 'السعر',
    qtyCol: 'الكمية',
    totalCol: 'الإجمالي',
    removeCol: 'حذف',
    // Checkout
    boutiqueCheckout: 'إتمام الطلب',
    completeOrder: 'أكمل طلبك الفاخر',
    deliveryDetails: '1. بيانات التوصيل',
    phoneNum: 'رقم الهاتف',
    cityLabel: 'المحافظة / المدينة',
    streetAddress: 'العنوان بالتفصيل',
    giftNotes: 'ملاحظات التغليف أو التوصيل',
    paymentMethod: '2. وسيلة الدفع',
    cod: 'الدفع عند الاستلام',
    codSub: 'ادفع للمندوب عند الوصول',
    card: 'بطاقة بنكية',
    cardSub: 'Visa / Mastercard',
    instapay: 'إنستاباي / محفظة',
    instapaySub: 'تحويل فوري بالجنيه المصري',
    orderSummary: 'ملخص الطلب',
    expressDelivery: 'التوصيل السريع',
    totalPayable: 'الإجمالي المطلوب',
    placeOrder: 'تأكيد الطلب الآن',
    confirmingOrder: 'جاري تأكيد الطلب...',
    orderConfirmed: 'تم تأكيد طلبك بنجاح',
    thankYou: 'شكراً لك،',
    orderNumber: 'رقم الطلب',
    deliveryAddress: 'عنوان التوصيل',
    viewInProfile: 'متابعة الطلب في حسابي',
    // Footer
    footerTagline: 'تشكيلة العطور الفاخرة',
    explore: 'استكشف',
    customerCare: 'خدمة العملاء',
    shippingPolicy: 'سياسة الشحن',
    returnRefund: 'الاستبدال والاسترجاع',
    trackOrder: 'تتبع الطلب',
    faqSupport: 'الأسئلة الشائعة',
    rightsReserved: '© 2026 هجيره سنتس. جميع الحقوق محفوظة.',
  },
};

function mergeSiteData(incoming) {
  if (!incoming || typeof incoming !== 'object') return DEFAULT_SITE_CONFIG;
  return {
    siteInfo: { ...DEFAULT_SITE_CONFIG.siteInfo, ...(incoming.siteInfo || {}) },
    homeMedia: { ...DEFAULT_SITE_CONFIG.homeMedia, ...(incoming.homeMedia || {}) },
    homeCollections:
      Array.isArray(incoming.homeCollections) && incoming.homeCollections.length
        ? incoming.homeCollections
        : DEFAULT_SITE_CONFIG.homeCollections,
    shopFilters: {
      categories:
        Array.isArray(incoming.shopFilters?.categories) && incoming.shopFilters.categories.length
          ? incoming.shopFilters.categories
          : DEFAULT_SITE_CONFIG.shopFilters.categories,
      families:
        Array.isArray(incoming.shopFilters?.families) && incoming.shopFilters.families.length
          ? incoming.shopFilters.families
          : DEFAULT_SITE_CONFIG.shopFilters.families,
      priceRanges:
        Array.isArray(incoming.shopFilters?.priceRanges) && incoming.shopFilters.priceRanges.length
          ? incoming.shopFilters.priceRanges
          : DEFAULT_SITE_CONFIG.shopFilters.priceRanges,
      customGroups: Array.isArray(incoming.shopFilters?.customGroups)
        ? incoming.shopFilters.customGroups
        : DEFAULT_SITE_CONFIG.shopFilters.customGroups,
    },
    careContent: {
      ...DEFAULT_SITE_CONFIG.careContent,
      ...(incoming.careContent || {}),
      faqItems:
        Array.isArray(incoming.careContent?.faqItems) && incoming.careContent.faqItems.length
          ? incoming.careContent.faqItems
          : DEFAULT_SITE_CONFIG.careContent.faqItems,
    },
    translations: {
      en: { ...(incoming.translations?.en || {}) },
      ar: { ...(incoming.translations?.ar || {}) },
    },
  };
}

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('hojayira_lang') || 'en');
  const [siteConfig, setSiteConfig] = useState(() => {
    try {
      const cached = localStorage.getItem('hojayira_site_config');
      return cached ? mergeSiteData(JSON.parse(cached)) : DEFAULT_SITE_CONFIG;
    } catch {
      return DEFAULT_SITE_CONFIG;
    }
  });

  const applySiteConfig = useCallback((nextRaw) => {
    const merged = mergeSiteData(nextRaw);
    setSiteConfig(merged);
    try {
      localStorage.setItem('hojayira_site_config', JSON.stringify(merged));
    } catch {
      // ignore storage quota errors
    }
    return merged;
  }, []);

  const refreshSiteConfig = useCallback(async () => {
    try {
      const { data } = await api.get('/site');
      return applySiteConfig(data);
    } catch {
      return null;
    }
  }, [applySiteConfig]);

  useEffect(() => {
    refreshSiteConfig();
  }, [refreshSiteConfig]);

  useEffect(() => {
    localStorage.setItem('hojayira_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const isArabic = lang === 'ar';
    const brand = isArabic
      ? siteConfig?.siteInfo?.brandNameAr || 'هجيره'
      : siteConfig?.siteInfo?.brandName || 'Hojayira';
    const sub = isArabic
      ? siteConfig?.siteInfo?.brandSubAr || 'سنتس'
      : siteConfig?.siteInfo?.brandSub || 'SCENTS';
    document.title = isArabic ? `${brand} ${sub} | عطور فاخرة` : `${brand} ${sub} | Luxury Fragrances`;
  }, [
    lang,
    siteConfig?.siteInfo?.brandName,
    siteConfig?.siteInfo?.brandNameAr,
    siteConfig?.siteInfo?.brandSub,
    siteConfig?.siteInfo?.brandSubAr,
  ]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const t = (key) => {
    const override = siteConfig?.translations?.[lang]?.[key];
    if (override !== undefined && override !== '') return override;
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLanguage,
        t,
        isAr: lang === 'ar',
        siteConfig,
        refreshSiteConfig,
        applySiteConfig,
        defaultTranslations: TRANSLATIONS,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
