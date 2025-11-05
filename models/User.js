const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nickname: {
    type: String,
    required: true,
    default: 'Wave Rider'
  },
  phone: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^(\+972|0)?[2-9]\d{7,8}$/.test(v);
      },
      message: 'Invalid Israeli phone number format'
    }
  },
  language: {
    type: String,
    enum: ['en', 'he'],
    default: 'en'
  },
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Beach'
  }],
  notifications: {
    enabled: { type: Boolean, default: false },
    beforeDays: {
      threeDays: { type: Boolean, default: false },
      twoDays: { type: Boolean, default: false },
      oneDay: { type: Boolean, default: true }
    },
    time: { type: String, default: '20:00' },
    selectedBeaches: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Beach'
    }]
  },
  deviceId: { type: String, unique: true, sparse: true }
}, {
  timestamps: true
});

userSchema.pre('save', function(next) {
  if (!this.nickname) {
    this.nickname = this.language === 'he' ? 'רוכב גלים' : 'Wave Rider';
  }
  next();
});

module.exports = mongoose.model('User', userSchema);