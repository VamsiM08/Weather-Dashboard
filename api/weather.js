/**
 * Weather API helper functions using Open-Meteo APIs.
 * No API keys are required for non-commercial usage.
 */

const WeatherAPI = {
  // Base URLs
  GEOCODING_URL: 'https://geocoding-api.open-meteo.com/v1/search',
  FORECAST_URL: 'https://api.open-meteo.com/v1/forecast',
  AIR_QUALITY_URL: 'https://air-quality-api.open-meteo.com/v1/air-quality',

  /**
   * Search for locations matching the query.
   * Supports city names, states, countries, and zip codes.
   * @param {string} query 
   * @returns {Promise<Array>}
   */
  async searchCities(query) {
    if (!query || query.trim().length < 2) return [];
    
    try {
      const url = `${this.GEOCODING_URL}?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Geocoding service unavailable');
      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error('Error searching cities:', error);
      throw error;
    }
  },

  /**
   * Get weather data (current, hourly forecast, and 7-day forecast)
   * @param {number} lat 
   * @param {number} lon 
   * @param {string} unit 'celsius' or 'fahrenheit'
   * @returns {Promise<Object>}
   */
  async getWeatherData(lat, lon, unit = 'celsius') {
    try {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'is_day',
          'precipitation',
          'rain',
          'showers',
          'snowfall',
          'weather_code',
          'cloud_cover',
          'pressure_msl',
          'wind_speed_10m',
          'wind_direction_10m',
          'wind_gusts_10m',
          'uv_index',
          'visibility',
          'dew_point_2m'
        ].join(','),
        hourly: [
          'temperature_2m',
          'relative_humidity_2m',
          'precipitation_probability',
          'precipitation',
          'weather_code',
          'wind_speed_10m'
        ].join(','),
        daily: [
          'weather_code',
          'temperature_2m_max',
          'temperature_2m_min',
          'apparent_temperature_max',
          'apparent_temperature_min',
          'sunrise',
          'sunset',
          'daylight_duration',
          'uv_index_max',
          'precipitation_sum',
          'precipitation_probability_max',
          'wind_speed_10m_max'
        ].join(','),
        temperature_unit: unit,
        wind_speed_unit: 'kmh',
        precipitation_unit: 'mm',
        timezone: 'auto'
      });

      const url = `${this.FORECAST_URL}?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Weather API service unavailable');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      throw error;
    }
  },

  /**
   * Get air quality details (AQI, PM2.5, PM10)
   * @param {number} lat 
   * @param {number} lon 
   * @returns {Promise<Object>}
   */
  async getAirQualityData(lat, lon) {
    try {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: 'pm10,pm2_5,us_aqi,european_aqi',
        timezone: 'auto'
      });
      const url = `${this.AIR_QUALITY_URL}?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Air Quality API service unavailable');
      const data = await response.json();
      return data.current;
    } catch (error) {
      console.error('Error fetching air quality data:', error);
      // Return fallback object rather than crashing if AQI fails
      return { us_aqi: 0, pm2_5: 0, pm10: 0 };
    }
  },

  /**
   * Translates an Open-Meteo weather code into a readable description and a suitable Lucide icon name.
   * @param {number} code 
   * @param {number} isDay 
   * @returns {Object}
   */
  getWeatherDetailsByCode(code, isDay = 1) {
    const codeMap = {
      0: { text: 'Clear Sky', icon: isDay ? 'sun' : 'moon', class: 'sunny' },
      1: { text: 'Mainly Clear', icon: isDay ? 'cloud-sun' : 'cloud-moon', class: 'cloudy' },
      2: { text: 'Partly Cloudy', icon: isDay ? 'cloud-sun' : 'cloud-moon', class: 'cloudy' },
      3: { text: 'Overcast', icon: 'cloud', class: 'cloudy' },
      45: { text: 'Foggy', icon: 'cloud-fog', class: 'fog' },
      48: { text: 'Depositing Rime Fog', icon: 'cloud-fog', class: 'fog' },
      51: { text: 'Light Drizzle', icon: 'cloud-drizzle', class: 'rainy' },
      53: { text: 'Moderate Drizzle', icon: 'cloud-drizzle', class: 'rainy' },
      55: { text: 'Dense Drizzle', icon: 'cloud-drizzle', class: 'rainy' },
      56: { text: 'Light Freezing Drizzle', icon: 'cloud-hail', class: 'snowy' },
      57: { text: 'Dense Freezing Drizzle', icon: 'cloud-hail', class: 'snowy' },
      61: { text: 'Slight Rain', icon: 'cloud-rain', class: 'rainy' },
      63: { text: 'Moderate Rain', icon: 'cloud-rain', class: 'rainy' },
      65: { text: 'Heavy Rain', icon: 'cloud-rain', class: 'rainy' },
      66: { text: 'Light Freezing Rain', icon: 'cloud-hail', class: 'snowy' },
      67: { text: 'Heavy Freezing Rain', icon: 'cloud-hail', class: 'snowy' },
      71: { text: 'Slight Snow', icon: 'snowflake', class: 'snowy' },
      73: { text: 'Moderate Snow', icon: 'snowflake', class: 'snowy' },
      75: { text: 'Heavy Snow', icon: 'snowflake', class: 'snowy' },
      77: { text: 'Snow Grains', icon: 'snowflake', class: 'snowy' },
      80: { text: 'Slight Rain Showers', icon: 'cloud-drizzle', class: 'rainy' },
      81: { text: 'Moderate Rain Showers', icon: 'cloud-rain', class: 'rainy' },
      82: { text: 'Violent Rain Showers', icon: 'cloud-rain', class: 'rainy' },
      85: { text: 'Slight Snow Showers', icon: 'snowflake', class: 'snowy' },
      86: { text: 'Heavy Snow Showers', icon: 'snowflake', class: 'snowy' },
      95: { text: 'Thunderstorm', icon: 'cloud-lightning', class: 'thunderstorm' },
      96: { text: 'Thunderstorm with Hail', icon: 'cloud-lightning', class: 'thunderstorm' },
      99: { text: 'Thunderstorm with Heavy Hail', icon: 'cloud-lightning', class: 'thunderstorm' }
    };
    return codeMap[code] || { text: 'Unknown', icon: 'help-circle', class: 'cloudy' };
  },

  /**
   * Generates weather alerts based on metrics and code.
   * @param {Object} weatherData 
   * @param {Object} aqiData 
   * @returns {Array<Object>}
   */
  generateAlerts(weatherData, aqiData) {
    const alerts = [];
    if (!weatherData || !weatherData.current) return alerts;

    const current = weatherData.current;
    const daily = weatherData.daily;
    
    // Check Temperature
    const temp = current.temperature_2m;
    const isFahrenheit = weatherData.current_units.temperature_2m.includes('F');
    const tempC = isFahrenheit ? (temp - 32) * 5/9 : temp;

    if (tempC >= 38) {
      alerts.push({
        type: 'danger',
        title: 'Heat Wave Warning',
        message: `Extreme heat observed: ${temp.toFixed(1)}°${isFahrenheit ? 'F' : 'C'}. Stay hydrated and avoid direct sunlight.`
      });
    } else if (tempC <= 0) {
      alerts.push({
        type: 'warning',
        title: 'Freeze Advisory',
        message: `Sub-zero temperatures detected: ${temp.toFixed(1)}°${isFahrenheit ? 'F' : 'C'}. Risk of frostbite and icy roads.`
      });
    }

    // Check Wind Speed
    const windSpeed = current.wind_speed_10m; // km/h
    if (windSpeed >= 50) {
      alerts.push({
        type: 'danger',
        title: 'High Wind Warning',
        message: `Severe wind speed of ${windSpeed.toFixed(1)} km/h. Secure loose objects and expect travel delays.`
      });
    }

    // Check Precipitation / Storm
    const code = current.weather_code;
    if ([95, 96, 99].includes(code)) {
      alerts.push({
        type: 'danger',
        title: 'Thunderstorm Warning',
        message: 'Active lightning storms in your area. Seek shelter indoors immediately.'
      });
    } else if (current.precipitation > 10 || (daily && daily.precipitation_sum && daily.precipitation_sum[0] > 40)) {
      alerts.push({
        type: 'warning',
        title: 'Heavy Rain Warning',
        message: 'Intense rain volume may lead to localized flash flooding. Exercise caution.'
      });
    }

    // Check UV Index
    const uv = current.uv_index || (daily && daily.uv_index_max ? daily.uv_index_max[0] : 0);
    if (uv >= 8) {
      alerts.push({
        type: 'warning',
        title: 'High UV Exposure Alert',
        message: `UV Index is extremely high (${uv.toFixed(1)}). Wear sunscreen, hats, and sunglasses.`
      });
    }

    // Check Air Quality
    if (aqiData && aqiData.us_aqi > 100) {
      const aqi = aqiData.us_aqi;
      let level = 'Unhealthy for Sensitive Groups';
      let type = 'warning';
      if (aqi > 150) {
        level = 'Unhealthy';
        type = 'danger';
      }
      alerts.push({
        type: type,
        title: `Air Quality Alert: ${level}`,
        message: `Air Quality Index is ${aqi} (PM2.5: ${aqiData.pm2_5}µg/m³). Outdoor activities should be restricted.`
      });
    }

    return alerts;
  },

  /**
   * Translates degrees to compass direction.
   * @param {number} deg 
   * @returns {string}
   */
  getWindDirection(deg) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const val = Math.floor((deg / 22.5) + 0.5);
    return directions[val % 16];
  }
};
