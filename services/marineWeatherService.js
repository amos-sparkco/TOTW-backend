const axios = require('axios');

class MarineWeatherService {
  constructor() {
    this.baseUrl = 'https://marine-api.open-meteo.com/v1/marine';
    this.cache = new Map();
    this.cacheTimeout = 4 * 60 * 60 * 1000; // 4 hours in milliseconds
  }

  // Israeli beach areas with coordinates
  getBeachAreas() {
    return [
      {
        id: 'nahariya',
        name: { en: 'Nahariya', he: 'נהריה' },
        location: { 
          city: { en: 'Nahariya', he: 'נהריה' },
          coordinates: { lat: 33.009, lng: 35.098 }
        },
        beaches: ['Sokolov Beach', 'Betzet Beach', 'Nahariya Beach'],
        description: { 
          en: 'Israel\'s northernmost coastal city with powerful waves and deep tubes',
          he: 'העיר החופית הצפונית של ישראל עם גלים חזקים וצינורות עמוקים'
        }
      },
      {
        id: 'acre',
        name: { en: 'Acre', he: 'עכו' },
        location: { 
          city: { en: 'Acre', he: 'עכו' },
          coordinates: { lat: 32.933, lng: 35.083 }
        },
        beaches: ['Mifalim Beach', 'Argaman Beach', 'Palman Beach'],
        description: { 
          en: 'Ancient coastal city with diverse beach breaks and historical charm',
          he: 'עיר חוף עתיקה עם שבירות חוף מגוונות וקסם היסטורי'
        }
      },
      {
        id: 'haifa-acre',
        name: { en: 'Haifa/Acre', he: 'חיפה/עכו' },
        location: { 
          city: { en: 'Haifa', he: 'חיפה' },
          coordinates: { lat: 32.794, lng: 34.990 }
        },
        beaches: ['Bat Galim', 'BackDoor', 'Casino'],
        description: { 
          en: 'Northern Israel\'s premier surf spot with reef breaks',
          he: 'אתר הגלישה המוביל בצפון ישראל עם שבירת שונית'
        }
      },
      {
        id: 'netanya-poleg',
        name: { en: 'Netanya/Poleg', he: 'נתניה/פולג' },
        location: { 
          city: { en: 'Netanya', he: 'נתניה' },
          coordinates: { lat: 32.333, lng: 34.867 }
        },
        beaches: ['Kontiki Beach', 'Poleg Beach', 'Sironit'],
        description: { 
          en: 'City of surfing with variety of breaks',
          he: 'עיר הגלישה עם מגוון שבירות'
        }
      },
      {
        id: 'herzliya',
        name: { en: 'Herzliya', he: 'הרצליה' },
        location: { 
          city: { en: 'Herzliya', he: 'הרצליה' },
          coordinates: { lat: 32.166, lng: 34.843 }
        },
        beaches: ['Marina Beach', 'Zvulun Beach', 'Dabush Beach'],
        description: { 
          en: 'Upscale coastal area with marina breaks',
          he: 'אזור חוף יוקרתי עם שבירות מרינה'
        }
      },
      {
        id: 'tel-aviv-north',
        name: { en: 'Tel Aviv North', he: 'תל אביב צפון' },
        location: { 
          city: { en: 'Tel Aviv', he: 'תל אביב' },
          coordinates: { lat: 32.109, lng: 34.855 }
        },
        beaches: ['Hilton Beach', 'Maaravi Beach', 'Gordon Beach'],
        description: { 
          en: 'Tel Aviv\'s most popular surf beaches',
          he: 'חופי הגלישה הפופולריים של תל אביב'
        }
      },
      {
        id: 'tel-aviv-south',
        name: { en: 'Tel Aviv South', he: 'תל אביב דרום' },
        location: { 
          city: { en: 'Tel Aviv', he: 'תל אביב' },
          coordinates: { lat: 32.066, lng: 34.777 }
        },
        beaches: ['Dolphinarium', 'Marina', 'Charles Clore'],
        description: { 
          en: 'Southern Tel Aviv beaches with consistent waves',
          he: 'חופי תל אביב הדרומיים עם גלים עקביים'
        }
      },
      {
        id: 'ashdod',
        name: { en: 'Ashdod', he: 'אשדוד' },
        location: { 
          city: { en: 'Ashdod', he: 'אשדוד' },
          coordinates: { lat: 31.801, lng: 34.643 }
        },
        beaches: ['Goote Beach', 'Marina Break', 'Lido Beach'],
        description: { 
          en: 'Southern coast with marina jetties',
          he: 'חוף דרומי עם רציפי מרינה'
        }
      },
      {
        id: 'ashkelon',
        name: { en: 'Ashkelon', he: 'אשקלון' },
        location: { 
          city: { en: 'Ashkelon', he: 'אשקלון' },
          coordinates: { lat: 31.669, lng: 34.574 }
        },
        beaches: ['Delilah Beach', 'Barne\'a Beach'],
        description: { 
          en: 'Ancient coastal city with reliable surf',
          he: 'עיר חוף עתיקה עם גלישה אמינה'
        }
      },
      {
        id: 'eilat',
        name: { en: 'Eilat', he: 'אילת' },
        location: { 
          city: { en: 'Eilat', he: 'אילת' },
          coordinates: { lat: 29.557, lng: 34.952 }
        },
        beaches: ['Green Beach', 'Coral Beach'],
        description: { 
          en: 'Red Sea resort town with unique conditions',
          he: 'עיר נופש בים סוף עם תנאים ייחודיים'
        }
      }
    ];
  }

  // Get cached data or fetch new data
  async getMarineData(lat, lng, areaId) {
    const cacheKey = `${areaId}_${lat}_${lng}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
      console.log(`📊 Using cached marine data for ${areaId}`);
      return cached.data;
    }

    try {
      console.log(`🌊 Fetching fresh marine data for ${areaId} (${lat}, ${lng})`);
      const response = await axios.get(this.baseUrl, {
        params: {
          latitude: lat,
          longitude: lng,
          hourly: [
            'wave_height',
            'wave_direction', 
            'wave_period',
            'wind_wave_height',
            'swell_wave_height'
          ].join(','),
          timezone: 'Asia/Jerusalem',
          forecast_days: 14
        },
        timeout: 10000 // 10 second timeout
      });

      const data = this.processMarineData(response.data, areaId);
      
      // Cache the data
      this.cache.set(cacheKey, {
        data: data,
        timestamp: Date.now()
      });

      return data;
    } catch (error) {
      console.error(`❌ Error fetching marine data for ${areaId}:`, error.message);
      
      // Return cached data if available, even if expired
      if (cached) {
        console.log(`⚠️ Using expired cache for ${areaId} due to API error`);
        return cached.data;
      }
      
      // Return fallback data
      return this.getFallbackData(areaId);
    }
  }

  // Process raw marine API data into our format
  processMarineData(rawData, areaId) {
    const hourly = rawData.hourly;
    const currentIndex = 0; // First hour is "current"
    
    // Get current conditions
    const currentConditions = {
      waveHeight: hourly.wave_height[currentIndex] || 0,
      waveDirection: hourly.wave_direction[currentIndex] || 0,
      wavePeriod: hourly.wave_period[currentIndex] || 0,
      windWaveHeight: hourly.wind_wave_height[currentIndex] || 0,
      swellWaveHeight: hourly.swell_wave_height[currentIndex] || 0,
      lastUpdated: new Date().toISOString(),
      suitability: this.calculateSuitability(
        hourly.wave_height[currentIndex],
        hourly.wave_period[currentIndex],
        hourly.wind_wave_height[currentIndex]
      )
    };

    // Get 14-day forecast (every 6 hours)
    const forecast = [];
    for (let i = 0; i < Math.min(hourly.time.length, 336); i += 6) {
      if (i < hourly.time.length) {
        forecast.push({
          time: hourly.time[i],
          waveHeight: hourly.wave_height[i] || 0,
          waveDirection: hourly.wave_direction[i] || 0,
          wavePeriod: hourly.wave_period[i] || 0,
          suitability: this.calculateSuitability(
            hourly.wave_height[i],
            hourly.wave_period[i],
            hourly.wind_wave_height[i]
          )
        });
      }
    }

    return {
      areaId,
      currentConditions,
      forecast,
      coordinates: {
        latitude: rawData.latitude,
        longitude: rawData.longitude
      },
      timezone: rawData.timezone,
      fetchedAt: new Date().toISOString()
    };
  }

  // Calculate surf suitability based on wave conditions
  calculateSuitability(waveHeight, wavePeriod, windWaveHeight) {
    if (!waveHeight || waveHeight < 0.3) return 'poor';
    
    const height = parseFloat(waveHeight);
    const period = parseFloat(wavePeriod) || 8; // Default period if missing
    const windWave = parseFloat(windWaveHeight) || 0;
    
    // Ideal conditions for surfing in Mediterranean
    if (height >= 1.5 && height <= 3.0 && period >= 8 && windWave < height * 0.7) {
      return 'excellent';
    } else if (height >= 1.0 && height <= 4.0 && period >= 6) {
      return 'good';
    } else if (height >= 0.5 && height <= 5.0) {
      return 'fair';
    } else {
      return 'poor';
    }
  }

  // Fallback data if API fails
  getFallbackData(areaId) {
    return {
      areaId,
      currentConditions: {
        waveHeight: 1.0,
        waveDirection: 270,
        wavePeriod: 8,
        windWaveHeight: 0.8,
        swellWaveHeight: 0.2,
        lastUpdated: new Date().toISOString(),
        suitability: 'fair'
      },
      forecast: [],
      coordinates: { latitude: 32.0, longitude: 34.8 },
      timezone: 'Asia/Jerusalem',
      fetchedAt: new Date().toISOString(),
      fallback: true
    };
  }

  // Get all beach areas with current marine data
  async getAllBeachData() {
    const areas = this.getBeachAreas();
    const results = [];

    for (const area of areas) {
      try {
        const marineData = await this.getMarineData(
          area.location.coordinates.lat,
          area.location.coordinates.lng,
          area.id
        );

        results.push({
          _id: area.id,
          name: area.name,
          location: area.location,
          beaches: area.beaches,
          description: area.description,
          currentConditions: marineData.currentConditions,
          forecast: marineData.forecast,
          coordinates: marineData.coordinates,
          lastFetched: marineData.fetchedAt
        });
      } catch (error) {
        console.error(`Failed to get data for ${area.id}:`, error.message);
      }
    }

    return results;
  }

  // Clear cache (useful for testing)
  clearCache() {
    this.cache.clear();
    console.log('🗑️ Marine weather cache cleared');
  }
}

module.exports = MarineWeatherService;