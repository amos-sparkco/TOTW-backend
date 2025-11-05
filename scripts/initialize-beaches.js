const mongoose = require('mongoose');
const BeachController = require('../controllers/beachController');
require('dotenv').config({ path: '../.env' });

async function initialize() {
  try {
    console.log('🚀 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tali-on-the-wave');
    console.log('✅ Connected to MongoDB');

    console.log('\n🏖️ Initializing beaches from Marine API...');
    const beaches = await BeachController.initializeBeaches();

    console.log(`\n✅ Successfully initialized ${beaches.length} beaches!`);
    console.log('\nFirst few beaches:');
    beaches.slice(0, 5).forEach(beach => {
      console.log(`  - ${beach.name.en}: ${beach.currentConditions.waveHeight}m (${beach.currentConditions.suitability})`);
    });

    console.log('\n🎉 Database initialization complete!');
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

initialize();
