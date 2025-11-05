const fs = require('fs').promises;
const path = require('path');

class WaveCacheService {
  constructor() {
    this.cacheFile = path.join(__dirname, '../data/waveCache.json');
  }

  async saveBeachData(beachId, beachName, currentConditions, forecast) {
    try {
      // Read current cache
      let cache = await this.readCache();
      
      // Find existing beach or create new one
      let beachIndex = cache.beaches.findIndex(b => b._id === beachId);
      
      const beachData = {
        _id: beachId,
        name: beachName,
        currentConditions: {
          waveHeight: currentConditions.waveHeight,
          suitability: currentConditions.suitability,
          timestamp: new Date().toISOString()
        },
        forecast: forecast || [],
        lastUpdated: new Date().toISOString()
      };

      if (beachIndex >= 0) {
        // Update existing beach
        cache.beaches[beachIndex] = beachData;
      } else {
        // Add new beach
        cache.beaches.push(beachData);
      }

      // Update global timestamp
      cache.lastUpdated = new Date().toISOString();

      // Write to file
      await this.writeCache(cache);
      
      console.log(`📝 Cached data for beach: ${beachName.en || beachName}`);
      
    } catch (error) {
      console.error('❌ Error saving to wave cache:', error.message);
    }
  }

  async getAllBeachData() {
    try {
      const cache = await this.readCache();
      return cache.beaches;
    } catch (error) {
      console.error('❌ Error reading wave cache:', error.message);
      return [];
    }
  }

  async getBeachData(beachId) {
    try {
      const cache = await this.readCache();
      return cache.beaches.find(b => b._id === beachId) || null;
    } catch (error) {
      console.error('❌ Error reading beach from cache:', error.message);
      return null;
    }
  }

  async readCache() {
    try {
      await fs.access(this.cacheFile);
      const data = await fs.readFile(this.cacheFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // If file doesn't exist, return default structure
      return {
        lastUpdated: null,
        beaches: []
      };
    }
  }

  async writeCache(data) {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.cacheFile);
      await fs.mkdir(dir, { recursive: true });
      
      // Write file with pretty formatting
      await fs.writeFile(this.cacheFile, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
      console.error('❌ Error writing wave cache:', error.message);
      throw error;
    }
  }

  async getCacheStats() {
    try {
      const cache = await this.readCache();
      return {
        totalBeaches: cache.beaches.length,
        lastUpdated: cache.lastUpdated,
        cacheFile: this.cacheFile
      };
    } catch (error) {
      return {
        totalBeaches: 0,
        lastUpdated: null,
        cacheFile: this.cacheFile,
        error: error.message
      };
    }
  }
}

module.exports = new WaveCacheService();