// =============================================================================
// WEATHER DASHBOARD - PROFESSIONAL JAVASCRIPT
// =============================================================================
//
// ¡IMPORTANT! CONFIGURATION REQUIRED:
// --------------------------------
// 1. Visit https://www.weatherapi.com/ and sign up for a free account.
// 2. Copy your API key from the dashboard.
// 3. Replace 'YOUR_API_KEY_HERE' below with your actual API key.
//    Example: const API_KEY = '1a2b3c4d5e6f7890';
//
// Free tier limits: 1,000,000 calls/month (more than enough for testing).
// =============================================================================

const API_KEY = '5136c972fcf74a9baa8105202260106'; // <-- Replace with your WeatherAPI.com API key
const WEATHER_API_URL = 'https://api.weatherapi.com/v1/current.json';

// =============================================================================
// APPLICATION STATE
// =============================================================================

const state = {
    recentSearches: [],
    lastCity: null,
    isLoading: false
};

// =============================================================================
// DOM ELEMENT REFERENCES
// =============================================================================

const cityInput = document.getElementById('cityInput');
const clearBtn = document.getElementById('clearBtn');
const searchBtn = document.getElementById('searchBtn');
const btnLoader = document.getElementById('btnLoader');
const loading = document.getElementById('loading');
const loadingText = document.getElementById('loadingText');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const retryBtn = document.getElementById('retryBtn');
const welcomeState = document.getElementById('welcomeState');
const weatherCard = document.getElementById('weatherCard');
const recentSearchesEl = document.getElementById('recentSearches');
const recentCitiesEl = document.getElementById('recentCities');
const exampleCities = document.querySelectorAll('.example-city');


// =============================================================================
// UI HELPER FUNCTIONS
// =============================================================================

/**
 * Shows a loading indicator while fetching data.
 */
function showLoading(message = 'Fetching weather data...') {
    loadingText.textContent = message;
    loading.classList.remove('hidden');
    weatherCard.classList.add('hidden');
    errorMessage.classList.add('hidden');
    welcomeState.classList.add('hidden');
    searchBtn.classList.add('loading');
    searchBtn.disabled = true;
    state.isLoading = true;
}


/**
 * Displays an error message to the user with shake animation.
 *
 * @param {string} message - The error text to display.
 */
function showError(message) {
    loading.classList.add('hidden');
    weatherCard.classList.add('hidden');
    welcomeState.classList.add('hidden');
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    searchBtn.classList.remove('loading');
    searchBtn.disabled = false;
    state.isLoading = false;
    
    // Re-trigger shake animation
    errorMessage.style.animation = 'none';
    errorMessage.offsetHeight;
    errorMessage.style.animation = 'errorShake 0.6s cubic-bezier(0.36, 0.07, 0.19, 0.97)';
}


/**
 * Shows the welcome state.
 */
function showWelcome() {
    loading.classList.add('hidden');
    weatherCard.classList.add('hidden');
    errorMessage.classList.add('hidden');
    welcomeState.classList.remove('hidden');
    searchBtn.classList.remove('loading');
    searchBtn.disabled = false;
    state.isLoading = false;
}


/**
 * Updates the weather card DOM with fetched data.
 *
 * @param {object} data - Weather data from the API response.
 */
function updateWeatherCard(data) {
    const location = data.location;
    const current = data.current;

    // Location info
    document.getElementById('cityName').textContent = location.name;
    document.getElementById('country').textContent = location.country;

    // Temperature
    const tempC = Math.round(current.temp_c);
    document.getElementById('temperature').textContent = `${tempC}°C`;

    // Condition
    document.getElementById('condition').textContent = current.condition.text;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(current.feelslike_c)}°C`;

    // Weather icon
    const weatherIcon = document.getElementById('weatherIcon');
    weatherIcon.src = current.condition.icon;
    weatherIcon.alt = current.condition.text;

    // Add appropriate animation class based on weather condition
    updateIconAnimation(current.condition.code);

    // Details
    document.getElementById('humidity').textContent = `${current.humidity}%`;
    
    // Humidity bar (visual indicator)
    const humidityBar = document.getElementById('humidityBar');
    if (humidityBar) {
        humidityBar.style.width = `${current.humidity}%`;
    }

    document.getElementById('windSpeed').textContent = `${Math.round(current.wind_kph)} km/h`;
    
    // Wind bar (visual indicator)
    const windBar = document.getElementById('windBar');
    if (windBar) {
        const windSpeedPercent = Math.min((current.wind_kph / 50) * 100, 100);
        windBar.style.width = `${windSpeedPercent}%`;
    }

    // Additional details
    document.getElementById('pressure').textContent = `${current.pressure_mb} hPa`;
    document.getElementById('visibility').textContent = `${current.vis_km} km`;
    document.getElementById('uvIndex').textContent = current.uv;

    // Last updated
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const formattedTime = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    document.getElementById('lastUpdated').textContent = `${formattedDate} • ${formattedTime}`;
}


/**
 * Updates weather icon animation based on condition code.
 *
 * @param {number} code - WeatherAPI condition code.
 */
function updateIconAnimation(code) {
    const icon = document.getElementById('weatherIcon');
    icon.classList.remove('icon-sunny', 'icon-rainy', 'icon-snowy', 'icon-cloudy');
    
    if ([1000].includes(code)) {
        icon.classList.add('icon-sunny');
    } else if ([1063, 1066, 1069, 1072, 1087, 1114, 1117, 1135, 1147, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1240, 1243, 1246, 1249, 1252, 1255, 1258, 1261, 1264, 1273, 1276, 1279, 1282].includes(code)) {
        icon.classList.add('icon-rainy');
    } else if ([1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1255, 1258, 1261, 1264, 1273, 1276, 1279, 1282].includes(code)) {
        icon.classList.add('icon-snowy');
    } else {
        icon.classList.add('icon-cloudy');
    }
}


/**
 * Hides loading indicator and reveals the weather card.
 *
 * @param {string} city - The searched city name.
 */
function showWeatherCard(city) {
    loading.classList.add('hidden');
    weatherCard.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    welcomeState.classList.add('hidden');
    searchBtn.classList.remove('loading');
    searchBtn.disabled = false;
    state.isLoading = false;
    state.lastCity = city;

    // Add to recent searches
    if (city && !state.recentSearches.includes(city)) {
        state.recentSearches.unshift(city);
        if (state.recentSearches.length > 5) {
            state.recentSearches.pop();
        }
        updateRecentSearchesUI();
    }

    // Re-trigger animations
    const cards = document.querySelectorAll('.detail-card');
    cards.forEach((card, index) => {
        card.style.animation = 'none';
        card.offsetHeight;
        card.style.animation = `detailCardSlide 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${0.1 + (index * 0.1)}s both`;
    });
}


/**
 * Updates the recent searches UI.
 */
function updateRecentSearchesUI() {
    if (state.recentSearches.length === 0) {
        recentSearchesEl.classList.add('hidden');
        return;
    }

    recentSearchesEl.classList.remove('hidden');
    recentCitiesEl.innerHTML = '';

    state.recentSearches.forEach(city => {
        const chip = document.createElement('button');
        chip.className = 'recent-city-chip';
        chip.textContent = city;
        chip.setAttribute('aria-label', `Search weather for ${city}`);
        chip.addEventListener('click', () => {
            cityInput.value = city;
            handleSearch();
        });
        recentCitiesEl.appendChild(chip);
    });
}


/**
 * Toggles the clear button visibility based on input.
 */
function toggleClearButton() {
    if (cityInput.value.trim()) {
        clearBtn.classList.add('visible');
    } else {
        clearBtn.classList.remove('visible');
    }
}


// =============================================================================
// ASYNC WEATHER FETCH FUNCTION
// =============================================================================

/**
 * Fetches weather data from WeatherAPI.com using async/await.
 *
 * @param {string} city - The city name to search for.
 * @returns {Promise<object>} Parsed JSON response from the API.
 */
async function fetchWeatherData(city) {
    const url = `${WEATHER_API_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`;

    const response = await fetch(url);

    // Check for HTTP errors
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}


// =============================================================================
// MAIN SEARCH HANDLER
// =============================================================================

/**
 * Handles the search workflow:
 * 1. Validates user input (not empty).
 * 2. Shows loading indicator.
 * 3. Fetches data asynchronously via try/catch.
 * 4. Handles various error scenarios.
 * 5. Updates the UI with weather data.
 */
async function handleSearch() {
    // --- Input Validation ---
    const city = cityInput.value.trim();

    if (!city) {
        showError('Please enter a valid city name.');
        cityInput.focus();
        return;
    }

    showLoading('Analyzing weather conditions...');

    try {
        // --- Fetch Data ---
        const data = await fetchWeatherData(city);

        // --- Update UI ---
        updateWeatherCard(data);
        showWeatherCard(city);

    } catch (error) {
        console.error('Weather fetch error:', error);

        // Handle specific error types for better UX
        let errorMessage = '';
        
        if (error instanceof TypeError) {
            errorMessage = 'Network error. Please check your internet connection and try again.';
        } else if (error.message.includes('No matching location found')) {
            errorMessage = `City "${city}" not found. Please check the spelling and try again.`;
        } else if (error.message.includes('API key')) {
            errorMessage = 'Invalid API key. Please check your configuration in script.js.';
        } else if (error.message.includes('HTTP')) {
            errorMessage = `Service temporarily unavailable. Please try again later.`;
        } else {
            errorMessage = `Something went wrong: ${error.message}`;
        }

        showError(errorMessage);
        retryBtn.classList.remove('hidden');
    }
}


/**
 * Retries the last search.
 */
function retrySearch() {
    if (state.lastCity) {
        cityInput.value = state.lastCity;
        handleSearch();
    }
}


// =============================================================================
// EVENT LISTENERS
// =============================================================================

// Click search button to fetch weather
searchBtn.addEventListener('click', handleSearch);

// Press Enter key in the input field to fetch weather
cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter' && !state.isLoading) {
        handleSearch();
    }
});

// Clear button
clearBtn.addEventListener('click', () => {
    cityInput.value = '';
    clearBtn.classList.remove('visible');
    cityInput.focus();
});

// Input changes
cityInput.addEventListener('input', toggleClearButton);

// Retry button
retryBtn.addEventListener('click', retrySearch);

// Example cities
exampleCities.forEach(btn => {
    btn.addEventListener('click', () => {
        const city = btn.getAttribute('data-city');
        cityInput.value = city;
        handleSearch();
    });
});


// =============================================================================
// INITIALIZATION
// =============================================================================

// Set initial state
showWelcome();

// Focus search input on load
setTimeout(() => cityInput.focus(), 300);

// =============================================================================
// KEYBOARD NAVIGATION
// =============================================================================

document.addEventListener('keydown', (event) => {
    // Ctrl/Cmd + K to focus search input
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        cityInput.focus();
        cityInput.select();
    }
});
