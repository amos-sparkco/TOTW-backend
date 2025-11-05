const twilio = require('twilio');

class SMSService {
  constructor() {
    this.client = null;
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
    
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      this.client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      console.log('✅ Twilio SMS service initialized');
    } else {
      console.warn('⚠️ SMS service disabled - missing Twilio credentials');
    }
  }

  async sendSMS(to, message) {
    if (!this.client) {
      console.log('📱 SMS would be sent to:', to);
      console.log('📝 Message:', message);
      return { success: false, error: 'SMS service not configured' };
    }

    try {
      // Ensure phone number is in international format
      const phoneNumber = this.formatPhoneNumber(to);
      
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: phoneNumber
      });

      console.log('✅ SMS sent successfully:', result.sid);
      return { success: true, messageId: result.sid };
    } catch (error) {
      console.error('❌ SMS failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  formatPhoneNumber(phone) {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // If it starts with 0 (Israeli format), replace with +972
    if (cleaned.startsWith('0')) {
      return '+972' + cleaned.substring(1);
    }
    
    // If it doesn't start with +, assume it's Israeli and add +972
    if (!cleaned.startsWith('972') && !phone.startsWith('+')) {
      return '+972' + cleaned;
    }
    
    // If it starts with 972, add the +
    if (cleaned.startsWith('972')) {
      return '+' + cleaned;
    }
    
    return phone;
  }

  async sendBeachAlert(userPhone, beachName, conditions, language = 'en') {
    const messages = {
      en: {
        excellent: `🌊 Excellent surfing conditions at ${beachName}! Wave height: ${conditions.waveHeight}m. Perfect time to surf! 🏄‍♂️`,
        good: `🌊 Good surfing conditions at ${beachName}! Wave height: ${conditions.waveHeight}m. Great time to hit the waves! 🏄‍♀️`
      },
      he: {
        excellent: `🌊 תנאי גלישה מעולים ב${beachName}! גובה גלים: ${conditions.waveHeight}מ. זמן מושלם לגלוש! 🏄‍♂️`,
        good: `🌊 תנאי גלישה טובים ב${beachName}! גובה גלים: ${conditions.waveHeight}מ. זמן נהדר לצאת לגלים! 🏄‍♀️`
      }
    };

    const messageText = messages[language][conditions.suitability] || 
                       messages.en[conditions.suitability] ||
                       `🌊 Wave update for ${beachName}: ${conditions.waveHeight}m waves`;

    return await this.sendSMS(userPhone, messageText);
  }

  async sendTestMessage(phone, language = 'en') {
    const messages = {
      en: '🌊 Welcome to Tali On The Wave! Your SMS notifications are now active. 🏄‍♀️',
      he: '🌊 ברוכים הבאים לטלי על הגל! התראות ה-SMS שלכם פעילות כעת. 🏄‍♀️'
    };

    return await this.sendSMS(phone, messages[language]);
  }
}

module.exports = new SMSService();