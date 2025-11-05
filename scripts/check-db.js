const mongoose = require('mongoose');
const Beach = require('../models/Beach');
require('dotenv').config({ path: '../.env' });

async function checkDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tali-on-the-wave');
    console.log('Connected to MongoDB');

    const count = await Beach.countDocuments();
    console.log(`Number of beaches in database: ${count}`);

    if (count > 0) {
      const beaches = await Beach.find().limit(5);
      console.log('\nFirst 5 beaches:');
      beaches.forEach(beach => {
        console.log(`- ${beach.name.en} (${beach._id})`);
        console.log(`  Last updated: ${beach.currentConditions.lastUpdated}`);
      });
    } else {
      console.log('\nNo beaches found in database!');
      console.log('You need to initialize the database first.');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkDatabase();
