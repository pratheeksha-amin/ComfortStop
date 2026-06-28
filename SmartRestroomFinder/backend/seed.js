const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Restroom = require('./models/Restroom');
const HygieneKit = require('./models/HygieneKit');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');
};

// Sample restrooms near Bengaluru, India (12.9716° N, 77.5946° E)
const sampleRestrooms = [
  {
    name: 'MG Road Metro Restroom',
    location: { type: 'Point', coordinates: [77.6101, 12.9757], address: 'MG Road Metro Station, Bengaluru' },
    type: 'Public',
    accessibility: { wheelchair: true, babyCare: false, gender: 'All' },
    filters: { isPaid: false, hasSoap: true, hasTissue: true, isOpen24Hours: false },
    notes: 'Clean and well maintained. Usually busy in the morning.',
    isVerified: true,
    cleanliness: { averageRating: 4.2, totalRatings: 15 },
  },
  {
    name: 'Cubbon Park Public Toilet',
    location: { type: 'Point', coordinates: [77.5930, 12.9763], address: 'Cubbon Park, Bengaluru' },
    type: 'Public',
    accessibility: { wheelchair: false, babyCare: false, gender: 'All' },
    filters: { isPaid: false, hasSoap: false, hasTissue: false, isOpen24Hours: true },
    notes: 'Functional but lacks soap. Bring your own.',
    hygieneKitNeeded: true,
    cleanliness: { averageRating: 2.8, totalRatings: 9 },
  },
  {
    name: 'Phoenix MarketCity Restroom',
    location: { type: 'Point', coordinates: [77.6964, 12.9960], address: 'Phoenix MarketCity, Whitefield, Bengaluru' },
    type: 'Mall',
    accessibility: { wheelchair: true, babyCare: true, gender: 'All' },
    filters: { isPaid: false, hasSoap: true, hasTissue: true, hasHandDryer: true, isOpen24Hours: false },
    notes: 'Excellent restroom. Baby changing stations available.',
    isVerified: true,
    cleanliness: { averageRating: 4.8, totalRatings: 34 },
  },
  {
    name: 'Bengaluru City Railway Station',
    location: { type: 'Point', coordinates: [77.5727, 12.9770], address: 'Majestic, Bengaluru' },
    type: 'Public',
    accessibility: { wheelchair: true, babyCare: false, gender: 'All' },
    filters: { isPaid: true, price: 5, hasSoap: true, hasTissue: true, isOpen24Hours: true },
    notes: 'Paid restroom (₹5). Available 24/7. Reasonably clean.',
    isVerified: true,
    cleanliness: { averageRating: 3.5, totalRatings: 22 },
  },
  {
    name: 'Koramangala Restaurant Block Restroom',
    location: { type: 'Point', coordinates: [77.6245, 12.9279], address: '5th Block, Koramangala, Bengaluru' },
    type: 'Restaurant',
    accessibility: { wheelchair: false, babyCare: false, gender: 'All' },
    filters: { isPaid: false, hasSoap: true, hasTissue: true, requiresKey: true },
    notes: 'Ask staff for the key. Customers only.',
    cleanliness: { averageRating: 3.9, totalRatings: 7 },
  },
];

const sampleHygieneKits = [
  {
    name: 'Apollo Pharmacy - MG Road',
    location: { type: 'Point', coordinates: [77.6089, 12.9745], address: 'MG Road, Bengaluru' },
    type: 'Pharmacy',
    itemsAvailable: { soap: true, tissue: true, sanitizer: true, wetWipes: true, menstrualProducts: true },
    openingHours: '8:00 AM - 10:00 PM',
    contact: '+91-80-XXXXXXXX',
  },
  {
    name: 'Hygiene Vending Machine - Metro',
    location: { type: 'Point', coordinates: [77.6095, 12.9760], address: 'MG Road Metro Platform 2' },
    type: 'Vending Machine',
    itemsAvailable: { soap: true, tissue: true, sanitizer: true, menstrualProducts: true },
    openingHours: '24/7',
  },
  {
    name: 'Reliance Smart - Koramangala',
    location: { type: 'Point', coordinates: [77.6250, 12.9290], address: '6th Block, Koramangala' },
    type: 'Convenience Store',
    itemsAvailable: { soap: true, tissue: true, sanitizer: true, wetWipes: true, toothbrush: true },
    openingHours: '7:00 AM - 11:00 PM',
  },
  {
    name: 'MedPlus - Cubbon Park Road',
    location: { type: 'Point', coordinates: [77.5942, 12.9750], address: 'Cubbon Park Road, Bengaluru' },
    type: 'Pharmacy',
    itemsAvailable: { soap: true, tissue: true, sanitizer: true, menstrualProducts: true, wetWipes: true },
    openingHours: '9:00 AM - 9:00 PM',
    contact: '1800-xxx-xxxx',
  },
];

const seed = async () => {
  await connectDB();
  try {
    await Restroom.deleteMany({});
    await HygieneKit.deleteMany({});
    console.log('🗑️  Cleared existing data');

    const restrooms = await Restroom.insertMany(sampleRestrooms);
    console.log(`✅ Seeded ${restrooms.length} restrooms`);

    const kits = await HygieneKit.insertMany(sampleHygieneKits);
    console.log(`✅ Seeded ${kits.length} hygiene kit sources`);

    console.log('\n🎉 Seed complete! Sample data:');
    console.log('  Restrooms near Bengaluru: 5');
    console.log('  Hygiene Kit sources: 4');
    console.log('\n  Test API:');
    console.log('  GET http://localhost:5000/api/restrooms?lat=12.9716&lng=77.5946');
    console.log('  GET http://localhost:5000/api/hygienekits?lat=12.9716&lng=77.5946');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    mongoose.disconnect();
  }
};

seed();
