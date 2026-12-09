const form = document.getElementById('weather-form');
const cityInput = document.getElementById('city');
const searchButton = document.getElementById('search');
const statusMessage = document.getElementById('status');
const weatherInfo = document.getElementById('weather-info');

const weatherDescriptions = {
  0:['Clear sky','☀️','🌙'],1:['Mainly clear','🌤️','🌙'],2:['Partly cloudy','⛅','☁️'],3:['Overcast','☁️','☁️'],
  45:['Fog','🌫️','🌫️'],48:['Rime fog','🌫️','🌫️'],51:['Light drizzle','🌦️','🌧️'],53:['Drizzle','🌦️','🌧️'],55:['Heavy drizzle','🌧️','🌧️'],
  56:['Freezing drizzle','🌧️','🌧️'],57:['Heavy freezing drizzle','🌧️','🌧️'],61:['Light rain','🌦️','🌧️'],63:['Rain','🌧️','🌧️'],65:['Heavy rain','🌧️','🌧️'],
  66:['Freezing rain','🌧️','🌧️'],67:['Heavy freezing rain','🌧️','🌧️'],71:['Light snow','🌨️','🌨️'],73:['Snow','🌨️','🌨️'],75:['Heavy snow','❄️','❄️'],77:['Snow grains','❄️','❄️'],
  80:['Rain showers','🌦️','🌧️'],81:['Rain showers','🌧️','🌧️'],82:['Heavy rain showers','🌧️','🌧️'],85:['Snow showers','🌨️','🌨️'],86:['Heavy snow showers','❄️','❄️'],
  95:['Thunderstorm','⛈️','⛈️'],96:['Thunderstorm with hail','⛈️','⛈️'],99:['Heavy thunderstorm with hail','⛈️','⛈️']
};

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle('error', isError);
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Weather service request failed. Please try again.');
  return response.json();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) { setStatus('Enter a city name to search.', true); cityInput.focus(); return; }

  searchButton.disabled = true;
  weatherInfo.hidden = true;
  setStatus('Finding current weather…');

  try {
    const geocodingUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
    geocodingUrl.search = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' }).toString();
    const locations = await getJson(geocodingUrl);
    const location = locations.results?.[0];
    if (!location) { setStatus(`We couldn't find “${city}”. Check the spelling and try again.`, true); return; }

    const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
    forecastUrl.search = new URLSearchParams({ latitude: location.latitude, longitude: location.longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day,wind_speed_10m',
      temperature_unit: 'celsius', wind_speed_unit: 'kmh', timezone: 'auto' }).toString();
    const forecast = await getJson(forecastUrl);
    const current = forecast.current;
    if (!current) throw new Error('Current weather is unavailable for this location.');
    const [description, dayIcon, nightIcon] = weatherDescriptions[current.weather_code] || ['Current conditions','🌡️','🌡️'];

    document.getElementById('place').textContent = [location.name, location.admin1, location.country].filter(Boolean).join(', ');
    document.getElementById('condition').textContent = description;
    document.getElementById('weather-icon').textContent = current.is_day ? dayIcon : nightIcon;
    document.getElementById('temperature').textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById('feels-like').textContent = `${Math.round(current.apparent_temperature)}°C`;
    document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    weatherInfo.hidden = false;
    setStatus(`Updated ${new Date(current.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} local time.`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Something went wrong. Please try again.', true);
  } finally {
    searchButton.disabled = false;
  }
});
