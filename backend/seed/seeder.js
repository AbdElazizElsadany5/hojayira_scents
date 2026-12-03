const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const initialProducts = [
  {
    legacyId: 1,
    name: 'Royal Bloom (Hojayira Signature)',
    badge: 'Best Seller',
    category: ['womens'],
    family: 'floral',
    price: 2450,
    oldPrice: 2900,
    rating: 4.8,
    numReviews: 128,
    stock: 32,
    image: '/images/hero_perfume_burgundy.jpg',
    gallery: ['/images/hero_perfume_burgundy.jpg', '/images/perfume-2.jpg', '/images/perfume-3.jpg', '/images/perfume-4.jpg'],
    desc: 'A luxurious floral fragrance with notes of hand-harvested Turkish rose absolute, intoxicating Sambac jasmine, and Madagascar bourbon vanilla, designed for the modern connoisseur of fine scents.',
    notes: {
      top: 'Italian Bergamot & Pink Peppercorn',
      heart: 'Turkish Damask Rose & Jasmine',
      base: 'Madagascar Bourbon Vanilla & Amber',
    },
    isFeatured: true,
  },
  {
    legacyId: 2,
    name: 'Hojayira VIP Luxury Gift Box',
    badge: 'Exclusive Set',
    category: ['sets', 'unisex'],
    family: 'oriental',
    price: 3850,
    oldPrice: 4500,
    rating: 5.0,
    numReviews: 98,
    stock: 15,
    image: '/images/perfume-2.jpg',
    gallery: ['/images/perfume-2.jpg', '/images/hero_perfume_burgundy.jpg', '/images/perfume-5.jpg'],
    desc: 'Complete curated luxury collection presented in a bespoke Hojayira keepsake box. Includes full-size and travel editions of Valentino Donna Born in Roma, Billie Eilish Gold, Gucci Flora, Versace Bright Crystal, Very Sexy, and Yara Lattafa.',
    notes: {
      top: 'Blackcurrant, Yuzu & Saffron',
      heart: 'Jasmine Grandiflorum & Golden Amber',
      base: 'Bourbon Vanilla, Cashmere & Musk',
    },
    isFeatured: true,
  },
  {
    legacyId: 3,
    name: 'Kayali & Yara Sweet Gourmand Trio',
    badge: 'Sweet Gourmand',
    category: ['womens', 'sets'],
    family: 'sweet',
    price: 3200,
    oldPrice: 3750,
    rating: 4.9,
    numReviews: 86,
    stock: 20,
    image: '/images/perfume-3.jpg',
    gallery: ['/images/perfume-3.jpg', '/images/perfume-4.jpg', '/images/perfume-6.jpg'],
    desc: 'An enchanting trio celebrating irresistible gourmand sweetness: Kayali Vanilla Candy Rock Sugar | 42, Yara Lattafa with creamy heliotrope and tropical fruits, and Chanel Chance Eau Tendre with sparkling quince.',
    notes: {
      top: 'Candied Pear, Heliotrope & Quince',
      heart: 'Bubblegum Accord, Orchid & White Jasmine',
      base: 'Rock Sugar, Sandalwood & Tonka Bean',
    },
    isFeatured: true,
  },
  {
    legacyId: 4,
    name: 'Viktor & Rolf Bonbon EDP',
    badge: 'Haute Couture',
    category: ['womens'],
    family: 'sweet',
    price: 2850,
    oldPrice: 3400,
    rating: 4.7,
    numReviews: 62,
    stock: 18,
    image: '/images/perfume-4.jpg',
    gallery: ['/images/perfume-4.jpg', '/images/perfume-6.jpg', '/images/perfume-3.jpg'],
    desc: 'The iconic pink glass bow bottle. A confectionary couture creation blending succulent candied mandarin, crisp peach, orange blossom, and a lavish cascade of warm liquid caramel.',
    notes: {
      top: 'Mandarin Orange & Sweet Peach',
      heart: 'Warm Liquid Caramel & Orange Blossom',
      base: 'Guaiac Wood, Cedar & Sandalwood',
    },
    isFeatured: true,
  },
  {
    legacyId: 5,
    name: 'Kayali Lovefest Burning Cherry 48',
    badge: 'Signature',
    category: ['womens', 'unisex'],
    family: 'oriental',
    price: 2750,
    oldPrice: 3250,
    rating: 4.9,
    numReviews: 74,
    stock: 22,
    image: '/images/perfume-5.jpg',
    gallery: ['/images/perfume-5.jpg', '/images/hero_perfume_burgundy.jpg'],
    desc: 'A mesmerizing celebration of luscious burning black cherries, raspberries, praline, and smoky Indonesian patchouli housed in a diamond-faceted crystal flacon.',
    notes: {
      top: 'Burning Cherry & Wild Raspberry',
      heart: 'Praline, Damascena Rose & Heliotrope',
      base: 'Palo Santo, Patchouli & Guaiac Wood',
    },
    isFeatured: false,
  },
  {
    legacyId: 6,
    name: 'Bonbon Pocket Decant Set (4x 10ml)',
    badge: 'Travel Set',
    category: ['sets'],
    family: 'sweet',
    price: 950,
    oldPrice: 1200,
    rating: 4.8,
    numReviews: 112,
    stock: 40,
    image: '/images/perfume-6.jpg',
    gallery: ['/images/perfume-6.jpg', '/images/perfume-4.jpg'],
    desc: 'Travel in pure indulgence with 4x 10ml pocket atomizer vials of Viktor & Rolf Bonbon on an artisanal cloud tray, filled with high-concentration fragrance for seamless handbag reapplication.',
    notes: {
      top: 'Candied Mandarin & Bergamot',
      heart: 'Rich Caramel & Jasmine',
      base: 'Velvety Amber & Cedarwood',
    },
    isFeatured: false,
  },
  {
    legacyId: 7,
    name: 'Delina Sense La Vie Decants (6x 10ml)',
    badge: 'New Arrival',
    category: ['sets'],
    family: 'floral',
    price: 1150,
    oldPrice: 1450,
    rating: 4.9,
    numReviews: 53,
    stock: 35,
    image: '/images/perfume-7.jpg',
    gallery: ['/images/perfume-7.jpg', '/images/hero_perfume_burgundy.jpg'],
    desc: 'A generous collection of 6x 10ml travel spray decants capturing the sensual royalty of Parfums de Marly Delina (Turkish rose, lychee, rhubarb, and cashmere wood) on a signature cloud display tray.',
    notes: {
      top: 'Lychee, Rhubarb & Nutmeg',
      heart: 'Turkish Rose, Peony & Petalia',
      base: 'Cashmeran, Cedarwood & Incense',
    },
    isFeatured: false,
  },
  {
    legacyId: 8,
    name: 'Hojayira Crystal Dropper Elixir',
    badge: 'Pure Oil',
    category: ['unisex'],
    family: 'oriental',
    price: 1650,
    oldPrice: 2100,
    rating: 5.0,
    numReviews: 41,
    stock: 14,
    image: '/images/perfume-1.jpg',
    gallery: ['/images/perfume-1.jpg', '/images/perfume-2.jpg'],
    desc: 'Rare concentrated Attar oil presented in dual hand-blown crystal wand flacons upon a marble cloud pedestal. Pure botanical essences delivering unmatched longevity.',
    notes: {
      top: 'Aged Saffron & White Honey',
      heart: 'Taif Rose & Smoked Labdanum',
      base: 'Cambodian Oud, Ambergris & Sandalwood',
    },
    isFeatured: false,
  },
];

const seedIfEmpty = async () => {
  try {
    const productCount = await Product.countDocuments();
    let seededProducts = [];

    if (productCount === 0) {
      seededProducts = await Product.insertMany(initialProducts);
      console.log('Seeded 8 Hojayira Scents products into MongoDB');
    } else {
      seededProducts = await Product.find({});
    }

    const adminExists = await User.findOne({ email: 'admin@hojayira.com' });
    if (!adminExists) {
      await User.create({
        name: 'Hojayira Ibrahim (Admin)',
        email: 'admin@hojayira.com',
        password: 'admin123',
        phone: '+20 102 170 9254',
        address: '74 El-Thawra Avenue, Heliopolis',
        city: 'Cairo',
        role: 'admin',
      });
      console.log('Seeded Admin account: admin@hojayira.com / admin123');
    }

    let demoCustomer = await User.findOne({ email: 'sara@hojayira.com' });
    if (!demoCustomer) {
      demoCustomer = await User.create({
        name: 'Sara El-Masry',
        email: 'sara@hojayira.com',
        password: 'user123',
        phone: '01012345678',
        address: '15 Zamalek Corniche Street',
        city: 'Cairo',
        role: 'user',
        wishlist: seededProducts.slice(0, 2).map((p) => p._id),
      });
      console.log('Seeded Demo Customer: sara@hojayira.com / user123');
    }

    const orderCount = await Order.countDocuments();
    if (orderCount === 0 && seededProducts.length >= 2) {
      await Order.create({
        orderNumber: 'HOJ-8492',
        user: demoCustomer._id,
        items: [
          {
            product: seededProducts[0]._id,
            name: seededProducts[0].name,
            image: seededProducts[0].image,
            price: seededProducts[0].price,
            qty: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Sara El-Masry',
          email: 'sara@hojayira.com',
          phone: '01012345678',
          street: '15 Zamalek Corniche Street',
          city: 'Cairo',
          notes: 'Please gift wrap with burgundy ribbon',
        },
        paymentMethod: 'Cash on Delivery',
        subtotal: seededProducts[0].price,
        shippingCost: 0,
        totalAmount: seededProducts[0].price,
        status: 'In Transit',
      });
      console.log('Seeded sample trackable order: HOJ-8492');
    }
  } catch (err) {
    console.error('Seeder error:', err.message);
  }
};

module.exports = { seedIfEmpty };
