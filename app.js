// Previsão do Tempo 2.0 — JavaScript puro, sem build e sem chave de API.
// API gratuita Open-Meteo: geocodificação (cidade -> coordenadas) + previsão.
// Documentação: https://open-meteo.com/en/docs/geocoding-api

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const FAVORITES_KEY = "previsao-tempo-favoritos";

// Códigos de clima da OMM (weather_code) traduzidos para português.
const WEATHER_CODES = {
  0: "Céu limpo",
  1: "Quase limpo",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Nevoeiro",
  48: "Nevoeiro com geada",
  51: "Garoa leve",
  53: "Garoa",
  55: "Garoa forte",
  61: "Chuva fraca",
  63: "Chuva",
  65: "Chuva forte",
  71: "Neve fraca",
  73: "Neve",
  75: "Neve forte",
  80: "Pancadas de chuva fracas",
  81: "Pancadas de chuva",
  82: "Pancadas de chuva fortes",
  95: "Tempestade",
  96: "Tempestade com granizo leve",
  99: "Tempestade com granizo forte",
};

const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const suggestionsList = document.getElementById("suggestions");
const errorMessage = document.getElementById("error-message");
const loading = document.getElementById("loading");
const result = document.getElementById("weather-result");
const favoritesList = document.getElementById("favorites-list");
const noFavorites = document.getElementById("no-favorites");
const saveFavoriteButton = document.getElementById("save-favorite");

// Guarda a cidade exibida no momento, para o botão de favoritos.
let currentPlace = null;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchCity(input.value);
});

saveFavoriteButton.addEventListener("click", () => {
  if (!currentPlace) return;
  const favorites = loadFavorites();
  const alreadySaved = favorites.some((fav) => fav.name === currentPlace.name);
  if (alreadySaved) {
    showError(`"${currentPlace.name}" já está nos favoritos.`);
    return;
  }
  favorites.push(currentPlace);
  saveFavorites(favorites);
  renderFavorites();
});

// 1) Busca a cidade digitada e mostra até 5 opções para escolher.
async function searchCity(query) {
  const city = query.trim();
  hideError();
  suggestionsList.hidden = true;
  result.hidden = true;

  if (!city) {
    showError("Digite o nome de uma cidade para buscar.");
    return;
  }

  loading.hidden = false;
  try {
    const url = `${GEO_URL}?name=${encodeURIComponent(city)}&count=5&language=pt&format=json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("A API de cidades respondeu com erro.");
    const data = await response.json();

    // Sem "results", nenhuma cidade bateu com o nome digitado.
    if (!data.results || data.results.length === 0) {
      showError(`Não encontrei nenhuma cidade chamada "${city}". Confira a ortografia e tente de novo.`);
      return;
    }

    if (data.results.length === 1) {
      showWeather(data.results[0]);
    } else {
      showSuggestions(data.results);
    }
  } catch (error) {
    // fetch rejeita quando não há internet — erro diferente de "cidade não existe".
    showError("Não consegui conectar à internet. Verifique a conexão e tente novamente.");
  } finally {
    loading.hidden = true;
  }
}

function showSuggestions(places) {
  suggestionsList.innerHTML = "";
  places.forEach((place) => {
    const item = document.createElement("li");
    item.textContent = `${place.name}${place.admin1 ? `, ${place.admin1}` : ""} — ${place.country}`;
    item.addEventListener("click", () => {
      suggestionsList.hidden = true;
      showWeather(place);
    });
    suggestionsList.appendChild(item);
  });
  suggestionsList.hidden = false;
}

// 2) Com latitude/longitude, busca a previsão atual daquela cidade.
async function showWeather(place) {
  loading.hidden = false;
  try {
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      timezone: "auto",
    });
    const response = await fetch(`${FORECAST_URL}?${params}`);
    if (!response.ok) throw new Error("A API de previsão respondeu com erro.");
    const data = await response.json();
    renderWeather(place, data.current);
  } catch (error) {
    showError("Não consegui carregar a previsão. Verifique a conexão e tente novamente.");
  } finally {
    loading.hidden = true;
  }
}

function renderWeather(place, current) {
  currentPlace = {
    name: place.name,
    admin1: place.admin1 || "",
    country: place.country || "",
    latitude: place.latitude,
    longitude: place.longitude,
  };
  document.getElementById("city-name").textContent =
    `${place.name}${place.admin1 ? `, ${place.admin1}` : ""} — ${place.country}`;
  document.getElementById("weather-condition").textContent =
    WEATHER_CODES[current.weather_code] || "Condição desconhecida";
  document.getElementById("temperature").textContent = Math.round(current.temperature_2m);
  document.getElementById("feels-like").textContent = `${Math.round(current.apparent_temperature)} °C`;
  document.getElementById("humidity").textContent = `${current.relative_humidity_2m} %`;
  document.getElementById("wind").textContent = `${current.wind_speed_10m} km/h`;
  document.getElementById("updated-at").textContent =
    new Date(current.time).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  result.hidden = false;
}

// 3) Favoritos no navegador (localStorage): carregar, salvar e desenhar a lista.
function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function renderFavorites() {
  const favorites = loadFavorites();
  favoritesList.innerHTML = "";
  noFavorites.hidden = favorites.length > 0;
  favorites.forEach((fav) => {
    const item = document.createElement("li");
    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.textContent = fav.name;
    openButton.addEventListener("click", () => showWeather(fav));
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "✕";
    removeButton.className = "remove";
    removeButton.setAttribute("aria-label", `Remover ${fav.name} dos favoritos`);
    removeButton.addEventListener("click", () => {
      saveFavorites(loadFavorites().filter((item) => item.name !== fav.name));
      renderFavorites();
    });
    item.append(openButton, removeButton);
    favoritesList.appendChild(item);
  });
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function hideError() {
  errorMessage.hidden = true;
  errorMessage.textContent = "";
}

// Ao abrir a página: mostra os favoritos e já carrega a cidade do João.
renderFavorites();
searchCity("Cidade Ocidental");
