# SkyFlow Weather Dashboard

An advanced, responsive, and aesthetically stunning weather dashboard built with vanilla HTML, CSS, and JavaScript. SkyFlow gathers real-time atmospheric measurements, hourly forecasts, 7-day reports, and severe weather warnings using keyless Open-Meteo APIs, alongside an interactive, multi-layered Windy.com embed map.

---

## Key Features

1. 🔍 **Robust Search Location**
   * Search by city name, state, country, or ZIP/postal code.
   * As-you-type autocomplete suggestions with geographic details.
   * Support for search button, Enter key submission, and input text clearing.
   * Stores the last 10 searched locations in Local Storage for quick reloading.

2. 📍 **Smart Geolocation Detection**
   * One-click detection using the browser's Geolocation API.
   * Attempts reverse geocoding via Nominatim to show friendly local names (e.g. City, Country) rather than just coordinates.
   * Robust error and permission-denial handling with user-facing warnings.

3. 🌤️ **Current Weather & greeting**
   * Displays location, local time, date, temperature, feels-like, humidity, wind speed, pressure, visibility, and UV index.
   * Adaptive greetings ("Good Morning", "Good Afternoon", "Good Evening", "Good Night") matching local time.
   * Fluid CSS weather particle systems simulating states: **Rain**, **Snow**, **Clouds**, **Sunshine**, **Lightning (Thunderstorms)**, and **Fog**.

4. 📊 **Atmospheric Highlights Grid**
   * **Air Quality Index (AQI)**: Color-coded health ratings covering PM2.5 concentrations.
   * **Sunrise & Sunset times**: Displays astronomical details and calculates day length duration.
   * **Wind Details**: Interactive rotatable compass pointer, speed, gusts, and compass readings (e.g., "SSW").
   * **Precipitation**: Circular percentage probability gauge and rain volume (plus snowfall measurements).
   * **UV Index**: Meter slide position tracking low to extreme UV rays.
   * **Humidity**: Relative humidity with dew point calculations.
   * **Barometric Pressure**: Range gauge tracking pressure (hPa).
   * **Visibility**: Metrics shown in kilometers or miles with descriptive comments.
   * **Cloud Coverage**: Percentage cloud coverage bar tracking overcast densities.

5. 🌦️ **24-Hour & 7-Day Forecasts**
   * Horizontal scrollable hourly forecast showing hourly temps, rain probabilities, and wind speeds.
   * Vertical 7-day forecast mapping min/max temperature swings, conditions, and descriptive indicators.

6. 🗺️ **Interactive Windy.com Overlay Map**
   * Displays professional wind vector arrays, heatmaps, cloud layers, and rain radars.
   * Layer selector tabs immediately switch the active map overlay (Rain Radar, Temperature, Wind, Clouds) dynamically updating coordinates.

7. ❤️ **Favorite Cities Management**
   * One-click save to bookmarks (persistent across visits using Local Storage).
   * Removable navigation chips for favorite and recent searches.

8. 🌡️ **Metric Conversion & Theme Toggle**
   * Instant toggle between Celsius (°C) and Fahrenheit (°F) updating visibility units automatically.
   * Fully responsive glassmorphism aesthetic styling supporting seamless Dark Mode and Light Mode toggles.

9. 📋 **Share Weather Reports**
   * One-click generation of text summaries copied directly to the clipboard (e.g., location, temperature, conditions, wind metrics, AQI).

10. 🔔 **Self-Generated Weather Warning Center**
    * Automatically scans current readings for hazards: **Thunderstorm Warning**, **Heavy Rain / Flood Warning**, **Heat Wave Warning**, **Freeze Advisory**, **Extreme UV Exposure**, and **Air Quality Hazards**.

---

## Directory Structure

```
Weather-Dashboard/
│
├── index.html           # Main markup structure with semantic HTML5 elements
├── style.css            # Responsive styles, glassmorphic layout tokens, dynamic backgrounds, weather animation overlays
├── script.js           # Core state controller, event handlers, local storage syncing, toast alerts, UI updater
│
├── api/
│   └── weather.js       # API client for Geocoding, Forecast, and Air Quality (AQI) data
│
└── README.md            # Project documentation and setup instructions
```

---

## How to Run Locally

Since this dashboard runs entirely on the client-side without compilation steps, it is ready to run out-of-the-box.

### Option A: Open Directly (No Server)
Double-click `index.html` inside your file browser to open the app directly inside Chrome, Firefox, Edge, or Safari.

### Option B: Local HTTP Server (Recommended)
To prevent CORS restrictions during geolocation or search features, it is recommended to run a lightweight server:

1. **Python Server**:
   ```bash
   # Inside the directory, run:
   python -m http.server 8000
   # Open browser to: http://localhost:8000
   ```

2. **VS Code Live Server**:
   If using VS Code, right-click `index.html` and click **"Open with Live Server"**.

3. **NPM Static Server**:
   ```bash
   npx serve .
   # Open browser to: http://localhost:3000
   ```
