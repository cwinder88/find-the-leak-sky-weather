// Server-only endpoint. The browser calls /api/dashboard and never sees any API key.
// NASA_KEY is read from a server-only Vercel environment variable.
const CONDITIONS = {0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',51:'Light drizzle',53:'Drizzle',55:'Drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Rain showers',81:'Rain showers',82:'Violent rain showers',95:'Thunderstorm',96:'Thunderstorm with hail',99:'Thunderstorm with hail'};
async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('upstream ' + response.status);
  return response.json();
}
module.exports = async (req, res) => {
  const city = String((req.query && req.query.city) || 'New York').slice(0, 80).trim() || 'New York';
  try {
    const geo = await getJson('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=' + encodeURIComponent(city));
    if (!geo.results || !geo.results.length) {
      res.status(404).json({ error: 'City not found. Try another city name.' });
      return;
    }
    const place = geo.results[0];
    const weatherUrl = 'https://api.open-meteo.com/v1/forecast?current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&latitude=' + place.latitude + '&longitude=' + place.longitude;
    const nasaKey = process.env.NASA_KEY || process.env.NASA_API_KEY || '';
    const nasaPromise = nasaKey
      ? getJson('https://api.nasa.gov/planetary/apod?api_key=' + encodeURIComponent(nasaKey)).catch(() => null)
      : Promise.resolve(null);
    const results = await Promise.all([getJson(weatherUrl), nasaPromise]);
    const weather = results[0];
    const nasa = results[1];
    const cur = weather.current || {};
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
    res.status(200).json({
      city: place.name,
      country: place.country || '',
      admin1: place.admin1 || '',
      latitude: Math.round(place.latitude * 100) / 100,
      longitude: Math.round(place.longitude * 100) / 100,
      temperatureF: cur.temperature_2m,
      feelsLikeF: cur.apparent_temperature,
      humidity: cur.relative_humidity_2m,
      windMph: cur.wind_speed_10m,
      condition: CONDITIONS[cur.weather_code] || 'Current conditions',
      observedAt: cur.time || null,
      nasa: nasa ? {
        title: nasa.title,
        date: nasa.date,
        imageUrl: nasa.media_type === 'image' ? nasa.url : null,
        explanation: String(nasa.explanation || '').slice(0, 420)
      } : null,
      sources: [
        'NASA Astronomy Picture of the Day (key added server-side)',
        'Open-Meteo geocoding and forecast (called server-side)'
      ]
    });
  } catch (error) {
    console.error('dashboard upstream failed');
    res.status(502).json({ error: 'Live data is temporarily unavailable. Please try again.' });
  }
};
