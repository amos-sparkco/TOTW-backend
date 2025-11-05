const mongoose = require('mongoose');
const Beach = require('../models/Beach');
const waveCacheService = require('../services/waveCacheService');
require('dotenv').config({ path: '../.env' });

async function rebuildCache() {
  try {
    console.log('🚀 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tali-on-the-wave');
    console.log('✅ Connected to MongoDB');

    console.log('\n🔄 Reading all beaches from MongoDB...');
    const beaches = await Beach.find({ isActive: true });
    console.log(`Found ${beaches.length} beaches in database`);

    console.log('\n💾 Rebuilding JSON cache...');
    for (const beach of beaches) {
      await waveCacheService.saveBeachData(
        beach._id,
        beach.name,
        beach.currentConditions,
        beach.forecast
      );
      console.log(`  ✓ Cached ${beach.name.en}`);
    }

    console.log('\n✅ Cache rebuild complete!');
    console.log(`${beaches.length} beaches now in cache`);

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

rebuildCache();
