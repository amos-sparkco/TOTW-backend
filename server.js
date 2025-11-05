const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const scheduler = require('./services/scheduler');
require('dotenv').config();

const beachRoutes = require('./routes/beaches');
const waveRoutes = require('./routes/waves');
const forecastRoutes = require('./routes/forecast');
const notificationRoutes = require('./routes/notifications');
const waveCacheService = require('./services/waveCacheService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Connect to MongoDB
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }).then(() => {
    console.log('📊 Connected to MongoDB');
  }).catch((error) => {
    console.warn('⚠️ MongoDB connection failed:', error.message);
  });
} else {
  console.warn('⚠️ No MONGODB_URI provided - database features disabled');
}

// Routes
app.get('/ping', (req, res) => {
  res.json({ message: 'pong', timestamp: new Date().toISOString() });
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'Tali On The Wave API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.use('/beaches', beachRoutes);
app.use('/waves', waveRoutes);
app.use('/forecast', forecastRoutes);
app.use('/notifications', notificationRoutes);

// Wave Cache API - Shows latest cached wave data that matches browser display
app.get('/cache/waves', async (req, res) => {
  try {
    const beaches = await waveCacheService.getAllBeachData();
    const stats = await waveCacheService.getCacheStats();
    
    res.json({
      meta: {
        message: 'Latest wave data cache - matches browser display exactly',
        totalBeaches: stats.totalBeaches,
        lastUpdated: stats.lastUpdated,
        cacheFile: stats.cacheFile
      },
      beaches: beaches
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cache data', details: error.message });
  }
});

app.get('/cache/stats', async (req, res) => {
  try {
    const stats = await waveCacheService.getCacheStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cache stats', details: error.message });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`🌊 Tali On The Wave API running on port ${PORT}`);
  
  // Start the scheduler after server starts
  if (process.env.NODE_ENV !== 'test') {
    scheduler.start();
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  scheduler.stop();
  process.exit(0);
});

module.exports = app;