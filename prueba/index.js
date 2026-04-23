const express = require('express');
const { getWeather, getWeatherForCity, cities } = require('./services/weatherService');
const app = express();

// Middleware para parsear JSON
app.use(express.json());

// Servimos todos los archivos estáticos (como HTML, CSS, imágenes) que estén dentro de la carpeta 'public'
app.use(express.static('public'));

// Ruta para obtener estudiante (mantenida para compatibilidad)
app.get('/estudiante', (req, res) => {
    res.json({
        nombre: "Ing. Jose Renzo Espinoza",
        meta: "Aprender desarrollo backend con Antigravity"
    });
});

// Ruta para obtener clima de Yacuiba (mantenida para compatibilidad)
app.get('/clima-real', async (req, res) => {
    try {
        const clima = await getWeather();
        res.json({
            mensaje: "Clima actual en Yacuiba",
            datos: clima.climaActual
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ruta para obtener lista de países y ciudades
app.get('/api/cities', (req, res) => {
    res.json(cities);
});

// Ruta para obtener clima de una ciudad específica
app.get('/api/clima/:country/:city', async (req, res) => {
    try {
        const { country, city } = req.params;
        const decodedCity = decodeURIComponent(city);
        const clima = await getWeatherForCity(country, decodedCity);
        res.json(clima);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
});

// Ruta para obtener zonas horarias
app.get('/api/timezone/:timezone', (req, res) => {
    try {
        const { timezone } = req.params;
        const now = new Date();

        // Obtener la hora en la zona horaria específica
        const options = {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        };

        const dateOptions = {
            timeZone: timezone,
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };

        const timeString = now.toLocaleTimeString('es-ES', options);
        const dateString = now.toLocaleDateString('es-ES', dateOptions);

        res.json({
            timezone: timezone,
            hora: timeString,
            fecha: dateString.charAt(0).toUpperCase() + dateString.slice(1),
            timestamp: now.toISOString()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => {
    console.log('Servidor activo en el puerto 3000');
    console.log('URL: http://localhost:3000');
});