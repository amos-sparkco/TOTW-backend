const axios = require('axios');
const waveCacheService = require('./waveCacheService');

class WaveService {
  constructor() {
    this.baseURL = process.env.WAVE_API_URL || 'https://api.stormglass.io/v2';
    this.apiKey = process.env.WAVE_API_KEY;
  }

  calculateSuitability(waveHeight) {
    if (waveHeight >= 1.5 && waveHeight <= 3.0) return 'excellent';
    if (waveHeight >= 1.0 && waveHeight <= 4.0) return 'good';
    if (waveHeight >= 0.5 && waveHeight <= 5.0) return 'fair';
    return 'poor';
  }

  async fetchLiveWaveData(lat, lng) {
    try {
      const params = {
        lat,
        lng,
        params: 'waveHeight',
        start: Math.floor(Date.now() / 1000),
        end: Math.floor(Date.now() / 1000) + 3600
      };

      const response = await axios.get(`${this.baseURL}/weather/point`, {
        params,
        headers: {
          'Authorization': this.apiKey
        }
      });

      const data = response.data;
      const currentWave = data.hours[0]?.waveHeight?.sg || 0;
      
      return {
        waveHeight: parseFloat(currentWave.toFixed(2)),
        suitability: this.calculateSuitability(currentWave),
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error fetching wave data:', error.message);
      return {
        waveHeight: 0,
        suitability: 'unknown',
        timestamp: new Date(),
        error: 'Data unavailable'
      };
    }
  }

  async fetchForecast(lat, lng, days = 7) {
    try {
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + (days * 24 * 3600);

      const params = {
        lat,
        lng,
        params: 'waveHeight',
        start: startTime,
        end: endTime
      };

      const response = await axios.get(`${this.baseURL}/weather/point`, {
        params,
        headers: {
          'Authorization': this.apiKey
        }
      });

      return this.processForecastData(response.data);
    } catch (error) {
      console.error('Error fetching forecast data:', error.message);
      return [];
    }
  }

  processForecastData(data) {
    const forecast = [];
    const hours = data.hours || [];

    for (let day = 0; day < 7; day++) {
      const date = new Date();
      date.setDate(date.getDate() + day);
      date.setHours(0, 0, 0, 0);

      const morningIndex = day * 24 + 6;  // 6 AM
      const noonIndex = day * 24 + 12;    // 12 PM  
      const eveningIndex = day * 24 + 18; // 6 PM

      const morningWave = hours[morningIndex]?.waveHeight?.sg || 0;
      const noonWave = hours[noonIndex]?.waveHeight?.sg || 0;
      const eveningWave = hours[eveningIndex]?.waveHeight?.sg || 0;

      forecast.push({
        date,
        morning: {
          waveHeight: parseFloat(morningWave.toFixed(2)),
          suitability: this.calculateSuitability(morningWave)
        },
        noon: {
          waveHeight: parseFloat(noonWave.toFixed(2)),
          suitability: this.calculateSuitability(noonWave)
        },
        evening: {
          waveHeight: parseFloat(eveningWave.toFixed(2)),
          suitability: this.calculateSuitability(eveningWave)
        }
      });
    }

    return forecast;
  }

}

module.exports = new WaveService();