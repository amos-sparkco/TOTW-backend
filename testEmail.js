const nodemailer = require('nodemailer');

async function createTestAccount() {
  console.log('Creating test email account...');
  
  // Create a test account using Ethereal Email
  let testAccount = await nodemailer.createTestAccount();
  
  console.log('Test account created:');
  console.log('Email:', testAccount.user);
  console.log('Password:', testAccount.pass);
  
  // Create transporter with test account
  let transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });

  // Send test email
  console.log('\nSending test email...');
  
  let info = await transporter.sendMail({
    from: '"Tali On The Wave 🌊" <noreply@talionthewave.com>',
    to: 'amoskalm@gmail.com',
    subject: '🌊 Test Email from Tali On The Wave',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4a90e2, #357abd); padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">🌊 Test Email Success!</h1>
        </div>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 18px; margin-bottom: 20px;">Hello Wave Rider!</p>
          <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; border-left: 4px solid #28a745;">
            <h2 style="color: #28a745; margin-top: 0;">Email System Working! ✅</h2>
            <p style="font-size: 16px;">This email confirms that the Tali On The Wave email system is properly configured and working.</p>
            <p style="font-size: 16px;">You should now be able to receive surf notifications and alerts!</p>
          </div>
          <p style="color: #6c757d; font-size: 14px; text-align: center;">
            Sent by Tali On The Wave - Israel's Surf Forecast App
          </p>
        </div>
      </div>
    `,
    text: 'Hello Wave Rider! This is a test email from Tali On The Wave. The email system is working correctly!'
  });

  console.log('Email sent successfully!');
  console.log('Message ID:', info.messageId);
  console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
  
  return {
    account: testAccount,
    messageId: info.messageId,
    previewUrl: nodemailer.getTestMessageUrl(info)
  };
}

// Run the test
createTestAccount().then(result => {
  console.log('\n=== TEST COMPLETE ===');
  console.log('You can view the email at:', result.previewUrl);
  process.exit(0);
}).catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});