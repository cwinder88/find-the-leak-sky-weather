# Sky & Weather - Find the Leak

Handshake AI Skills Studio mission: call real APIs from your own server and keep your keys secret.

## What it does
Enter a city and get live Open-Meteo weather mixed with NASA's Astronomy Picture of the Day.

## How keys stay secret
- The browser page in public/index.html contains no API key and never calls NASA or Open-Meteo directly.
- It calls only GET /api/dashboard?city=... on this site.
- api/dashboard.js runs on Vercel's server, reads NASA_KEY from a server-only environment variable, adds it to the NASA request server-side, calls Open-Meteo server-side, and returns only safe fields to the browser.
- Errors return clean messages and never echo upstream URLs or keys.
- .env files are gitignored; .env.example has only a placeholder.
- The in-app Request Inspector shows the browser request, the masked server-to-NASA request, and the safe JSON. Check for leaked keys scans the page and response.

## Deploy on Vercel
1. Import this repository into Vercel (Hobby/free).
2. Add environment variable NASA_KEY (server-only; do not use a NEXT_PUBLIC_ prefix).
3. Deploy. No build command is needed: public/ is static and api/dashboard.js is a serverless function.

See my-app.md for the full plan and leak checks.
