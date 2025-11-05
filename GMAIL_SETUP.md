# Gmail SMTP Setup (Alternative to Resend)

If you want to send emails to any address without domain verification, you can use Gmail SMTP instead of Resend.

## Steps:

### 1. Enable 2-Factor Authentication on Gmail
1. Go to: https://myaccount.google.com/security
2. Enable "2-Step Verification"

### 2. Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" and "Other (Custom name)"
3. Name it "Tali On The Wave"
4. Click "Generate"
5. Copy the 16-character password

### 3. Install nodemailer
```bash
cd backend
npm install nodemailer
```

### 4. Update .env file
```env
# Gmail SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=amoskalm@gmail.com
SMTP_PASSWORD=your-16-char-app-password-here
EMAIL_FROM=amoskalm@gmail.com
```

### 5. Update emailService.js

Replace Resend initialization with:

```javascript
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.fromEmail = process.env.EMAIL_FROM || 'noreply@talionthewave.com';
    this.initialized = false;

    this.initializeEmailService();
  }

  initializeEmailService() {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD
        }
      });
      this.initialized = true;
      console.log('✅ Gmail SMTP email service initialized');
    } else {
      console.warn('⚠️ Email service disabled - SMTP credentials not configured');
    }
  }

  async sendEmail(to, subject, htmlContent, textContent = null) {
    if (!this.transporter) {
      console.log('📧 Email would be sent to:', to);
      return { success: false, error: 'Email service not configured' };
    }

    try {
      const result = await this.transporter.sendMail({
        from: this.fromEmail,
        to: to,
        subject: subject,
        html: htmlContent,
        text: textContent || this.stripHtml(htmlContent)
      });

      console.log('✅ Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Email failed:', error.message);
      return { success: false, error: error.message };
    }
  }
  // ... rest of the methods stay the same
}
```

### Pros:
- ✅ Send to ANY email address immediately
- ✅ No domain verification needed
- ✅ Free

### Cons:
- ❌ Gmail has daily sending limits (500 emails/day)
- ❌ Not ideal for production
- ❌ May be flagged as spam for some recipients

## Recommendation

- **For Testing**: Use Gmail SMTP (quick setup, any email)
- **For Production**: Use Resend with verified domain (professional, reliable)