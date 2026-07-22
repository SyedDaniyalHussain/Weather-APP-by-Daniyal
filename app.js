const API_KEY = "2a6461844943bc453df0a3f104556a6c";
const translations = {
    ur: {
        eyebrow: "آج کا موسم",
        placeholder: "شہر کا نام لکھیں (مثلاً کراچی)",
        searchBtn: "تلاش",
        idle: "شہر لکھیں اور موسم دیکھیں 🌤️",
        loading: "موسم لایا جا رہا ہے...",
        errorNoKey: "براہ کرم پہلے کوڈ میں اپنی OpenWeatherMap API key شامل کریں۔",
        errorNotFound: "شہر نہیں ملا۔ دوبارہ کوشش کریں۔",
        feelsLike: "محسوس ہوتا ہے",
        humidity: "نمی",
        wind: "ہوا",
        pressure: "دباؤ",
        footer: "OpenWeatherMap کی مدد سے",
        dateLocale: "ur"
    },
    en: {
        eyebrow: "Today's Weather",
        placeholder: "Enter city name (e.g. Karachi)",
        searchBtn: "Search",
        idle: "Enter a city to see the weather 🌤️",
        loading: "Fetching weather...",
        errorNoKey: "Please add your OpenWeatherMap API key in the code first.",
        errorNotFound: "City not found. Please try again.",
        feelsLike: "Feels like",
        humidity: "Humidity",
        wind: "Wind",
        pressure: "Pressure",
        footer: "Powered by OpenWeatherMap",
        dateLocale: "en-GB"
    }
};

let currentLang = "ur";
let lastWeatherData = null;
let currentUIState = "idle";
let lightningInterval = null;

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const btnUrdu = document.getElementById('btnUrdu');
const btnEnglish = document.getElementById('btnEnglish');

const stateIdle = document.getElementById('stateIdle');
const stateLoading = document.getElementById('stateLoading');
const stateError = document.getElementById('stateError');
const weatherMain = document.getElementById('weatherMain');

const eyebrowText = document.getElementById('eyebrowText');
const loadingText = document.getElementById('loadingText');
const footerText = document.getElementById('footerText');
const labelHumidity = document.getElementById('labelHumidity');
const labelWind = document.getElementById('labelWind');
const labelPressure = document.getElementById('labelPressure');

const placeName = document.getElementById('placeName');
const placeDate = document.getElementById('placeDate');
const tempBig = document.getElementById('tempBig');
const condition = document.getElementById('condition');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const pressure = document.getElementById('pressure');
const iconWrap = document.getElementById('iconWrap');
const fxLightning = document.getElementById('fxLightning');

function showState(state) {
    [stateIdle, stateLoading, stateError, weatherMain].forEach(el => el.classList.remove('visible'));
    state.classList.add('visible');
}

function weatherIcon(main) {
    const icons = {
        Clear: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="26" fill="#F2A65A"/><g stroke="#FFD68A" stroke-width="5" stroke-linecap="round">
        <line x1="50" y1="8" x2="50" y2="20"/><line x1="50" y1="80" x2="50" y2="92"/>
        <line x1="8" y1="50" x2="20" y2="50"/><line x1="80" y1="50" x2="92" y2="50"/>
        <line x1="20" y1="20" x2="28" y2="28"/><line x1="72" y1="72" x2="80" y2="80"/>
        <line x1="80" y1="20" x2="72" y2="28"/><line x1="28" y1="72" x2="20" y2="80"/>
      </g></svg>`,
        Clouds: `<svg viewBox="0 0 100 100"><ellipse cx="45" cy="60" rx="32" ry="20" fill="#9FB3D1"/><circle cx="35" cy="45" r="18" fill="#CBD8EA"/><circle cx="58" cy="42" r="22" fill="#CBD8EA"/></svg>`,
        Rain: `<svg viewBox="0 0 100 100"><ellipse cx="45" cy="42" rx="30" ry="18" fill="#9FB3D1"/><circle cx="35" cy="32" r="16" fill="#CBD8EA"/><circle cx="58" cy="30" r="18" fill="#CBD8EA"/>
        <g stroke="#4FC3E8" stroke-width="4" stroke-linecap="round">
        <line x1="30" y1="70" x2="24" y2="86"/><line x1="50" y1="70" x2="44" y2="86"/><line x1="70" y1="70" x2="64" y2="86"/>
        </g></svg>`,
        Drizzle: `<svg viewBox="0 0 100 100"><ellipse cx="45" cy="42" rx="30" ry="18" fill="#9FB3D1"/><circle cx="35" cy="32" r="16" fill="#CBD8EA"/><circle cx="58" cy="30" r="18" fill="#CBD8EA"/>
        <g stroke="#4FC3E8" stroke-width="3" stroke-linecap="round">
        <line x1="35" y1="70" x2="31" y2="80"/><line x1="55" y1="70" x2="51" y2="80"/>
        </g></svg>`,
        Thunderstorm: `<svg viewBox="0 0 100 100"><ellipse cx="45" cy="40" rx="30" ry="18" fill="#6E7F9E"/><circle cx="35" cy="30" r="16" fill="#9FB3D1"/><circle cx="58" cy="28" r="18" fill="#9FB3D1"/>
        <polygon points="52,55 38,78 48,78 42,95 62,68 50,68" fill="#F2A65A"/></svg>`,
        Snow: `<svg viewBox="0 0 100 100"><ellipse cx="45" cy="42" rx="30" ry="18" fill="#CBD8EA"/><circle cx="35" cy="32" r="16" fill="#FDF6E9"/><circle cx="58" cy="30" r="18" fill="#FDF6E9"/>
        <g stroke="#FDF6E9" stroke-width="3" stroke-linecap="round">
        <line x1="32" y1="72" x2="32" y2="88"/><line x1="26" y1="80" x2="38" y2="80"/>
        <line x1="60" y1="72" x2="60" y2="88"/><line x1="54" y1="80" x2="66" y2="80"/>
        </g></svg>`,
        Mist: `<svg viewBox="0 0 100 100"><g stroke="#9FB3D1" stroke-width="6" stroke-linecap="round">
        <line x1="20" y1="35" x2="80" y2="35"/><line x1="15" y1="50" x2="85" y2="50"/>
        <line x1="20" y1="65" x2="80" y2="65"/></g></svg>`
    };
    return icons[main] || icons.Clouds;
}

// ---------- Dynamic sky theme, driven by real weather data ----------
function themeForWeather(data) {
    const main = data.weather[0].main;
    const nowUTC = data.dt + data.timezone;
    const sunriseUTC = data.sys.sunrise + data.timezone;
    const sunsetUTC = data.sys.sunset + data.timezone;
    const isDay = nowUTC >= sunriseUTC && nowUTC <= sunsetUTC;

    if (main === 'Clear') return isDay ? 'theme-clear-day' : 'theme-clear-night';
    if (main === 'Clouds') return 'theme-clouds';
    if (main === 'Rain' || main === 'Drizzle') return 'theme-rain';
    if (main === 'Thunderstorm') return 'theme-thunder';
    if (main === 'Snow') return 'theme-snow';
    return 'theme-mist'; // Mist, Fog, Haze, Smoke, Dust, Sand, Ash, Squall, Tornado
}

function setSkyTheme(themeClass) {
    const allThemes = ['theme-idle', 'theme-clear-day', 'theme-clear-night', 'theme-clouds', 'theme-rain', 'theme-thunder', 'theme-snow', 'theme-mist'];
    document.body.classList.remove(...allThemes);
    document.body.classList.add(themeClass);

    if (lightningInterval) { clearInterval(lightningInterval); lightningInterval = null; }
    if (themeClass === 'theme-thunder') {
        lightningInterval = setInterval(() => {
            if (Math.random() < 0.5) {
                fxLightning.classList.remove('flash');
                void fxLightning.offsetWidth; // restart animation
                fxLightning.classList.add('flash');
            }
        }, 3500);
    }
}

function buildPrecipitation() {
    const rainBox = document.getElementById('fxRain');
    const snowBox = document.getElementById('fxSnow');

    for (let i = 0; i < 45; i++) {
        const d = document.createElement('div');
        d.className = 'rain-drop';
        d.style.left = Math.random() * 100 + 'vw';
        d.style.animationDuration = (0.5 + Math.random() * 0.5) + 's';
        d.style.animationDelay = (Math.random() * 2) + 's';
        d.style.opacity = 0.4 + Math.random() * 0.5;
        rainBox.appendChild(d);
    }

    for (let i = 0; i < 35; i++) {
        const s = document.createElement('div');
        s.className = 'snow-flake';
        const size = 3 + Math.random() * 5;
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.left = Math.random() * 100 + 'vw';
        s.style.animationDuration = (6 + Math.random() * 6) + 's';
        s.style.animationDelay = (Math.random() * 6) + 's';
        s.style.opacity = 0.5 + Math.random() * 0.4;
        snowBox.appendChild(s);
    }
}

function renderWeather(data) {
    const t = translations[currentLang];
    placeName.textContent = `${data.name}, ${data.sys.country}`;
    placeDate.textContent = new Date().toLocaleDateString(t.dateLocale, { weekday: 'long', day: 'numeric', month: 'long' });
    tempBig.innerHTML = `${Math.round(data.main.temp)}<sup>°C</sup>`;
    condition.textContent = data.weather[0].description;
    feelsLike.textContent = `${t.feelsLike}: ${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    pressure.textContent = `${data.main.pressure} hPa`;
    iconWrap.innerHTML = weatherIcon(data.weather[0].main);

    setSkyTheme(themeForWeather(data));
}

function applyLanguage(lang) {
    currentLang = lang;
    const t = translations[lang];

    document.body.classList.toggle('lang-ur', lang === 'ur');
    document.documentElement.setAttribute('lang', lang === 'ur' ? 'ur' : 'en');
    document.documentElement.setAttribute('dir', lang === 'ur' ? 'rtl' : 'ltr');

    btnUrdu.classList.toggle('active', lang === 'ur');
    btnEnglish.classList.toggle('active', lang === 'en');

    eyebrowText.textContent = t.eyebrow;
    cityInput.placeholder = t.placeholder;
    searchBtn.textContent = t.searchBtn;
    stateIdle.textContent = t.idle;
    loadingText.textContent = t.loading;
    footerText.textContent = t.footer;
    labelHumidity.textContent = t.humidity;
    labelWind.textContent = t.wind;
    labelPressure.textContent = t.pressure;

    if (currentUIState === 'error-nokey') stateError.textContent = t.errorNoKey;
    if (currentUIState === 'error-notfound') stateError.textContent = t.errorNotFound;

    if (currentUIState === 'result' && lastWeatherData) {
        fetchWeatherByCity(lastWeatherData.name, true);
    }
}

async function fetchWeatherByCity(city, isRelanguage) {
    const t = translations[currentLang];

    if (!isRelanguage) {
        if (!city || !city.trim()) {
            cityInput.focus();
            return;
        }
    }

    if (!API_KEY) {
        currentUIState = 'error-nokey';
        showState(stateError);
        stateError.textContent = t.errorNoKey;
        return;
    }

    if (!isRelanguage) {
        currentUIState = 'loading';
        showState(stateLoading);
    }

    try {
        const apiLang = currentLang === 'ur' ? 'ur' : 'en';
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&lang=${apiLang}&appid=${API_KEY}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('not found');
        const data = await res.json();

        lastWeatherData = data;
        currentUIState = 'result';
        renderWeather(data);
        showState(weatherMain);
    } catch (err) {
        currentUIState = 'error-notfound';
        showState(stateError);
        stateError.textContent = t.errorNotFound;
    }
}

searchBtn.addEventListener('click', () => fetchWeatherByCity(cityInput.value));
cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchWeatherByCity(cityInput.value);
});

btnUrdu.addEventListener('click', () => applyLanguage('ur'));
btnEnglish.addEventListener('click', () => applyLanguage('en'));

buildPrecipitation();
applyLanguage('ur');
