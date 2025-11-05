# Email Notification Setup Guide

## Overview
The Tali On The Wave application uses **Resend** as the email service provider for sending surf condition notifications.

## Features
- ✅ Real-time email notifications when surf conditions are good/excellent
- ✅ Scheduled daily email notifications at user-specified times
- ✅ Single consolidated email with all beach notifications
- ✅ Support for forced notifications (testing)
- ✅ Multi-language support (English/Hebrew)
- ✅ User-configurable notification times

## Setup Instructions

### 1. Get a Resend API Key
1. Go to [https://resend.com](https://resend.com)
2. Sign up for a free account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the API key

### 2. Configure Environment Variables
Add the following to your `.env` file:

```env
# Resend Email Service
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx

# Email Settings
EMAIL_FROM=noreply@yourdomain.com
TEST_EMAIL=your-email@example.com
```

### 3. Verify Domain (Optional but Recommended)
For production use, verify your domain in Resend:
1. Go to Domains section in Resend dashboard
2. Add your domain
3. Add the DNS records as instructed
4. Wait for verification

## API Endpoints

### Update User Notification Preferences
```http
POST /notifications/preferences
Content-Type: application/json

{
  "userId": "user123",
  "email": "user@example.com",
  "notificationTime": "20:00",  // or "none" to disable
  "language": "en",
  "nickname": "Surfer"
}
```

### Force Send Notifications (Testing)
```http
POST /notifications/force-send
Content-Type: application/json

{
  "userId": "user123"
}
```

### Send Test Email
```http
POST /notifications/test-email
Content-Type: application/json

{
  "email": "user@example.com",
  "language": "en",
  "nickname": "Test Surfer"
}
```

### Check Email Service Status
```http
GET /notifications/status
```

## Testing

### Test Force Notifications
Run the test script to verify email sending:
```bash
cd backend
node test_force_notification.js
```

### Test via API
```bash
# Send test email
curl -X POST http://localhost:3000/notifications/test-email \
  -H "Content-Type: application/json" \
  -d '{"email": "your-email@example.com"}'

# Force send notifications
curl -X POST http://localhost:3000/notifications/force-send \
  -H "Content-Type: application/json" \
  -d '{"userId": "test-user"}'
```

## How It Works

### Notification Flow
1. **Beach Condition Check**: System regularly checks surf conditions
2. **Collection**: Good/excellent conditions are collected for users
3. **Scheduling**: Notifications are scheduled based on user preferences
4. **Consolidation**: All notifications are combined into a single email
5. **Delivery**: Email is sent at the scheduled time via Resend

### Time Configuration
- Default notification time: 20:00 (8:00 PM)
- Users can set custom notification times in Profile settings
- Setting time to "none" disables email notifications
- Only one email is sent per day (at the configured time)

## Troubleshooting

### Email Not Sending
1. Check if `RESEND_API_KEY` is set correctly
2. Verify the API key is active in Resend dashboard
3. Check console logs for error messages
4. Ensure `EMAIL_FROM` domain is verified (for production)

### Wrong Notification Time
1. Verify server timezone matches expected timezone
2. Check user's notification time setting in Profile
3. Ensure cron job is running (check logs)

### Missing Notifications
1. Verify beaches have good/excellent conditions
2. Check if notifications were already sent today
3. Review console logs for collection errors

## Frontend Integration

The frontend can interact with the notification system using the `notificationService.js`:

```javascript
import notificationService from '@/services/notificationService';

// Update user preferences
await notificationService.updatePreferences(
  userId,
  email,
  notificationTime,
  language,
  nickname
);

// Force send notifications (for testing)
await notificationService.forceSendNotifications(userId);

// Send test email
await notificationService.sendTestEmail(email, language, nickname);
```

## Important Notes
- Resend free tier includes 100 emails/day and 3000 emails/month
- Emails are sent from the domain specified in `EMAIL_FROM`
- For production, use a verified domain to avoid spam filters
- The system prevents duplicate notifications on the same day
- All times are in 24-hour format (e.g., "20:00" for 8:00 PM)