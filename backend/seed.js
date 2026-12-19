const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const sampleProducts = [
  {
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    description:
      'Industry-leading noise cancellation with dual processors, 30-hour battery life, multipoint Bluetooth connection, and ultra-comfortable soft-fit leather earpads.',
    price: 299.99,
    originalPrice: 399.99,
    category: 'Audio',
    image: '/assets/products/headphones.svg',
    stock: 18,
    featured: true,
    rating: 4.9,
    numReviews: 342,
  },
  {
    name: 'Apple Watch Series 10 GPS 46mm Smartwatch',
    description:
      'Thinner, lighter, and faster with an always-on wide-angle OLED display, advanced health sensors, sleep apnea notifications, and 50m water resistance.',
    price: 389.0,
    originalPrice: 429.0,
    category: 'Wearables',
    image: '/assets/products/smartwatch.svg',
    stock: 14,
    featured: true,
    rating: 4.8,
    numReviews: 215,
  },
  {
    name: 'Keychron Q1 Pro Wireless Mechanical Keyboard',
    description:
      'CNC machined aluminum body, QMK/VIA programmable hot-swappable tactile switches, double-gasket mount, and macOS/Windows compatibility.',
    price: 179.0,
    originalPrice: 219.0,
    category: 'Electronics',
    image: '/assets/products/keyboard.svg',
    stock: 22,
    featured: true,
    rating: 4.8,
    numReviews: 128,
  },
  {
    name: 'Minimalist Matte Ceramic Pour-Over Coffee Set',
    description:
      'Handcrafted stoneware dripper and matching carafe designed for optimal heat retention and clean, balanced extraction every morning.',
    price: 54.0,
    originalPrice: 68.0,
    category: 'Home & Living',
    image: '/assets/products/coffee-set.svg',
    stock: 30,
    featured: true,
    rating: 4.7,
    numReviews: 89,
  },
  {
    name: 'Bellroy Classic Backpack 20L — Recycled Nylon',
    description:
      'Everyday commuter backpack with padded 16-inch laptop sleeve, quick-access sunglass pocket, water-resistant woven fabric, and contoured shoulder straps.',
    price: 139.0,
    originalPrice: 159.0,
    category: 'Fashion',
    image: '/assets/products/backpack.svg',
    stock: 15,
    featured: true,
    rating: 4.7,
    numReviews: 164,
  },
  {
    name: 'Anker 737 Power Bank 24,000mAh 140W USB-C',
    description:
      'Ultra-powerful two-way PD 3.1 fast charging portable charger with smart digital display showing real-time wattage, temperature, and remaining capacity.',
    price: 99.99,
    originalPrice: 149.99,
    category: 'Accessories',
    image: '/assets/products/powerbank.svg',
    stock: 25,
    featured: true,
    rating: 4.9,
    numReviews: 410,
  },
  {
    name: 'LG UltraFine 27" 4K IPS USB-C Monitor',
    description:
      'Crisp 3840x2160 resolution with 99% sRGB color accuracy, 65W USB-C power delivery, height-adjustable ergonomic stand, and virtually borderless bezel.',
    price: 449.0,
    originalPrice: 549.0,
    category: 'Electronics',
    image: '/assets/products/monitor.svg',
    stock: 9,
    featured: false,
    rating: 4.6,
    numReviews: 97,
  },
  {
    name: 'Marshall Emberton II Portable Bluetooth Speaker',
    description:
      'Rich, 360-degree True Stereophonic sound in a rugged IP67 dust- and waterproof design with 30+ hours of portable playtime.',
    price: 149.99,
    originalPrice: 169.99,
    category: 'Audio',
    image: '/assets/products/speaker.svg',
    stock: 20,
    featured: true,
    rating: 4.8,
    numReviews: 276,
  },
  {
    name: 'Nordic Smart LED Desk Lamp with Wireless Charger',
    description:
      'Stepless dimming with 4 color temperature presets, anti-glare eye-care diffuser, and built-in 15W Qi wireless charging pad in the base.',
    price: 64.5,
    originalPrice: 85.0,
    category: 'Home & Living',
    image: '/assets/products/desk-lamp.svg',
    stock: 35,
    featured: false,
    rating: 4.5,
    numReviews: 74,
  },
  {
    name: 'Premium Italian Full-Grain Leather Cardholder',
    description:
      'Slim RFID-blocking minimalist wallet crafted from vegetable-tanned leather with 6 card slots and a central cash compartment.',
    price: 45.0,
    originalPrice: 58.0,
    category: 'Fashion',
    image: '/assets/products/wallet.svg',
    stock: 40,
    featured: false,
    rating: 4.6,
    numReviews: 112,
  },
  {
    name: 'Garmin Venu 3 AMOLED Fitness & Wellness Watch',
    description:
      'Up to 14 days of battery life, wheelchair mode, sleep coach, HRV status, built-in speaker & mic for calls, and 30+ built-in sports apps.',
    price: 399.99,
    originalPrice: 449.99,
    category: 'Wearables',
    image: '/assets/products/fitness-watch.svg',
    stock: 11,
    featured: false,
    rating: 4.7,
    numReviews: 158,
  },
  {
    name: 'Twelve South BookArc Vertical Laptop Stand',
    description:
      'Space-saving sculpted aluminum desktop stand with interchangeable silicone inserts and integrated cable catch to keep your workspace clutter-free.',
    price: 59.99,
    originalPrice: 69.99,
    category: 'Accessories',
    image: '/assets/products/laptop-stand.svg',
    stock: 28,
    featured: true,
    rating: 4.7,
    numReviews: 134,
  },
];

const seedDatabase = async () => {
  await connectDB();

  // Seed admin and demo user if they don't exist
  const adminEmail = 'admin@novamart.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Store Admin',
      email: adminEmail,
      password: 'AdminPassword123!',
      phone: '+1 (555) 010-9999',
      address: '100 Commerce Way, Suite 400, San Francisco, CA',
      role: 'admin',
    });
    console.log('Created admin account: admin@novamart.com');
  }

  const demoEmail = 'alex@example.com';
  const existingUser = await User.findOne({ email: demoEmail });
  if (!existingUser) {
    await User.create({
      name: 'Alex Morgan',
      email: demoEmail,
      password: 'UserPassword123!',
      phone: '+1 (555) 234-5678',
      address: '742 Evergreen Terrace, Austin, TX 78701',
      role: 'user',
    });
    console.log('Created demo user account: alex@example.com');
  }

  const existingCount = await Product.countDocuments();
  if (existingCount === 0) {
    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} sample products.`);
  } else {
    console.log(`Database already has ${existingCount} products. Skipping product seed.`);
  }
};

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, sampleProducts };
