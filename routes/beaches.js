const express = require('express');
const router = express.Router();
const BeachController = require('../controllers/beachController');
const notificationService = require('../services/notificationService');

router.get('/', BeachController.getAllBeaches);

router.get('/:id', BeachController.getBeachById);

// Wave data and forecast routes
router.get('/:beach/waves', BeachController.getWaveData);
router.get('/:beach/forecast', BeachController.getForecast);

// Admin route to update all beaches
router.post('/update-all', BeachController.updateAllBeaches);

// Test notification route
router.post('/test-notification', async (req, res) => {
  try {
    const result = await notificationService.sendTestNotification(req.body.email);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;