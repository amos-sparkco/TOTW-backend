const express = require('express');
const router = express.Router();
const emailService = require('../services/emailService');
const notificationService = require('../services/notificationService');

// Send test email
router.post('/test-email', async (req, res) => {
  try {
    const { email, language, nickname } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const result = await emailService.sendTestMessage(
      email, 
      language || 'en', 
      nickname || 'Wave Rider'
    );
    
    if (result.success) {
      res.json({ 
        success: true, 
        message: 'Test email sent successfully',
        messageId: result.messageId 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: result.error || 'Failed to send email'
      });
    }
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Send beach condition alert
router.post('/beach-alert', async (req, res) => {
  try {
    const { email, beachName, conditions, language, nickname } = req.body;
    
    if (!email || !beachName || !conditions) {
      return res.status(400).json({ 
        error: 'Email, beachName, and conditions are required' 
      });
    }

    const result = await emailService.sendBeachAlert(
      email, 
      beachName, 
      conditions, 
      language || 'en',
      nickname || 'Wave Rider'
    );
    
    if (result.success) {
      res.json({ 
        success: true, 
        message: 'Beach alert sent successfully',
        messageId: result.messageId 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: result.error || 'Failed to send beach alert'
      });
    }
  } catch (error) {
    console.error('Beach alert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Send multiple beach alerts in one email
router.post('/multiple-beach-alerts', async (req, res) => {
  try {
    const { email, alerts, language, nickname } = req.body;
    
    if (!email || !alerts || !Array.isArray(alerts)) {
      return res.status(400).json({ 
        error: 'Email and alerts array are required' 
      });
    }

    const result = await emailService.sendMultipleBeachAlerts(
      email,
      alerts,
      language || 'en',
      nickname || 'Wave Rider'
    );
    
    if (result.success) {
      res.json({ 
        success: true, 
        message: 'Multiple beach alerts sent successfully',
        messageId: result.messageId 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: result.error || 'Failed to send multiple beach alerts'
      });
    }
  } catch (error) {
    console.error('Multiple beach alerts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get email service status
router.get('/status', (req, res) => {
  const isConfigured = !!process.env.RESEND_API_KEY;

  res.json({
    emailEnabled: isConfigured,
    message: isConfigured
      ? 'Email service is properly configured with Resend'
      : 'Email service requires RESEND_API_KEY configuration'
  });
});

// Update user notification preferences
router.post('/preferences', async (req, res) => {
  try {
    const { userId, email, notificationTime, language, nickname } = req.body;

    if (!userId || !email) {
      return res.status(400).json({
        error: 'userId and email are required'
      });
    }

    // Initialize user schedule if notification time is provided and not 'none'
    if (notificationTime && notificationTime !== 'none') {
      notificationService.initializeUserSchedule(userId, notificationTime);
    } else {
      // Disable notifications for this user
      notificationService.initializeUserSchedule(userId, 'none');
    }

    res.json({
      success: true,
      message: `Notification preferences updated for user ${userId}`,
      notificationTime: notificationTime || 'none'
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Force send notifications for a user (testing)
router.post('/force-send', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required'
      });
    }

    const result = await notificationService.forceNotifications(userId);

    if (result.success) {
      res.json({
        success: true,
        message: 'Forced notifications sent successfully',
        messageId: result.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error || 'Failed to force send notifications'
      });
    }
  } catch (error) {
    console.error('Force send error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Collect beach conditions for user notifications
router.post('/collect', async (req, res) => {
  try {
    const { userId, email, beaches, language, nickname } = req.body;

    if (!userId || !email || !beaches) {
      return res.status(400).json({
        error: 'userId, email, and beaches are required'
      });
    }

    await notificationService.collectNotifications(
      userId,
      email,
      beaches,
      language || 'en',
      nickname || 'Wave Rider'
    );

    res.json({
      success: true,
      message: 'Beach conditions collected for notifications'
    });
  } catch (error) {
    console.error('Collect notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test daily email alerts (for testing without waiting for scheduled time)
router.post('/test-daily-email', async (req, res) => {
  try {
    const scheduler = require('../services/scheduler');
    console.log('🧪 Manually triggering daily email alerts...');

    await scheduler.sendDailyEmailAlerts();

    res.json({
      success: true,
      message: 'Daily email alerts tested successfully'
    });
  } catch (error) {
    console.error('Test daily email error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Test with user profile - collects and sends immediately
router.post('/test-with-profile', async (req, res) => {
  try {
    const { email, nickname, language } = req.body;

    console.log(`📨 Received test request with email: ${email}, nickname: ${nickname}, language: ${language}`);

    if (!email) {
      return res.status(400).json({
        error: 'Email is required from user profile'
      });
    }

    console.log(`🧪 Testing notifications for profile email: ${email}`);

    // Create test beach data with good conditions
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

    const userId = email;
    const userNickname = nickname || 'Surfer';
    const userLanguage = language || 'en';

    // Collect notifications
    await notificationService.collectNotifications(
      userId,
      email,
      testBeaches,
      userLanguage,
      userNickname
    );

    console.log('✅ Test beach conditions collected');

    // Force send immediately
    const result = await notificationService.forceNotifications(userId);

    if (result.success) {
      res.json({
        success: true,
        message: `Test email sent successfully to ${email}`,
        messageId: result.messageId,
        email: email
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error || 'Failed to send test email'
      });
    }

  } catch (error) {
    console.error('Test with profile error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;