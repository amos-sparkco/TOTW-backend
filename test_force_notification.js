// Test script to force send email notifications using Resend
require('dotenv').config();

const notificationService = require('./services/notificationService');
const emailService = require('./services/emailService');

async function testForceNotifications() {
  console.log('🧪 Testing Force Email Notifications with Resend');
  console.log('================================================');

  // Check if Resend is configured
  if (!process.env.RESEND_API_KEY) {
    console.error('❌ RESEND_API_KEY is not configured in .env file');
    console.log('📝 To get a Resend API key:');
    console.log('   1. Go to https://resend.com');
    console.log('   2. Sign up for an account');
    console.log('   3. Create an API key');
    console.log('   4. Add RESEND_API_KEY=your_key to .env file');
    process.exit(1);
  }

  const testEmail = process.env.TEST_EMAIL || 'amoskalm@gmail.com';
  const fromEmail = process.env.EMAIL_FROM || 'noreply@talionthewave.com';

  console.log('📧 Test email:', testEmail);
  console.log('📤 From email:', fromEmail);

  // Create test beach data
  const testBeaches = [
    {
      name: { en: 'Hilton Beach', he: 'חוף הילטון' },
      currentConditions: {
        waveHeight: 2.1,
        suitability: 'excellent'
      }
    },
    {
      name: { en: 'Gordon Beach', he: 'חוף גורדון' },
      currentConditions: {
        waveHeight: 1.8,
        suitability: 'good'
      }
    },
    {
      name: { en: 'Palmachim Beach', he: 'חוף פלמחים' },
      currentConditions: {
        waveHeight: 1.5,
        suitability: 'good'
      }
    }
  ];

  try {
    console.log('\n📊 Collecting notifications for test user...');

    // Collect notifications
    await notificationService.collectNotifications(
      'test-user',
      testEmail,
      testBeaches,
      'en',
      'Test Surfer'
    );

    console.log('✅ Notifications collected');

    console.log('\n📮 Force sending email notifications...');

    // Force send the notifications
    const result = await notificationService.forceNotifications('test-user');

    if (result.success) {
      console.log('✅ Email sent successfully!');
      console.log('📧 Message ID:', result.messageId);
      console.log('✉️ Check inbox:', testEmail);
    } else {
      console.error('❌ Failed to send email:', result.error);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testForceNotifications();