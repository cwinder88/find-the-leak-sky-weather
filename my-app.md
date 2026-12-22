# Sky & Weather - my app plan

## Idea
A live dashboard mixing two APIs: NASA Astronomy Picture of the Day and Open-Meteo weather for a city the visitor chooses.

## APIs
1. NASA APOD - keyed API. The key is read on the server from the NASA_KEY environment variable in Vercel. It is never in public/index.html, never in GitHub, and never sent to the browser.
2. Open-Meteo geocoding + forecast - called only from the server endpoint, so the browser only talks to this site.

## Request flow
Browser -> GET /api/dashboard?city=New%20York (no key)
Server (api/dashboard.js on Vercel) -> NASA APOD with api_key added server-side
Server -> Open-Meteo geocoding, then forecast for those coordinates
Server -> browser: only safe fields (city, country, temperature, condition, humidity, wind, NASA title/date/image/explanation excerpt)

## Leak checks
- Searched the page code: no api_key value, no NASA_KEY value, no .env file committed.
- Request Inspector button shows the browser request, the masked server-to-NASA request, and the safe JSON returned.
- Check for leaked keys button scans the page and the /api/dashboard response for key-like values.
- Error handling: city not found returns 404 {"error":"City not found. Try another city name."}; upstream failure returns 502 with a clean message. Errors never echo upstream URLs or keys.
- .gitignore ignores .env* except .env.example, which contains only a placeholder.

## Deploy
Import this GitHub repo into Vercel (Hobby/free), set NASA_KEY as a server-only environment variable, deploy. No build command needed: public/ is static and api/dashboard.js is a Vercel serverless function.
