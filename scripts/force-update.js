const mongoose = require('mongoose');
const BeachController = require('../controllers/beachController');
const MarineWeatherService = require('../services/marineWeatherService');
require('dotenv').config({ path: '../.env' });

async function forceUpdate() {
  try {
    console.log('🚀 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tali-on-the-wave');
    console.log('✅ Connected to MongoDB');

    // Clear the marine service cache first to force fresh data
    const marineService = new MarineWeatherService();
    marineService.clearCache();

    console.log('\n🔄 Forcing update of all beaches from Marine API...');
    const beaches = await BeachController.updateAllBeaches();

    console.log(`\n✅ Successfully updated ${beaches.length} beaches!`);
    console.log('\nSample beach data:');
    beaches.slice(0, 3).forEach(beach => {
      if (beach && beach.currentConditions) {
        console.log(`  - ${beach.name.en}: ${beach.currentConditions.waveHeight}m (${beach.currentConditions.suitability})`);
        console.log(`    Last updated: ${beach.currentConditions.lastUpdated}`);
      }
    });

    console.log('\n🎉 Force update complete!');
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

forceUpdate();
