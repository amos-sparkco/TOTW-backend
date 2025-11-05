const mongoose = require('mongoose');

const forecastSchema = new mongoose.Schema({
  time: { type: String, required: true },
  waveHeight: { type: Number, required: true },
  waveDirection: { type: Number },
  wavePeriod: { type: Number },
  suitability: { type: String, enum: ['excellent', 'good', 'fair', 'poor'], required: true }
});

const beachSchema = new mongoose.Schema({
  _id: { type: String }, // Allow custom string IDs
  name: {
    en: { type: String, required: true },
    he: { type: String, required: true }
  },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    city: {
      en: { type: String, required: true },
      he: { type: String, required: true }
    }
  },
  description: {
    en: { type: String },
    he: { type: String }
  },
  difficulty: { type: String },
  facilities: [String],
  bestConditions: {
    windDirection: [String],
    waveHeight: {
      min: Number,
      max: Number
    },
    tidePreference: String
  },
  beaches: [String], // For area-based beaches
  currentConditions: {
    waveHeight: { type: Number, default: 0 },
    waveDirection: { type: Number },
    wavePeriod: { type: Number },
    windWaveHeight: { type: Number },
    swellWaveHeight: { type: Number },
    suitability: { type: String, enum: ['excellent', 'good', 'fair', 'poor'], default: 'poor' },
    lastUpdated: { type: Date, default: Date.now },
    timestamp: { type: Date }
  },
  forecast: [forecastSchema],
  history: [{
    timestamp: { type: Date, required: true },
    waveHeight: { type: Number, required: true },
    suitability: { type: String, enum: ['excellent', 'good', 'fair', 'poor'], required: true }
  }],
  lastFetched: { type: Date },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

beachSchema.index({ 'name.en': 'text', 'name.he': 'text', 'location.city.en': 'text', 'location.city.he': 'text' });

module.exports = mongoose.model('Beach', beachSchema);