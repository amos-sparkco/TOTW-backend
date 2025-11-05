const cron = require('node-cron');
const BeachController = require('../controllers/beachController');
const emailService = require('./emailService');

class Scheduler {
  constructor() {
    this.jobs = [];
  }

  start() {
    console.log('🕒 Starting wave data scheduler...');

    // Update all beaches every hour
    const updateJob = cron.schedule(process.env.UPDATE_SCHEDULE || '0 * * * *', async () => {
      console.log('📊 Running scheduled wave data update...');
      try {
        await BeachController.updateAllBeaches();
        console.log('✅ Scheduled update completed successfully');
      } catch (error) {
        console.error('❌ Scheduled update failed:', error.message);
      }
    }, {
      scheduled: false // Don't start automatically
    });

    // Clean up old history data daily at 2 AM
    const cleanupJob = cron.schedule('0 2 * * *', async () => {
      console.log('🧹 Running daily cleanup...');
      try {
        await this.cleanupHistoryData();
        console.log('✅ Daily cleanup completed');
      } catch (error) {
        console.error('❌ Daily cleanup failed:', error.message);
      }
    }, {
      scheduled: false
    });

    // Send email notifications at 8 PM daily for good surf conditions
    const emailJob = cron.schedule('0 20 * * *', async () => {
      console.log('📧 Checking surf conditions for email alerts...');
      try {
        await this.sendDailyEmailAlerts();
        console.log('✅ Email alerts sent successfully');
      } catch (error) {
        console.error('❌ Email alerts failed:', error.message);
      }
    }, {
      scheduled: false
    });

    this.jobs = [updateJob, cleanupJob, emailJob];

    // Start all jobs
    this.jobs.forEach((job, index) => {
      job.start();
      console.log(`✅ Scheduled job ${index + 1} started`);
    });

    // Run initial update
    setTimeout(async () => {
      console.log('🚀 Running initial wave data update...');
      try {
        await BeachController.updateAllBeaches();
        console.log('✅ Initial update completed');
      } catch (error) {
        console.error('❌ Initial update failed:', error.message);
      }
    }, 5000); // Wait 5 seconds after startup
  }

  stop() {
    console.log('🛑 Stopping scheduler...');
    this.jobs.forEach((job, index) => {
      if (job) {
        job.stop();
        console.log(`✅ Scheduled job ${index + 1} stopped`);
      }
    });
    this.jobs = [];
  }

  async cleanupHistoryData() {
    // This would normally clean up old history data from the database
    // For now, just log the operation
    console.log('🗑️ Cleaning up history data older than 30 days...');
    
    // In a real implementation, this would:
    // 1. Find all beaches
    // 2. Remove history entries older than 30 days
    // 3. Keep only the last 24 hours of detailed history
    
    return true;
  }

  async sendDailyEmailAlerts() {
    console.log('📧 Checking for excellent surf conditions...');

    try {
      const testEmail = process.env.TEST_EMAIL || 'amoskalm@gmail.com';

      // Get all beaches with good/excellent conditions
      const beaches = await BeachController.getAllBeaches();
      const goodBeaches = beaches.filter(beach =>
        beach.currentConditions &&
        (beach.currentConditions.suitability === 'excellent' || beach.currentConditions.suitability === 'good')
      );

      if (goodBeaches.length === 0) {
        console.log('📧 No beaches with good/excellent conditions found');
        return;
      }

      console.log(`📧 Found ${goodBeaches.length} beaches with good/excellent conditions`);

      // Send alert for multiple beaches if found
      if (goodBeaches.length > 1) {
        const alerts = goodBeaches.map(beach => ({
          beachName: beach.name.en,
          conditions: beach.currentConditions
        }));

        const result = await emailService.sendMultipleBeachAlerts(testEmail, alerts, 'en', 'Surfer');

        if (result.success) {
          console.log('✅ Multi-beach email alert sent successfully');
          if (result.previewUrl) {
            console.log('🌐 Preview email at:', result.previewUrl);
          }
        } else {
          console.error('❌ Failed to send multi-beach email alert:', result.error);
        }
      } else {
        // Send single beach alert
        const beach = goodBeaches[0];
        const result = await emailService.sendBeachAlert(
          testEmail,
          beach.name.en,
          beach.currentConditions,
          'en',
          'Surfer'
        );

        if (result.success) {
          console.log(`✅ Email alert sent for ${beach.name.en}`);
          if (result.previewUrl) {
            console.log('🌐 Preview email at:', result.previewUrl);
          }
        } else {
          console.error(`❌ Failed to send email alert for ${beach.name.en}:`, result.error);
        }
      }

    } catch (error) {
      console.error('❌ Error in email alerts:', error.message);
      throw error;
    }
  }

  getStatus() {
    return {
      running: this.jobs.length > 0,
      jobCount: this.jobs.length,
      nextUpdate: this.jobs[0] ? this.jobs[0].nextDate() : null
    };
  }
}

module.exports = new Scheduler();