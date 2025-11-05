const Beach = require('../models/Beach');
const waveService = require('../services/waveService');
const { israelBeaches } = require('../services/beachData');
const MarineWeatherService = require('../services/marineWeatherService');
const waveCacheService = require('../services/waveCacheService');
const notificationService = require('../services/notificationService');

const marineWeatherService = new MarineWeatherService();

// Hebrew beach name mappings
const getHebrewBeachName = (englishName) => {
  const hebrewNames = {
    // Nahariya beaches
    'Sokolov Beach': 'חוף סוקולוב',
    'Betzet Beach': 'חוף בצת',
    'Nahariya Beach': 'חוף נהריה',
    
    // Acre beaches
    'Mifalim Beach': 'חוף מפלים',
    'Argaman Beach': 'חוף ארגמן',
    'Palman Beach': 'חוף פלמן',
    
    // Haifa/Acre beaches
    'Bat Galim': 'בת גלים',
    'BackDoor': 'בק דור',
    'Casino': 'קזינו',
    
    // Netanya/Poleg beaches
    'Kontiki Beach': 'חוף קונטיקי',
    'Poleg Beach': 'חוף פולג',
    'Sironit': 'שרונית',
    
    // Herzliya beaches
    'Marina Beach': 'חוף המרינה',
    'Zvulun Beach': 'חוף זבולון',
    'Dabush Beach': 'חוף דבוש',
    
    // Tel Aviv North beaches
    'Hilton Beach': 'חוף הילטון',
    'Maaravi Beach': 'חוף מערבי',
    'Gordon Beach': 'חוף גורדון',
    
    // Tel Aviv South beaches
    'Dolphinarium': 'דולפינריום',
    'Marina': 'מרינה',
    'Charles Clore': 'צ\'רלס קלור',
    
    // Ashdod beaches
    'Goote Beach': 'חוף גוטה',
    'Marina Break': 'שבירת המרינה',
    'Lido Beach': 'חוף לידו',
    
    // Ashkelon beaches
    'Delilah Beach': 'חוף דלילה',
    'Barne\'a Beach': 'חוף ברנע',
    
    // Eilat beaches
    'Green Beach': 'החוף הירוק',
    'Coral Beach': 'חוף האלמוגים'
  };
  
  return hebrewNames[englishName] || englishName;
};

const BeachController = {
  async getAllBeaches(req, res) {
    try {
      console.log('🏖️ Reading beach data from cache...');

      // Get cached beach data instead of fetching fresh data
      const cachedBeaches = await waveCacheService.getAllBeachData();

      if (!cachedBeaches || cachedBeaches.length === 0) {
        return res.status(500).json({ error: 'No cached beach data available' });
      }

      // Add missing location data that frontend expects
      const beaches = cachedBeaches.map(beach => {
        const cityName = beach._id.split('-')[0]; // Extract city from ID
        const cityMap = {
          'nahariya': { en: 'Nahariya', he: 'נהריה' },
          'acre': { en: 'Acre', he: 'עכו' },
          'haifa': { en: 'Haifa', he: 'חיפה' },
          'netanya': { en: 'Netanya', he: 'נתניה' },
          'herzliya': { en: 'Herzliya', he: 'הרצליה' },
          'tel': { en: 'Tel Aviv', he: 'תל אביב' },
          'ashdod': { en: 'Ashdod', he: 'אשדוד' },
          'ashkelon': { en: 'Ashkelon', he: 'אשקלון' },
          'eilat': { en: 'Eilat', he: 'אילת' }
        };

        return {
          ...beach,
          location: {
            latitude: 32.0,
            longitude: 34.8,
            city: cityMap[cityName] || { en: 'Unknown', he: 'לא ידוע' }
          }
        };
      });

      console.log(`✅ Successfully loaded ${beaches.length} beaches from cache`);

      // Check for good/excellent conditions and send notifications immediately
      console.log('📧 Checking for excellent conditions and sending notifications...');
      await notificationService.checkAndNotifyGoodConditions(beaches);

      res.json(beaches);
    } catch (error) {
      console.error('❌ Error fetching beaches:', error.message);
      res.status(500).json({ error: 'Failed to fetch beaches', details: error.message });
    }
  },

  async getBeachById(req, res) {
    try {
      const beach = await Beach.findById(req.params.id);
      
      if (!beach) {
        return res.status(404).json({ error: 'Beach not found' });
      }

      res.json(beach);
    } catch (error) {
      console.error('Error fetching beach:', error);
      res.status(500).json({ error: 'Failed to fetch beach' });
    }
  },

  async getWaveData(req, res) {
    try {
      const { beach: beachParam } = req.params;
      
      let beach;
      if (beachParam.match(/^[0-9a-fA-F]{24}$/)) {
        beach = await Beach.findById(beachParam);
      } else {
        beach = await Beach.findOne({
          $or: [
            { 'name.en': new RegExp(beachParam, 'i') },
            { 'name.he': new RegExp(beachParam, 'i') }
          ]
        });
      }

      if (!beach) {
        return res.status(404).json({ error: 'Beach not found' });
      }

      // Get fresh marine data
      const areaId = beach._id.split('-')[0]; // Extract area ID from beach ID
      const marineData = await marineWeatherService.getMarineData(
        beach.location.latitude,
        beach.location.longitude,
        areaId
      );

      // Update beach with fresh data
      beach.currentConditions = marineData.currentConditions;
      await beach.save();

      // Save to JSON cache
      await waveCacheService.saveBeachData(
        beach._id,
        beach.name,
        beach.currentConditions,
        beach.forecast
      );

      res.json({
        beach: beach.name,
        location: beach.location,
        currentConditions: beach.currentConditions
      });
    } catch (error) {
      console.error('Error fetching wave data:', error);
      res.status(500).json({ error: 'Failed to fetch wave data' });
    }
  },

  async getForecast(req, res) {
    try {
      const { beach: beachParam } = req.params;
      
      let beach;
      if (beachParam.match(/^[0-9a-fA-F]{24}$/)) {
        beach = await Beach.findById(beachParam);
      } else {
        beach = await Beach.findOne({
          $or: [
            { 'name.en': new RegExp(beachParam, 'i') },
            { 'name.he': new RegExp(beachParam, 'i') }
          ]
        });
      }

      if (!beach) {
        return res.status(404).json({ error: 'Beach not found' });
      }

      // Get fresh marine data with forecast
      const areaId = beach._id.split('-')[0]; // Extract area ID from beach ID
      const marineData = await marineWeatherService.getMarineData(
        beach.location.latitude,
        beach.location.longitude,
        areaId
      );

      // Update beach with fresh forecast data
      beach.forecast = marineData.forecast;
      await beach.save();

      // Save to JSON cache
      await waveCacheService.saveBeachData(
        beach._id,
        beach.name,
        beach.currentConditions,
        beach.forecast
      );

      res.json({
        beach: beach.name,
        location: beach.location,
        forecast: beach.forecast
      });
    } catch (error) {
      console.error('Error fetching forecast:', error);
      res.status(500).json({ error: 'Failed to fetch forecast' });
    }
  },

  async initializeBeaches() {
    try {
      const beaches = [];
      
      // Get real beach area data from marine service
      const beachAreas = await marineWeatherService.getAllBeachData();
      
      for (const areaData of beachAreas) {
        // Create beach entries for each beach in the area
        for (const beachName of areaData.beaches) {
          const beach = new Beach({
            _id: `${areaData._id}-${beachName.toLowerCase().replace(/\s+/g, '-')}`,
            name: {
              en: beachName,
              he: beachName // Will be updated with proper Hebrew names later
            },
            location: {
              latitude: areaData.coordinates.latitude,
              longitude: areaData.coordinates.longitude,
              city: areaData.location.city
            },
            description: areaData.description,
            currentConditions: areaData.currentConditions,
            forecast: areaData.forecast,
            history: [],
            isActive: true,
            difficulty: 'intermediate', // Default difficulty
            facilities: [], // Will be updated later
            bestConditions: {
              windDirection: ['W', 'SW', 'NW'],
              waveHeight: { min: 1, max: 3 },
              tidePreference: 'any'
            }
          });
          
          await beach.save();
          beaches.push(beach);
        }
      }

      console.log(`✅ Initialized ${beaches.length} beaches from ${beachAreas.length} areas`);
      return beaches;
    } catch (error) {
      console.error('Error initializing beaches:', error);
      throw error;
    }
  },

  async updateAllBeaches() {
    try {
      const beaches = await Beach.find({ isActive: true });
      const updatePromises = beaches.map(async (beach) => {
        try {
          // Extract area ID from beach ID
          const areaId = beach._id.split('-')[0];
          
          const marineData = await marineWeatherService.getMarineData(
            beach.location.latitude,
            beach.location.longitude,
            areaId
          );

          // Add current conditions to history
          beach.history.push({
            timestamp: marineData.currentConditions.lastUpdated,
            waveHeight: marineData.currentConditions.waveHeight,
            suitability: marineData.currentConditions.suitability
          });

          // Keep only last 24 hours of history
          if (beach.history.length > 24) {
            beach.history = beach.history.slice(-24);
          }

          // Update current conditions and forecast
          beach.currentConditions = marineData.currentConditions;
          beach.forecast = marineData.forecast;

          await beach.save();
          
          // Save to JSON cache
          await waveCacheService.saveBeachData(
            beach._id,
            beach.name,
            beach.currentConditions,
            beach.forecast
          );
          
          return beach;
        } catch (error) {
          console.error(`Error updating ${beach.name.en}:`, error.message);
          return null;
        }
      });

      const results = await Promise.all(updatePromises);
      const successCount = results.filter(r => r !== null).length;
      
      console.log(`📊 Updated ${successCount}/${beaches.length} beaches with real marine data`);
      return results.filter(r => r !== null);
    } catch (error) {
      console.error('Error updating all beaches:', error);
      throw error;
    }
  }
};

module.exports = BeachController;