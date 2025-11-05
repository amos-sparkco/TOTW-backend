const express = require('express');
const router = express.Router();
const BeachController = require('../controllers/beachController');

router.get('/:beach', BeachController.getForecast);

module.exports = router;