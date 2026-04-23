const axios = require('axios');

// Base de datos de ciudades con sus coordenadas y zonas horarias
const cities = {
    // Bolivia (GMT-4)
    bolivia: {
        'La Paz': { lat: -16.5, lon: -68.15, timezone: 'America/La_Paz' },
        'Santa Cruz': { lat: -17.8, lon: -63.17, timezone: 'America/La_Paz' },
        'Cochabamba': { lat: -17.39, lon: -66.16, timezone: 'America/La_Paz' },
        'Sucre': { lat: -19.04, lon: -65.26, timezone: 'America/La_Paz' },
        'Yacuiba': { lat: -22.02, lon: -63.67, timezone: 'America/La_Paz' }
    },
    // Argentina (GMT-3)
    argentina: {
        'Buenos Aires': { lat: -34.6, lon: -58.38, timezone: 'America/Argentina/Buenos_Aires' },
        'Córdoba': { lat: -31.42, lon: -64.19, timezone: 'America/Argentina/Cordoba' },
        'Rosario': { lat: -32.95, lon: -60.67, timezone: 'America/Argentina/Cordoba' },
        'Mendoza': { lat: -32.89, lon: -68.84, timezone: 'America/Argentina/Mendoza' },
        'Bariloche': { lat: -41.13, lon: -71.31, timezone: 'America/Argentina/Salta' }
    },
    // Chile (GMT-4 / GMT-3 en verano)
    chile: {
        'Santiago': { lat: -33.45, lon: -70.67, timezone: 'America/Santiago' },
        'Valparaíso': { lat: -33.05, lon: -71.62, timezone: 'America/Santiago' },
        'Concepción': { lat: -36.83, lon: -73.05, timezone: 'America/Santiago' },
        'La Serena': { lat: -29.9, lon: -71.25, timezone: 'America/Santiago' },
        'Punta Arenas': { lat: -53.15, lon: -70.91, timezone: 'America/Punta_Arenas' }
    },
    // México (GMT-6 / varía por región)
    mexico: {
        'Ciudad de México': { lat: 19.43, lon: -99.13, timezone: 'America/Mexico_City' },
        'Guadalajara': { lat: 20.67, lon: -103.35, timezone: 'America/Mexico_City' },
        'Monterrey': { lat: 25.69, lon: -100.32, timezone: 'America/Monterrey' },
        'Cancún': { lat: 21.16, lon: -86.85, timezone: 'America/Cancun' },
        'Tijuana': { lat: 32.51, lon: -117.04, timezone: 'America/Tijuana' }
    },
    // España (GMT+1 / GMT+2 en verano)
    espana: {
        'Madrid': { lat: 40.42, lon: -3.7, timezone: 'Europe/Madrid' },
        'Barcelona': { lat: 41.39, lon: 2.16, timezone: 'Europe/Madrid' },
        'Valencia': { lat: 39.47, lon: -0.38, timezone: 'Europe/Madrid' },
        'Sevilla': { lat: 37.39, lon: -5.98, timezone: 'Europe/Madrid' },
        'Bilbao': { lat: 43.26, lon: -2.93, timezone: 'Europe/Madrid' }
    }
};

// Códigos de clima para íconos (WMO codes)
const weatherCodes = {
    0: { description: 'Despejado', icon: '☀️', class: 'clear' },
    1: { description: 'Mayormente despejado', icon: '🌤️', class: 'mostly-clear' },
    2: { description: 'Parcialmente nublado', icon: '⛅', class: 'partly-cloudy' },
    3: { description: 'Nublado', icon: '☁️', class: 'overcast' },
    45: { description: 'Niebla', icon: '🌫️', class: 'fog' },
    48: { description: 'Niebla con escarcha', icon: '🌫️', class: 'fog' },
    51: { description: 'Llovizna ligera', icon: '🌦️', class: 'drizzle' },
    53: { description: 'Llovizna moderada', icon: '🌦️', class: 'drizzle' },
    55: { description: 'Llovizna densa', icon: '🌦️', class: 'drizzle' },
    61: { description: 'Lluvia ligera', icon: '🌧️', class: 'rain' },
    63: { description: 'Lluvia moderada', icon: '🌧️', class: 'rain' },
    65: { description: 'Lluvia fuerte', icon: '⛈️', class: 'rain-heavy' },
    80: { description: 'Chubascos ligeros', icon: '🌦️', class: 'showers' },
    81: { description: 'Chubascos moderados', icon: '🌧️', class: 'showers' },
    82: { description: 'Chubascos violentos', icon: '⛈️', class: 'showers-heavy' },
    95: { description: 'Tormenta eléctrica', icon: '⚡', class: 'thunderstorm' },
    96: { description: 'Tormenta con granizo', icon: '⛈️', class: 'thunderstorm-hail' },
    99: { description: 'Tormenta con granizo fuerte', icon: '⛈️', class: 'thunderstorm-hail' }
};

function getWeatherIcon(code) {
    return weatherCodes[code] || { description: 'Desconocido', icon: '🌡️', class: 'unknown' };
}

async function getWeatherForCity(country, city) {
    try {
        const cityData = cities[country]?.[city];
        if (!cityData) {
            throw new Error(`Ciudad no encontrada: ${city}`);
        }

        const { lat, lon } = cityData;

        // Obtener clima actual y pronóstico de 7 días
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;

        const response = await axios.get(url);
        const data = response.data;

        // Procesar clima actual
        const currentWeather = {
            temperatura: data.current_weather.temperature,
            sensacion_termica: data.current_weather.temperature, // Open-Meteo no proporciona sensación térmica directamente
            velocidad_viento: data.current_weather.windspeed,
            direccion_viento: data.current_weather.winddirection,
            codigo_clima: data.current_weather.weathercode,
            ...getWeatherIcon(data.current_weather.weathercode),
            hora: data.current_weather.time
        };

        // Procesar pronóstico de 7 días
        const forecast = [];
        const today = new Date();

        for (let i = 0; i < 7; i++) {
            const date = new Date(data.daily.time[i]);
            const weatherInfo = getWeatherInfo(data.daily.weathercode[i]);

            forecast.push({
                fecha: date.toLocaleDateString('es-ES', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short'
                }),
                fechaCompleta: date.toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }),
                tempMax: Math.round(data.daily.temperature_2m_max[i]),
                tempMin: Math.round(data.daily.temperature_2m_min[i]),
                codigoClima: data.daily.weathercode[i],
                ...weatherInfo
            });
        }

        return {
            ciudad: city,
            pais: country,
            climaActual: currentWeather,
            pronostico: forecast,
            zonaHoraria: cityData.timezone
        };
    } catch (error) {
        console.error("Error al obtener el clima: ", error);
        throw new Error(`No se pudo obtener el clima de ${city}`);
    }
}

function getWeatherInfo(code) {
    const info = weatherCodes[code] || { description: 'Desconocido', icon: '🌡️', class: 'unknown' };
    return {
        descripcion: info.description,
        icono: info.icon,
        claseIcono: info.class
    };
}

// Función original para Yacuiba (mantenida para compatibilidad)
async function getWeather() {
    return getWeatherForCity('bolivia', 'Yacuiba');
}

// Exportamos las funciones
module.exports = {
    getWeather,
    getWeatherForCity,
    cities,
    getWeatherIcon
};