/* ==========================================================================
   SKYFLOW APPLICATION SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- Core Application State ---
  const state = {
    tempUnit: localStorage.getItem('skyflow_temp_unit') || 'celsius', // 'celsius' or 'fahrenheit'
    theme: localStorage.getItem('skyflow_theme') || 'dark', // 'dark' or 'light'
    favorites: JSON.parse(localStorage.getItem('skyflow_favorites')) || [], // Array of {name, country, lat, lon}
    recents: JSON.parse(localStorage.getItem('skyflow_recents')) || [], // Array of {name, country, lat, lon}
    currentCity: null, // Active city details: {name, country, lat, lon}
    weatherData: null,
    aqiData: null,
    mapOverlay: 'rain', // 'rain', 'temp', 'wind', 'clouds'
    refreshIntervalId: null,
    suggestionsDebounceTimer: null
  };

  const DEFAULT_CITY = {
    name: 'London',
    country: 'United Kingdom',
    lat: 51.5074,
    lon: -0.1278
  };

  // --- DOM Elements ---
  const DOM = {
    body: document.body,
    loadingOverlay: document.getElementById('loading-overlay'),
    dynamicGreeting: document.getElementById('dynamic-greeting'),
    searchForm: document.getElementById('search-form'),
    searchInput: document.getElementById('search-input'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    searchBtn: document.getElementById('search-btn'),
    suggestionsList: document.getElementById('suggestions-list'),
    geoBtn: document.getElementById('geo-btn'),
    favoriteBtn: document.getElementById('favorite-btn'),
    favoriteIcon: document.getElementById('favorite-icon'),
    unitToggle: document.getElementById('unit-toggle'),
    themeToggle: document.getElementById('theme-toggle'),
    recentsList: document.getElementById('recents-list'),
    favoritesList: document.getElementById('favorites-list'),
    alertsBanner: document.getElementById('alerts-banner-container'),
    alertsList: document.getElementById('alerts-list'),
    
    // Current Weather
    locationName: document.getElementById('location-name'),
    currentDate: document.getElementById('current-date'),
    currentTime: document.getElementById('current-time'),
    currentTemp: document.getElementById('current-temp'),
    mainWeatherIcon: document.getElementById('main-weather-icon'),
    weatherDesc: document.getElementById('weather-desc'),
    feelsLikeVal: document.getElementById('feels-like-val'),
    humidityVal: document.getElementById('humidity-val'),
    windSpeedVal: document.getElementById('wind-speed-val'),
    weatherAnimations: document.getElementById('weather-animations'),
    
    // Lists
    forecast7DayList: document.getElementById('forecast-7day-list'),
    hourlyForecastContainer: document.getElementById('hourly-forecast-container'),
    
    // Map
    windyIframe: document.getElementById('windy-iframe'),
    mapLayersTabs: document.getElementById('map-layers-tabs'),
    
    // Highlights
    aqiScoreVal: document.getElementById('aqi-score-val'),
    aqiDescVal: document.getElementById('aqi-desc-val'),
    aqiPmVal: document.getElementById('aqi-pm-val'),
    aqiFillBar: document.getElementById('aqi-fill-bar'),
    
    windSpdVal: document.getElementById('wind-spd-val'),
    windDirCompass: document.getElementById('wind-dir-compass'),
    windGustVal: document.getElementById('wind-gust-val'),
    windDirectionPointer: document.getElementById('wind-direction-pointer'),
    
    sunriseTimeVal: document.getElementById('sunrise-time-val'),
    sunsetTimeVal: document.getElementById('sunset-time-val'),
    dayLengthVal: document.getElementById('day-length-val'),
    
    rainProbabilityVal: document.getElementById('rain-probability-val'),
    rainProbGauge: document.getElementById('rain-prob-gauge'),
    rainVolumeVal: document.getElementById('rain-volume-val'),
    snowfallContainer: document.getElementById('snowfall-container'),
    snowfallVal: document.getElementById('snowfall-val'),
    
    uvIndexVal: document.getElementById('uv-index-val'),
    uvLevelDesc: document.getElementById('uv-level-desc'),
    uvSliderDot: document.getElementById('uv-slider-dot'),
    
    humidityPct: document.getElementById('humidity-pct'),
    humidityDesc: document.getElementById('humidity-desc'),
    dewPointVal: document.getElementById('dew-point-val'),
    
    pressureVal: document.getElementById('pressure-val'),
    pressureMarker: document.getElementById('pressure-marker'),
    
    visibilityVal: document.getElementById('visibility-val'),
    visibilityDescVal: document.getElementById('visibility-desc-val'),
    
    cloudCoverPct: document.getElementById('cloud-cover-pct'),
    cloudCoverDescVal: document.getElementById('cloud-cover-desc-val'),
    cloudFillBar: document.getElementById('cloud-fill-bar'),
    
    // Footer Actions
    shareBtn: document.getElementById('share-btn'),
    toastContainer: document.getElementById('toast-container')
  };

  // --- Initializer Function ---
  async function init() {
    setupTheme();
    setupGreeting();
    renderFavorites();
    renderRecents();
    setupEventListeners();
    
    // Load last searched city or default
    const lastCity = JSON.parse(localStorage.getItem('skyflow_last_city'));
    const startupCity = lastCity || DEFAULT_CITY;
    
    await fetchAndRenderAllData(startupCity);
    startAutoRefresh();
  }

  // --- Theme Controller ---
  function setupTheme() {
    if (state.theme === 'light') {
      DOM.body.classList.add('light-theme');
      DOM.themeToggle.innerHTML = '<i data-lucide="moon"></i>';
    } else {
      DOM.body.classList.remove('light-theme');
      DOM.themeToggle.innerHTML = '<i data-lucide="sun"></i>';
    }
    lucide.createIcons();
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('skyflow_theme', state.theme);
    setupTheme();
    showToast(`Switched to ${state.theme} mode`, 'success');
  }

  // --- Dynamic Greeting ---
  function setupGreeting() {
    const hour = new Date().getHours();
    let greet = 'Good day 🌤';
    
    if (hour >= 5 && hour < 12) {
      greet = 'Good Morning ☀️';
    } else if (hour >= 12 && hour < 17) {
      greet = 'Good Afternoon 🌤';
    } else if (hour >= 17 && hour < 21) {
      greet = 'Good Evening 🌇';
    } else {
      greet = 'Good Night 🌙';
    }
    DOM.dynamicGreeting.textContent = greet;
  }

  // --- Toast Notifications ---
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-octagon';
    if (type === 'warning') iconName = 'alert-triangle';
    
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="toast-icon"></i>
      <span class="toast-message">${message}</span>
    `;
    
    DOM.toastContainer.appendChild(toast);
    lucide.createIcons();
    
    // Slide in is handled by CSS animation, slide out and remove dynamically
    setTimeout(() => {
      toast.style.animation = 'slide-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // --- Geolocation ---
  function getUserLocation() {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    
    showLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        try {
          // Attempt reverse geocoding via Nominatim (with user-agent criteria fallback)
          const cityDetails = await reverseGeocode(lat, lon);
          await fetchAndRenderAllData(cityDetails);
          showToast('Located current position successfully', 'success');
        } catch (error) {
          console.error(error);
          // Fallback location label
          const fallbackDetails = {
            name: `Local Area (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
            country: '',
            lat,
            lon
          };
          await fetchAndRenderAllData(fallbackDetails);
        }
      },
      (error) => {
        showLoading(false);
        let msg = 'Location detection denied';
        if (error.code === error.POSITION_UNAVAILABLE) msg = 'Location details unavailable';
        if (error.code === error.TIMEOUT) msg = 'Location detection timed out';
        showToast(msg, 'warning');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function reverseGeocode(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`;
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'SkyFlowWeatherDashboard/1.0' }
      });
      if (!response.ok) throw new Error('Nominatim reverse lookup failed');
      const data = await response.json();
      
      const name = data.address.city || data.address.town || data.address.village || data.address.county || 'My Coordinates';
      const country = data.address.country || '';
      return { name, country, lat, lon };
    } catch (e) {
      console.warn('Reverse geocoding error:', e);
      throw e;
    }
  }

  // --- Loader Toggle ---
  function showLoading(active) {
    if (active) {
      DOM.loadingOverlay.classList.add('active');
    } else {
      DOM.loadingOverlay.classList.remove('active');
    }
  }

  // --- Main Fetch & Render System ---
  async function fetchAndRenderAllData(cityObj) {
    showLoading(true);
    state.currentCity = cityObj;
    
    // Save as last city
    localStorage.setItem('skyflow_last_city', JSON.stringify(cityObj));
    
    try {
      // Parallel fetches for weather and air quality
      const [weather, aqi] = await Promise.all([
        WeatherAPI.getWeatherData(cityObj.lat, cityObj.lon, state.tempUnit),
        WeatherAPI.getAirQualityData(cityObj.lat, cityObj.lon)
      ]);
      
      state.weatherData = weather;
      state.aqiData = aqi;
      
      // Update recent searches list
      addToRecents(cityObj);
      
      // UI Renders
      renderCurrentWeather();
      render7DayForecast();
      render24HourForecast();
      renderHighlights();
      renderWeatherAlerts();
      updateMapIframe();
      updateFavoriteBtnUI();
      
      lucide.createIcons();
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showToast('API fetch error. Please verify network connectivity.', 'error');
    } finally {
      showLoading(false);
    }
  }

  // --- Render Functions ---

  function renderCurrentWeather() {
    const current = state.weatherData.current;
    const tempSymbol = state.tempUnit === 'celsius' ? 'C' : 'F';
    
    DOM.locationName.textContent = `${state.currentCity.name}${state.currentCity.country ? ', ' + state.currentCity.country : ''}`;
    
    // Set formatted date
    const dateOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    DOM.currentDate.textContent = new Date().toLocaleDateString('en-US', dateOptions);
    
    // Set current time
    const timeOptions = { hour: '2-digit', minute: '2-digit' };
    DOM.currentTime.textContent = new Date().toLocaleTimeString('en-US', timeOptions);
    
    // Temp and details
    DOM.currentTemp.textContent = Math.round(current.temperature_2m);
    DOM.feelsLikeVal.textContent = `${Math.round(current.apparent_temperature)}°${tempSymbol}`;
    DOM.humidityVal.textContent = `${current.relative_humidity_2m}%`;
    DOM.windSpeedVal.textContent = `${current.wind_speed_10m.toFixed(1)} km/h`;
    
    // Weather Code Interpretation
    const weatherDetails = WeatherAPI.getWeatherDetailsByCode(current.weather_code, current.is_day);
    DOM.weatherDesc.textContent = weatherDetails.text;
    
    // Update main weather card icon
    DOM.mainWeatherIcon.outerHTML = `<i data-lucide="${weatherDetails.icon}" class="large-weather-icon" id="main-weather-icon"></i>`;
    DOM.mainWeatherIcon = document.getElementById('main-weather-icon');
    
    // Apply dynamic classes to body
    applyDynamicBackdrop(weatherDetails.class, current.is_day);
  }

  function applyDynamicBackdrop(weatherClass, isDay) {
    // Clean classes
    const classes = [
      'weather-sunny', 'weather-rainy', 'weather-thunderstorm', 
      'weather-snowy', 'weather-cloudy', 'weather-fog', 
      'weather-sunrise', 'weather-night'
    ];
    DOM.body.classList.remove(...classes);
    
    let activeClass = `weather-${weatherClass}`;
    if (!isDay && weatherClass === 'sunny') {
      activeClass = 'weather-night';
    }
    DOM.body.classList.add(activeClass);
    
    // Clear previous animations
    DOM.weatherAnimations.innerHTML = '';
    
    // Create animated overlay effects
    if (weatherClass === 'rainy' || weatherClass === 'thunderstorm') {
      // Spawn rain streaks
      const density = weatherClass === 'thunderstorm' ? 45 : 30;
      for (let i = 0; i < density; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = `${Math.random() * 100}vw`;
        drop.style.animationDelay = `${Math.random() * 1.5}s`;
        drop.style.animationDuration = `${0.5 + Math.random() * 0.7}s`;
        DOM.weatherAnimations.appendChild(drop);
      }
      
      if (weatherClass === 'thunderstorm') {
        const flash = document.createElement('div');
        flash.className = 'weather-animations thunder-flash';
        DOM.weatherAnimations.appendChild(flash);
      }
    } else if (weatherClass === 'snowy') {
      // Spawn snowflakes
      for (let i = 0; i < 35; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake-element';
        flake.style.left = `${Math.random() * 100}vw`;
        flake.style.animationDelay = `${Math.random() * 3}s`;
        flake.style.animationDuration = `${2 + Math.random() * 2.5}s`;
        flake.style.width = flake.style.height = `${2 + Math.random() * 4}px`;
        DOM.weatherAnimations.appendChild(flake);
      }
    } else if (weatherClass === 'cloudy') {
      // Spawn cloud drifts
      for (let i = 0; i < 4; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'cloud-element';
        cloud.style.top = `${10 + Math.random() * 35}vh`;
        cloud.style.animationDelay = `${Math.random() * -30}s`;
        cloud.style.animationDuration = `${30 + Math.random() * 30}s`;
        DOM.weatherAnimations.appendChild(cloud);
      }
    }
  }

  function render7DayForecast() {
    const daily = state.weatherData.daily;
    DOM.forecast7DayList.innerHTML = '';
    
    // Days representation helper
    const getDayName = (dateStr) => {
      const date = new Date(dateStr);
      const today = new Date().toDateString();
      if (date.toDateString() === today) return 'Today';
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    };

    for (let i = 0; i < daily.time.length; i++) {
      const details = WeatherAPI.getWeatherDetailsByCode(daily.weather_code[i], 1);
      
      const row = document.createElement('div');
      row.className = 'forecast-row';
      row.innerHTML = `
        <span class="day-name">${getDayName(daily.time[i])}</span>
        <div class="icon-desc">
          <i data-lucide="${details.icon}"></i>
          <span class="desc">${details.text}</span>
        </div>
        <div class="temp-range">
          <span class="max-temp">${Math.round(daily.temperature_2m_max[i])}°</span>
          <span class="min-temp">${Math.round(daily.temperature_2m_min[i])}°</span>
        </div>
      `;
      DOM.forecast7DayList.appendChild(row);
    }
  }

  function render24HourForecast() {
    const hourly = state.weatherData.hourly;
    DOM.hourlyForecastContainer.innerHTML = '';
    
    // Find current hour index in the API response
    const currentHourStr = new Date().toISOString().substring(0, 14) + '00';
    let startIndex = 0;
    
    for (let i = 0; i < hourly.time.length; i++) {
      if (new Date(hourly.time[i]).getHours() === new Date().getHours() && i < 24) {
        startIndex = i;
        break;
      }
    }

    // Render 24 points from current hour
    for (let j = 0; j < 24; j++) {
      const idx = startIndex + j;
      if (idx >= hourly.time.length) break;

      const time = new Date(hourly.time[idx]);
      const hourLabel = time.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
      const details = WeatherAPI.getWeatherDetailsByCode(hourly.weather_code[idx], time.getHours() >= 6 && time.getHours() < 18 ? 1 : 0);
      const isCurrentHour = j === 0;

      const item = document.createElement('div');
      item.className = `hourly-item ${isCurrentHour ? 'active-hour' : ''}`;
      
      item.innerHTML = `
        <span class="time">${isCurrentHour ? 'Now' : hourLabel}</span>
        <i data-lucide="${details.icon}"></i>
        <span class="temp">${Math.round(hourly.temperature_2m[idx])}°</span>
        <span class="rain-prob">
          <i data-lucide="cloud-rain" style="width: 10px; height: 10px;"></i>
          ${hourly.precipitation_probability[idx]}%
        </span>
        <span class="hourly-wind">${Math.round(hourly.wind_speed_10m[idx])} km/h</span>
      `;
      DOM.hourlyForecastContainer.appendChild(item);
    }
  }

  function renderHighlights() {
    const current = state.weatherData.current;
    const daily = state.weatherData.daily;
    const aqi = state.aqiData;
    const tempSymbol = state.tempUnit === 'celsius' ? 'C' : 'F';
    
    // 1. AQI Highlights
    if (aqi) {
      const usAqi = aqi.us_aqi;
      DOM.aqiScoreVal.textContent = usAqi;
      DOM.aqiPmVal.textContent = `PM2.5: ${aqi.pm2_5.toFixed(1)} µg/m³`;
      
      let desc = 'Good';
      let fillWidth = (usAqi / 300) * 100;
      let color = 'var(--success)';
      
      if (usAqi > 50 && usAqi <= 100) {
        desc = 'Moderate';
        color = 'var(--warning)';
      } else if (usAqi > 100 && usAqi <= 150) {
        desc = 'Sensitive Groups';
        color = '#f97316'; // Orange
      } else if (usAqi > 150) {
        desc = 'Unhealthy';
        color = 'var(--danger)';
      }
      
      DOM.aqiDescVal.textContent = desc;
      DOM.aqiDescVal.style.color = color;
      DOM.aqiFillBar.style.width = `${Math.min(fillWidth, 100)}%`;
      DOM.aqiFillBar.style.backgroundColor = color;
    }

    // 2. Wind Compass Details
    DOM.windSpdVal.textContent = Math.round(current.wind_speed_10m);
    const windDirText = WeatherAPI.getWindDirection(current.wind_direction_10m);
    DOM.windDirCompass.textContent = `Direction: ${current.wind_direction_10m}° (${windDirText})`;
    DOM.windGustVal.textContent = `Gusts: ${current.wind_gusts_10m ? Math.round(current.wind_gusts_10m) + ' km/h' : '--'}`;
    
    // Rotate needle pointer
    DOM.windDirectionPointer.style.transform = `translate(-50%, -50%) rotate(${current.wind_direction_10m}deg)`;

    // 3. Sunrise / Sunset
    if (daily) {
      const formatTime = (timeISO) => {
        return new Date(timeISO).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      };
      
      DOM.sunriseTimeVal.textContent = formatTime(daily.sunrise[0]);
      DOM.sunsetTimeVal.textContent = formatTime(daily.sunset[0]);
      
      // Calculate daylight duration
      const durationSecs = daily.daylight_duration[0];
      const hours = Math.floor(durationSecs / 3600);
      const minutes = Math.floor((durationSecs % 3600) / 60);
      DOM.dayLengthVal.textContent = `Day Length: ${hours}h ${minutes}m`;
    }

    // 4. Rain & Precipitation
    // Probability of rain is fetched hourly. Get the current hour value
    let rainProb = 0;
    if (state.weatherData.hourly && state.weatherData.hourly.precipitation_probability) {
      rainProb = state.weatherData.hourly.precipitation_probability[0] || 0;
    }
    DOM.rainProbabilityVal.textContent = `${rainProb}%`;
    
    // Circular Gauge calculation (circumference of 15.9155 radius circle is 100)
    DOM.rainProbGauge.setAttribute('stroke-dasharray', `${rainProb}, 100`);
    DOM.rainVolumeVal.textContent = `${current.precipitation.toFixed(1)} mm`;
    
    if (current.snowfall > 0) {
      DOM.snowfallContainer.classList.remove('hidden');
      DOM.snowfallVal.textContent = `${current.snowfall.toFixed(1)} cm`;
    } else {
      DOM.snowfallContainer.classList.add('hidden');
    }

    // 5. UV Index
    const uvIndex = current.uv_index || (daily ? daily.uv_index_max[0] : 0);
    DOM.uvIndexVal.textContent = uvIndex.toFixed(1);
    
    let uvLvl = 'Low';
    let uvColor = 'var(--success)';
    if (uvIndex >= 3 && uvIndex < 6) {
      uvLvl = 'Moderate';
      uvColor = 'var(--warning)';
    } else if (uvIndex >= 6 && uvIndex < 8) {
      uvLvl = 'High';
      uvColor = '#f97316';
    } else if (uvIndex >= 8 && uvIndex < 11) {
      uvLvl = 'Very High';
      uvColor = 'var(--danger)';
    } else if (uvIndex >= 11) {
      uvLvl = 'Extreme';
      uvColor = '#a855f7';
    }
    DOM.uvLevelDesc.textContent = uvLvl;
    DOM.uvLevelDesc.style.backgroundColor = uvColor;
    
    // UV scale left position: uv ranges from 0 to 12 max
    const uvPercent = (uvIndex / 12) * 100;
    DOM.uvSliderDot.style.left = `${Math.min(uvPercent, 100)}%`;

    // 6. Humidity & Dew Point
    DOM.humidityPct.textContent = `${current.relative_humidity_2m}%`;
    let humDesc = 'Comfortable';
    if (current.relative_humidity_2m > 65) humDesc = 'Sticky / Humid';
    if (current.relative_humidity_2m < 35) humDesc = 'Dry air';
    DOM.humidityDesc.textContent = humDesc;
    DOM.dewPointVal.textContent = `${Math.round(current.dew_point_2m)}°${tempSymbol}`;

    // 7. Air Pressure
    DOM.pressureVal.textContent = Math.round(current.pressure_msl);
    // Pressure mapping range: 980hPa to 1040hPa
    const presMin = 980;
    const presMax = 1040;
    const presPct = ((current.pressure_msl - presMin) / (presMax - presMin)) * 100;
    DOM.pressureMarker.style.left = `${Math.max(0, Math.min(presPct, 100))}%`;

    // 8. Visibility
    const visKm = current.visibility / 1000;
    if (state.tempUnit === 'celsius') {
      DOM.visibilityVal.textContent = visKm.toFixed(1);
      DOM.visibilityVal.nextElementSibling.textContent = 'km';
    } else {
      const visMiles = visKm * 0.621371;
      DOM.visibilityVal.textContent = visMiles.toFixed(1);
      DOM.visibilityVal.nextElementSibling.textContent = 'mi';
    }
    
    let visDesc = 'Excellent visibility';
    if (visKm < 1) visDesc = 'Dense fog';
    else if (visKm < 4) visDesc = 'Misty / hazy';
    DOM.visibilityDescVal.textContent = visDesc;

    // 9. Cloud Coverage
    DOM.cloudCoverPct.textContent = `${current.cloud_cover}%`;
    DOM.cloudFillBar.style.width = `${current.cloud_cover}%`;
    
    let cloudDesc = 'Clear';
    if (current.cloud_cover > 20 && current.cloud_cover <= 50) cloudDesc = 'Partly cloudy';
    else if (current.cloud_cover > 50 && current.cloud_cover <= 80) cloudDesc = 'Mostly cloudy';
    else if (current.cloud_cover > 80) cloudDesc = 'Overcast';
    DOM.cloudCoverDescVal.textContent = cloudDesc;
  }

  function renderWeatherAlerts() {
    DOM.alertsList.innerHTML = '';
    const alerts = WeatherAPI.generateAlerts(state.weatherData, state.aqiData);
    
    if (alerts.length === 0) {
      DOM.alertsBanner.classList.add('hidden');
      return;
    }

    DOM.alertsBanner.classList.remove('hidden');
    alerts.forEach(alert => {
      const item = document.createElement('div');
      item.className = `alert-item ${alert.type}`;
      item.innerHTML = `
        <h4>${alert.title}</h4>
        <p>${alert.message}</p>
      `;
      DOM.alertsList.appendChild(item);
    });
  }

  function updateMapIframe() {
    const lat = state.currentCity.lat;
    const lon = state.currentCity.lon;
    const overlay = state.mapOverlay;
    
    // Construct Windy embed widget URL
    const url = `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&zoom=7&level=surface&overlay=${overlay}&menu=&message=&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=default&metricTemp=default`;
    DOM.windyIframe.src = url;
  }

  // --- Favorites & Recent Searches Local Storage Operations ---

  function addToRecents(cityObj) {
    // Remove if already exists to push to front
    state.recents = state.recents.filter(c => !(c.lat.toFixed(3) === cityObj.lat.toFixed(3) && c.lon.toFixed(3) === cityObj.lon.toFixed(3)));
    
    state.recents.unshift(cityObj);
    
    // Limit to 10 entries
    if (state.recents.length > 10) {
      state.recents.pop();
    }
    
    localStorage.setItem('skyflow_recents', JSON.stringify(state.recents));
    renderRecents();
  }

  function renderRecents() {
    DOM.recentsList.innerHTML = '';
    if (state.recents.length === 0) {
      DOM.recentsList.innerHTML = '<span class="no-data">No recent searches</span>';
      return;
    }

    state.recents.forEach(city => {
      const chip = document.createElement('div');
      chip.className = 'city-chip';
      chip.innerHTML = `
        <span>${city.name}</span>
        <span class="remove-chip-btn" data-lat="${city.lat}" data-lon="${city.lon}">
          <i data-lucide="x"></i>
        </span>
      `;
      
      // Click chip to reload
      chip.addEventListener('click', (e) => {
        if (e.target.closest('.remove-chip-btn')) return; // ignore delete clicks
        fetchAndRenderAllData(city);
      });

      // Remove from list click listener
      chip.querySelector('.remove-chip-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        removeRecent(city);
      });

      DOM.recentsList.appendChild(chip);
    });
    lucide.createIcons();
  }

  function removeRecent(cityObj) {
    state.recents = state.recents.filter(c => !(c.lat === cityObj.lat && c.lon === cityObj.lon));
    localStorage.setItem('skyflow_recents', JSON.stringify(state.recents));
    renderRecents();
    showToast(`${cityObj.name} removed from recents`, 'info');
  }

  function toggleFavorite() {
    if (!state.currentCity) return;
    
    const isFav = state.favorites.some(c => c.lat.toFixed(3) === state.currentCity.lat.toFixed(3) && c.lon.toFixed(3) === state.currentCity.lon.toFixed(3));
    
    if (isFav) {
      // Remove
      state.favorites = state.favorites.filter(c => !(c.lat.toFixed(3) === state.currentCity.lat.toFixed(3) && c.lon.toFixed(3) === state.currentCity.lon.toFixed(3)));
      showToast(`${state.currentCity.name} removed from favorites ❤️`, 'info');
    } else {
      // Add
      state.favorites.push(state.currentCity);
      showToast(`${state.currentCity.name} added to favorites ❤️`, 'success');
    }
    
    localStorage.setItem('skyflow_favorites', JSON.stringify(state.favorites));
    renderFavorites();
    updateFavoriteBtnUI();
  }

  function updateFavoriteBtnUI() {
    if (!state.currentCity) return;
    
    const isFav = state.favorites.some(c => c.lat.toFixed(3) === state.currentCity.lat.toFixed(3) && c.lon.toFixed(3) === state.currentCity.lon.toFixed(3));
    
    if (isFav) {
      DOM.favoriteBtn.classList.add('is-fav');
      DOM.favoriteIcon.setAttribute('fill', 'var(--danger)');
    } else {
      DOM.favoriteBtn.classList.remove('is-fav');
      DOM.favoriteIcon.removeAttribute('fill');
    }
  }

  function renderFavorites() {
    DOM.favoritesList.innerHTML = '';
    if (state.favorites.length === 0) {
      DOM.favoritesList.innerHTML = '<span class="no-data">No favorites yet</span>';
      return;
    }

    state.favorites.forEach(city => {
      const chip = document.createElement('div');
      chip.className = 'city-chip';
      chip.innerHTML = `
        <span>${city.name}</span>
        <span class="remove-chip-btn" data-lat="${city.lat}" data-lon="${city.lon}">
          <i data-lucide="x"></i>
        </span>
      `;
      
      // Click chip to reload
      chip.addEventListener('click', (e) => {
        if (e.target.closest('.remove-chip-btn')) return; // ignore delete clicks
        fetchAndRenderAllData(city);
      });

      // Remove from favorites click listener
      chip.querySelector('.remove-chip-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        state.favorites = state.favorites.filter(c => !(c.lat === city.lat && c.lon === city.lon));
        localStorage.setItem('skyflow_favorites', JSON.stringify(state.favorites));
        renderFavorites();
        updateFavoriteBtnUI();
        showToast(`${city.name} removed from favorites`, 'info');
      });

      DOM.favoritesList.appendChild(chip);
    });
    lucide.createIcons();
  }

  // --- Auto Suggestions debouncer ---
  function handleSearchInput(e) {
    const val = e.target.value.trim();
    
    if (val.length > 0) {
      DOM.clearSearchBtn.classList.remove('hidden');
    } else {
      DOM.clearSearchBtn.classList.add('hidden');
      DOM.suggestionsList.classList.add('hidden');
      return;
    }

    // Debounce geocoding suggestions query
    clearTimeout(state.suggestionsDebounceTimer);
    state.suggestionsDebounceTimer = setTimeout(async () => {
      try {
        const results = await WeatherAPI.searchCities(val);
        renderSuggestions(results);
      } catch (error) {
        console.error(error);
      }
    }, 400);
  }

  function renderSuggestions(results) {
    DOM.suggestionsList.innerHTML = '';
    
    if (results.length === 0) {
      DOM.suggestionsList.classList.add('hidden');
      return;
    }

    DOM.suggestionsList.classList.remove('hidden');
    results.forEach(city => {
      const locationLabel = [
        city.name,
        city.admin1, // State
        city.country
      ].filter(Boolean).join(', ');

      const li = document.createElement('li');
      li.innerHTML = `<i data-lucide="map-pin" style="width: 14px; height: 14px;"></i> <span>${locationLabel}</span>`;
      
      li.addEventListener('click', () => {
        const selectedCity = {
          name: city.name,
          country: city.country || '',
          lat: city.latitude,
          lon: city.longitude
        };
        DOM.searchInput.value = '';
        DOM.clearSearchBtn.classList.add('hidden');
        DOM.suggestionsList.classList.add('hidden');
        fetchAndRenderAllData(selectedCity);
      });

      DOM.suggestionsList.appendChild(li);
    });
    lucide.createIcons();
  }

  // Handle Search Submission
  async function handleSearchSubmit() {
    const query = DOM.searchInput.value.trim();
    if (!query) return;

    showLoading(true);
    DOM.suggestionsList.classList.add('hidden');

    try {
      const results = await WeatherAPI.searchCities(query);
      if (results.length > 0) {
        const firstMatch = results[0];
        const selectedCity = {
          name: firstMatch.name,
          country: firstMatch.country || '',
          lat: firstMatch.latitude,
          lon: firstMatch.longitude
        };
        DOM.searchInput.value = '';
        DOM.clearSearchBtn.classList.add('hidden');
        await fetchAndRenderAllData(selectedCity);
      } else {
        showToast(`City not found: "${query}"`, 'error');
        showLoading(false);
      }
    } catch (e) {
      console.error(e);
      showToast('Search request failed. Verify connectivity.', 'error');
      showLoading(false);
    }
  }

  // --- Temp Unit Toggler ---
  async function toggleTempUnit() {
    state.tempUnit = state.tempUnit === 'celsius' ? 'fahrenheit' : 'celsius';
    localStorage.setItem('skyflow_temp_unit', state.tempUnit);
    
    // Toggle button UI text
    DOM.unitToggle.textContent = state.tempUnit === 'celsius' ? '°C' : '°F';
    
    if (state.currentCity) {
      // Re-fetch with new temperature parameters
      await fetchAndRenderAllData(state.currentCity);
      showToast(`Temperature units updated to °${state.tempUnit === 'celsius' ? 'C' : 'F'}`, 'success');
    }
  }

  // --- Map Overlay Toggler ---
  function changeMapLayer(e) {
    const tab = e.target.closest('.map-tab');
    if (!tab) return;

    // Toggle tab styles
    document.querySelectorAll('.map-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    state.mapOverlay = tab.dataset.overlay;
    updateMapIframe();
    showToast(`Map layer changed to ${state.mapOverlay}`, 'info');
  }

  // --- Share Weather compilation ---
  function shareWeatherReport() {
    if (!state.weatherData || !state.currentCity) return;
    
    const weather = state.weatherData.current;
    const weatherDetails = WeatherAPI.getWeatherDetailsByCode(weather.weather_code, weather.is_day);
    const tempSymbol = state.tempUnit === 'celsius' ? '°C' : '°F';
    const aqiScore = state.aqiData ? state.aqiData.us_aqi : '--';

    // Build emoji map
    const emojiMap = {
      sunny: '☀️',
      cloudy: '☁️',
      rainy: '🌧️',
      snowy: '❄️',
      fog: '🌫️',
      thunderstorm: '⛈️'
    };
    const emoji = emojiMap[weatherDetails.class] || '🌤️';

    const textSummary = [
      `📍 ${state.currentCity.name}, ${state.currentCity.country}`,
      `${emoji} ${weatherDetails.text}`,
      `🌡️ Temp: ${Math.round(weather.temperature_2m)}${tempSymbol} (Feels like: ${Math.round(weather.apparent_temperature)}${tempSymbol})`,
      `💧 Humidity: ${weather.relative_humidity_2m}%`,
      `🌬️ Wind: ${weather.wind_speed_10m.toFixed(1)} km/h ${WeatherAPI.getWindDirection(weather.wind_direction_10m)}`,
      `🍃 AQI: ${aqiScore} (${DOM.aqiDescVal.textContent})`,
      `🔗 Shared via SkyFlow Dashboard`
    ].join('\n');

    navigator.clipboard.writeText(textSummary)
      .then(() => {
        showToast('Weather report copied to clipboard!', 'success');
      })
      .catch((err) => {
        console.error('Copy failure', err);
        showToast('Failed to copy report.', 'error');
      });
  }

  // --- Auto Refresh Controller ---
  function startAutoRefresh() {
    // Clear previous if any
    if (state.refreshIntervalId) {
      clearInterval(state.refreshIntervalId);
    }
    
    // Set 10-minute auto refresh (10 * 60 * 1000 = 600,000 ms)
    state.refreshIntervalId = setInterval(async () => {
      if (state.currentCity) {
        console.log('Auto-refreshing weather conditions...');
        try {
          await fetchAndRenderAllData(state.currentCity);
          showToast('Conditions refreshed successfully', 'success');
        } catch (e) {
          console.error(e);
        }
      }
    }, 600000);
  }

  // --- Event Listeners Hookup ---
  function setupEventListeners() {
    // Search elements
    DOM.searchInput.addEventListener('input', handleSearchInput);
    DOM.searchForm.addEventListener('submit', handleSearchSubmit);
    
    DOM.clearSearchBtn.addEventListener('click', () => {
      DOM.searchInput.value = '';
      DOM.clearSearchBtn.classList.add('hidden');
      DOM.suggestionsList.classList.add('hidden');
    });

    // Close suggestions dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!DOM.searchForm.contains(e.target) && !DOM.suggestionsList.contains(e.target)) {
        DOM.suggestionsList.classList.add('hidden');
      }
    });

    // Action buttons
    DOM.geoBtn.addEventListener('click', getUserLocation);
    DOM.favoriteBtn.addEventListener('click', toggleFavorite);
    DOM.unitToggle.addEventListener('click', toggleTempUnit);
    DOM.themeToggle.addEventListener('click', toggleTheme);

    // Map layer tabs
    DOM.mapLayersTabs.addEventListener('click', changeMapLayer);

    // Share action
    DOM.shareBtn.addEventListener('click', shareWeatherReport);
  }

  // Start Application
  init();
});
