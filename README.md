Travel Deals — Browser-only usage

This repository contains a static Travel Deals site and a minimal Node.js server to persist bookings and contacts to disk.

What I added:
- `server.js` — Express server to persist bookings (updates `flights.json`, `hotels.xml`, `cars.xml`) and contacts (`contacts.json`).
- `package.json` — lists dependencies (express, body-parser, xml2js, fs-extra, cors).
- Client-side updates in `main.js` to POST contact submissions to `/api/contact`, POST booking payload to `/api/bookings`, and to parse `hotels.xml` and `cars.xml` for search/suggestions.
- `cart.html` — cart UI to collect per-passenger data and finalize bookings.

How to run locally (macOS / zsh):

1. Install Node.js (v14+ recommended). Then, from the project root:

```bash
cd "/Users/vishnu/Desktop/pro3"
npm install
npm start
```

2. Open the site in your browser at http://localhost:3000
  - Flights page: http://localhost:3000/flights.html
  - Verify data: http://localhost:3000/flights.json should load (comments are stripped client-side before parsing).

Notes & behavior:
- The server serves static files from the project root and exposes the API endpoints:
  - `POST /api/contact` — append contact submissions to `contacts.json`.
  - `POST /api/bookings` — accepts a `bookings` array and will:
    - Append booking records to `bookings.json`.
    - Update `flights.json` (decrement available seats for flight bookings).
    - Update `hotels.xml` (decrement availableRooms for hotel bookings).
    - Update `cars.xml` (decrement availableUnits for car bookings).
- If the server is not running, the client falls back to localStorage for bookings and contacts and provides download buttons where possible. For flights, if the data file cannot be loaded you will see: "Flight data is not available. Please check flights.json or your network connection."

Limitations & next steps:
- This server is intentionally minimal and writes files directly. Do not expose it on the public internet without secure validation and sanitization.
- If you'd like, I can: add passenger booking CSV/JSON downloads, improve UI, or add automated tests.
