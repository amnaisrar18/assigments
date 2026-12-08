// Weather Code -> Emoji + Text
function getWeatherInfo(code) {
  if (code === 0) return { emoji: "☀️", text: "Clear Sky" };
  if (code === 1 || code === 2) return { emoji: "🌤️", text: "Partly Cloudy" };
  if (code === 3) return { emoji: "☁️", text: "Overcast" };
  if (code === 45 || code === 48) return { emoji: "🌫️", text: "Foggy" };
  if (code >= 51 && code <= 57) return { emoji: "🌦️", text: "Drizzle" };
  if (code >= 61 && code <= 67) return { emoji: "🌧️", text: "Rain" };
  if (code >= 71 && code <= 77) return { emoji: "❄️", text: "Snow" };
  if (code >= 80 && code <= 82) return { emoji: "🌧️", text: "Rain Showers" };
  if (code >= 95) return { emoji: "⛈️", text: "Thunderstorm" };
  return { emoji: "🌤️", text: "Unknown" };
}

function showError(msg) {
  let errorEl = document.getElementById("error");
  errorEl.innerText = msg;
  errorEl.style.display = "block";
}

function quickSearch(city) {
  document.getElementById("cityInput").value = city;
  getWeather();
}

function getWeather() {
  let city = document.getElementById("cityInput").value.trim();
  if (!city) {
    showError("Please enter a city name!");
    return;
  }

  document.getElementById("loading").style.display = "block";
  document.getElementById("error").style.display = "none";
  document.getElementById("weatherBox").style.display = "none";

  // 1. City -> Latitude / Longitude
  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`)
    .then(res => res.json())
    .then(data => {
      if (!data.results) throw new Error("City not found");
      let lat = data.results[0].latitude;
      let lon = data.results[0].longitude;
      let realName = data.results[0].name;

      // 2. Lat/Lon -> Weather
      return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`)
        .then(res => res.json())
        .then(weatherData => ({ weatherData, realName }));
    })
    .then(({ weatherData, realName }) => {
      let current = weatherData.current;
      let info = getWeatherInfo(current.weather_code);

      document.getElementById("weatherIcon").innerText = info.emoji;
      document.getElementById("temp").innerText = Math.round(current.temperature_2m) + "°C";
      document.getElementById("cityName").innerText = realName;
      document.getElementById("desc").innerText = info.text;
      document.getElementById("humidity").innerText = current.relative_humidity_2m + "%";
      document.getElementById("wind").innerText = current.wind_speed_10m + " km/h";
      document.getElementById("feelsLike").innerText = Math.round(current.apparent_temperature) + "°C";

      document.getElementById("loading").style.display = "none";
      document.getElementById("weatherBox").style.display = "block";
    })
    .catch(err => {
      document.getElementById("loading").style.display = "none";
      showError("City not found! Try again.");
      console.log(err);
    });
}

// Enter key se search
document.getElementById("cityInput").addEventListener("keypress", function(e) {
  if (e.key === "Enter") getWeather();
});

// Page khulte hi Karachi ka weather
window.onload = () => {
  document.getElementById("cityInput").value = "Karachi";
  getWeather();
};