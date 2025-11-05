const emailService = require('./emailService');
const cron = require('node-cron');

class NotificationService {
  constructor() {
    this.scheduledTasks = new Map(); // Track scheduled tasks per user
    this.pendingNotifications = new Map(); // Store notifications to be sent at scheduled time
    this.lastSentDate = new Map(); // Track last sent date per user to avoid duplicates
  }

  // Initialize notification scheduler for a user
  initializeUserSchedule(userId, notificationTime) {
    // Clear any existing schedule for this user
    if (this.scheduledTasks.has(userId)) {
      const existingTask = this.scheduledTasks.get(userId);
      if (existingTask) {
        existingTask.stop();
      }
    }

    if (!notificationTime || notificationTime === 'none') {
      console.log(`📧 Notifications disabled for user ${userId}`);
      this.scheduledTasks.delete(userId);
      this.pendingNotifications.delete(userId);
      return;
    }

    // Parse time (format: "HH:MM")
    const [hours, minutes] = notificationTime.split(':').map(n => parseInt(n));

    // Create cron expression (run daily at specified time)
    const cronExpression = `${minutes} ${hours} * * *`;

    console.log(`⏰ Setting up notification schedule for user ${userId} at ${notificationTime} (cron: ${cronExpression})`);

    // Schedule the task
    const task = cron.schedule(cronExpression, async () => {
      await this.sendScheduledNotifications(userId);
    });

    this.scheduledTasks.set(userId, task);
  }

  // Collect notifications for a user (called when checking beach conditions)
  async collectNotifications(userId, userEmail, beaches, language = 'en', nickname = 'Wave Rider') {
    try {
      // Filter beaches with good/excellent conditions
      const goodBeaches = beaches.filter(beach => {
        if (!beach.currentConditions) return false;

        let bestSuitability = beach.currentConditions.suitability;
        let hasGoodConditions = bestSuitability === 'excellent' || bestSuitability === 'good';

        // Check forecast for next 6 hours if current conditions aren't good
        if (!hasGoodConditions && beach.forecast && beach.forecast.length > 0) {
          const now = new Date();
          const sixHoursFromNow = new Date(now.getTime() + 6 * 60 * 60 * 1000);

          const upcomingConditions = beach.forecast.filter(forecast => {
            const forecastTime = new Date(forecast.time);
            return forecastTime >= now && forecastTime <= sixHoursFromNow;
          });

          if (upcomingConditions.length > 0) {
            const suitabilityRanking = { excellent: 4, good: 3, fair: 2, poor: 1 };
            const bestForecast = upcomingConditions.reduce((best, current) => {
              const currentRank = suitabilityRanking[current.suitability] || 0;
              const bestRank = suitabilityRanking[best.suitability] || 0;
              return currentRank > bestRank ? current : best;
            });

            if (bestForecast.suitability === 'excellent' || bestForecast.suitability === 'good') {
              bestSuitability = bestForecast.suitability;
              hasGoodConditions = true;
            }
          }
        }

        if (hasGoodConditions) {
          beach._tempBestSuitability = bestSuitability;
          return true;
        }
        return false;
      });

      if (goodBeaches.length === 0) {
        return;
      }

      // Store notifications for this user
      const userNotifications = this.pendingNotifications.get(userId) || {
        email: userEmail,
        language: language,
        nickname: nickname,
        alerts: []
      };

      // Add new alerts
      goodBeaches.forEach(beach => {
        const isCurrentConditions = beach.currentConditions.suitability === beach._tempBestSuitability;
        const conditionsToSend = isCurrentConditions
          ? beach.currentConditions
          : {
              ...beach.currentConditions,
              suitability: beach._tempBestSuitability,
              isForecast: true
            };

        // Check if we already have this beach in pending notifications
        const existingAlert = userNotifications.alerts.find(a => a.beachName === beach.name.en);
        if (!existingAlert) {
          userNotifications.alerts.push({
            beachName: beach.name.en,
            conditions: conditionsToSend
          });
        }

        delete beach._tempBestSuitability;
      });

      this.pendingNotifications.set(userId, userNotifications);
      console.log(`📧 Collected ${goodBeaches.length} beaches with good conditions for user ${userId}`);

    } catch (error) {
      console.error('❌ Error collecting notifications:', error.message);
    }
  }

  // Send all collected notifications for a user
  async sendScheduledNotifications(userId) {
    try {
      const today = new Date().toDateString();
      const lastSent = this.lastSentDate.get(userId);

      // Check if we already sent today
      if (lastSent === today) {
        console.log(`📧 Already sent notifications today for user ${userId}`);
        return;
      }

      const userNotifications = this.pendingNotifications.get(userId);

      if (!userNotifications || userNotifications.alerts.length === 0) {
        console.log(`📧 No pending notifications for user ${userId}`);
        return;
      }

      console.log(`📧 Sending scheduled notifications for user ${userId}: ${userNotifications.alerts.length} beaches`);

      // Send a single email with all notifications
      const result = await emailService.sendMultipleBeachAlerts(
        userNotifications.email,
        userNotifications.alerts,
        userNotifications.language,
        userNotifications.nickname
      );

      if (result.success) {
        console.log(`✅ Scheduled notifications sent successfully to ${userNotifications.email}`);
        this.lastSentDate.set(userId, today);
        // Clear pending notifications after sending
        this.pendingNotifications.delete(userId);
      } else {
        console.error(`❌ Failed to send scheduled notifications:`, result.error);
      }

    } catch (error) {
      console.error(`❌ Error sending scheduled notifications for user ${userId}:`, error.message);
    }
  }

  // Force send notifications immediately (for testing)
  async forceNotifications(userId) {
    try {
      const userNotifications = this.pendingNotifications.get(userId);

      if (!userNotifications || userNotifications.alerts.length === 0) {
        console.log(`⚠️ No pending notifications for user ${userId}`);
        return {
          success: false,
          error: 'No pending notifications. Please collect beach conditions first or provide test data.'
        };
      }

      console.log(`📧 Force sending notifications for user ${userId}: ${userNotifications.alerts.length} beaches`);
      console.log(`📮 Target email: ${userNotifications.email}`);

      const result = await emailService.sendMultipleBeachAlerts(
        userNotifications.email,
        userNotifications.alerts,
        userNotifications.language,
        userNotifications.nickname
      );

      if (result.success) {
        console.log(`✅ Force notifications sent successfully to ${userNotifications.email}`);
        // Don't clear pending notifications in force mode (keep them for scheduled send)
      }

      return result;
    } catch (error) {
      console.error(`❌ Error forcing notifications:`, error.message);
      return { success: false, error: error.message };
    }
  }

  // Send test notification
  async sendTestNotification(email, language = 'en', nickname = 'Surfer') {
    try {
      if (!email) {
        return {
          success: false,
          error: 'Email address is required'
        };
      }

      console.log(`📧 Sending test notification to: ${email}`);

      const result = await emailService.sendTestMessage(email, language, nickname);

      if (result.success) {
        console.log(`✅ Test notification sent successfully to ${email}`);
        return result;
      } else {
        console.error('❌ Failed to send test notification:', result.error);
        return result;
      }
    } catch (error) {
      console.error('❌ Error sending test notification:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Check and notify about good conditions (for backward compatibility and immediate notifications)
  async checkAndNotifyGoodConditions(beaches, userEmail, language = 'en', nickname = 'Surfer') {
    try {
      if (!userEmail) {
        console.log('⚠️ No user email provided for beach condition notifications');
        return;
      }

      const userId = userEmail; // Use email as userId
      console.log(`📊 Checking beach conditions for user: ${userEmail}`);

      // Collect notifications for user
      await this.collectNotifications(userId, userEmail, beaches, language, nickname);

    } catch (error) {
      console.error('❌ Error in notification service:', error.message);
    }
  }

  // Cleanup method
  cleanup() {
    // Stop all scheduled tasks
    for (const [userId, task] of this.scheduledTasks) {
      if (task) {
        task.stop();
      }
    }
    this.scheduledTasks.clear();
    this.pendingNotifications.clear();
    this.lastSentDate.clear();
    console.log('🧹 Notification service cleaned up');
  }
}

module.exports = new NotificationService();