const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const cors = require('cors');
const xml2js = require('xml2js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '4mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static site files from project root
app.use(express.static(path.join(__dirname)));

const flightsPath = path.join(__dirname, 'flights.json');
const hotelsPath = path.join(__dirname, 'hotels.xml');
const carsPath = path.join(__dirname, 'cars.xml');
const bookingsPath = path.join(__dirname, 'bookings.json');
const contactsPath = path.join(__dirname, 'contacts.json');

async function readJSON(p){
  try{ return await fs.readJson(p); }catch(e){ return null; }
}
async function writeJSON(p, obj){
  await fs.ensureFile(p);
  return fs.writeJson(p, obj, { spaces: 2 });
}

async function readFileText(p){ try{ return await fs.readFile(p, 'utf8'); }catch(e){ return null; } }
async function writeFileText(p, txt){ await fs.ensureFile(p); return fs.writeFile(p, txt, 'utf8'); }

// GET flights (JSON)
app.get('/api/flights', async (req, res) => {
  const f = await readJSON(flightsPath);
  res.json(f || []);
});

// GET bookings (for debug / admin)
app.get('/api/bookings', async (req, res) => {
  const b = await readJSON(bookingsPath);
  res.json(b || []);
});

// POST contact: append to contacts.json
app.post('/api/contact', async (req, res) => {
  const express = require('express');
  const bodyParser = require('body-parser');
  const fs = require('fs-extra');
  const path = require('path');
  const cors = require('cors');
  const xml2js = require('xml2js');

  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(cors());
  app.use(bodyParser.json({ limit: '4mb' }));
  app.use(bodyParser.urlencoded({ extended: true }));

  // Serve static site files from project root
  app.use(express.static(path.join(__dirname)));

  const flightsPath = path.join(__dirname, 'flights.json');
  const hotelsPath = path.join(__dirname, 'hotels.xml');
  const carsPath = path.join(__dirname, 'cars.xml');
  const bookingsPath = path.join(__dirname, 'bookings.json');
  const contactsPath = path.join(__dirname, 'contacts.json');

  async function readJSON(p){ try{ return await fs.readJson(p); }catch(e){ return null; } }
  async function writeJSON(p, obj){ await fs.ensureFile(p); return fs.writeJson(p, obj, { spaces: 2 }); }
  async function readFileText(p){ try{ return await fs.readFile(p, 'utf8'); }catch(e){ return null; } }
  async function writeFileText(p, txt){ await fs.ensureFile(p); return fs.writeFile(p, txt, 'utf8'); }

  // GET flights (JSON)
  app.get('/api/flights', async (req, res) => { const f = await readJSON(flightsPath); res.json(f || []); });

  // GET bookings (for debug / admin)
  app.get('/api/bookings', async (req, res) => { const b = await readJSON(bookingsPath); res.json(b || []); });

  // POST contact: append to contacts.json
  app.post('/api/contact', async (req, res) => {
    try{
      const payload = req.body || {};
      const list = (await readJSON(contactsPath)) || [];
      list.push(Object.assign({ receivedAt: new Date().toISOString() }, payload));
      await writeJSON(contactsPath, list);
      res.json({ ok: true });
    }catch(err){ console.error(err); res.status(500).json({ ok: false, error: err.message }); }
  });

  // Helper: parse XML file to JS object
  async function parseXmlFile(p){ const txt = await readFileText(p); if(!txt) return null; const parser = new xml2js.Parser({ explicitArray: true }); return parser.parseStringPromise(txt); }
  function buildXml(obj){ const builder = new xml2js.Builder({ headless: false, renderOpts: { pretty: true, indent: '  ', newline: '\n' } }); return builder.buildObject(obj); }

  // POST /api/bookings
  app.post('/api/bookings', async (req, res) => {
    try{
      const payload = req.body || {};
      const incoming = Array.isArray(payload.bookings) ? payload.bookings : [];
      if(!incoming.length){ return res.status(400).json({ ok: false, error: 'No bookings provided' }); }

      const flights = (await readJSON(flightsPath)) || [];
      const hotelsXml = await parseXmlFile(hotelsPath);
      const carsXml = await parseXmlFile(carsPath);
      const existingBookings = (await readJSON(bookingsPath)) || [];

      const flightsCopy = JSON.parse(JSON.stringify(flights));
      const hotelsCopy = hotelsXml ? JSON.parse(JSON.stringify(hotelsXml)) : null;
      const carsCopy = carsXml ? JSON.parse(JSON.stringify(carsXml)) : null;

      const errors = [];

      for(const b of incoming){
        if(!b.type) { errors.push({ booking: b, reason: 'Missing type field' }); continue; }
        if(b.type === 'flight'){
          const fid = b.item && b.item.flightId; if(!fid){ errors.push({ booking: b, reason: 'Missing flightId' }); continue; }
          const f = flightsCopy.find(x => String(x.flightId) === String(fid)); if(!f){ errors.push({ booking: b, reason: `Flight ${fid} not found` }); continue; }
          const seatsNeeded = (b.passengers && b.passengers.length) ? b.passengers.length : 1; const available = parseInt(f.availableSeats || 0, 10);
          if(available < seatsNeeded){ errors.push({ booking: b, reason: `Flight ${fid} has only ${available} seats` }); continue; }
          f.availableSeats = Math.max(0, available - seatsNeeded);
        } else if(b.type === 'hotel'){
          const hid = b.item && (b.item.hotelId || b.item.hotelID || b.item.id); if(!hid){ errors.push({ booking: b, reason: 'Missing hotelId' }); continue; }
          if(!hotelsCopy || !hotelsCopy.hotels || !Array.isArray(hotelsCopy.hotels.hotel)){ errors.push({ booking: b, reason: 'Hotels data unavailable' }); continue; }
          const hotelsArr = hotelsCopy.hotels.hotel; const hotelObj = hotelsArr.find(h => (h.hotelId && h.hotelId[0] && String(h.hotelId[0]) === String(hid)));
          if(!hotelObj){ errors.push({ booking: b, reason: `Hotel ${hid} not found` }); continue; }
          const roomsNeeded = parseInt(b.rooms || 1, 10) || 1; const availableRooms = parseInt(hotelObj.availableRooms && hotelObj.availableRooms[0] ? hotelObj.availableRooms[0] : '0', 10);
          if(availableRooms < roomsNeeded){ errors.push({ booking: b, reason: `Hotel ${hid} has only ${availableRooms} rooms` }); continue; }
          hotelObj.availableRooms[0] = String(Math.max(0, availableRooms - roomsNeeded));
        } else if(b.type === 'car'){
          const cid = b.item && (b.item.carId || b.item.carID || b.item.id); if(!cid){ errors.push({ booking: b, reason: 'Missing carId' }); continue; }
          if(!carsCopy || !carsCopy.cars || !Array.isArray(carsCopy.cars.car)){ errors.push({ booking: b, reason: 'Cars data unavailable' }); continue; }
          const carsArr = carsCopy.cars.car; const carObj = carsArr.find(c => (c.carId && c.carId[0] && String(c.carId[0]) === String(cid)));
          if(!carObj){ errors.push({ booking: b, reason: `Car ${cid} not found` }); continue; }
          const availableUnits = parseInt(carObj.availableUnits && carObj.availableUnits[0] ? carObj.availableUnits[0] : '0', 10);
          if(availableUnits < 1){ errors.push({ booking: b, reason: `Car ${cid} has no available units` }); continue; }
          carObj.availableUnits[0] = String(Math.max(0, availableUnits - 1));
        }
      }

      if(errors.length){ return res.json({ ok: false, details: errors }); }

      const saved = []; const now = Date.now();
      for(const b of incoming){ const bookingNumber = 'B' + now.toString(36) + '-' + Math.random().toString(36).slice(2,8); const rec = Object.assign({ bookingNumber, createdAt: new Date().toISOString() }, b); existingBookings.push(rec); saved.push(rec); }

      await writeJSON(bookingsPath, existingBookings);
      await writeJSON(flightsPath, flightsCopy);
      if(hotelsCopy){ const xmlOut = buildXml(hotelsCopy); await writeFileText(hotelsPath, xmlOut); }
      if(carsCopy){ const xmlOut2 = buildXml(carsCopy); await writeFileText(carsPath, xmlOut2); }

      res.json({ ok: true, bookings: saved });
    }catch(err){ console.error('POST /api/bookings error', err); res.status(500).json({ ok: false, error: err.message }); }
  });

  app.listen(PORT, () => { console.log(`Travel Deals server listening on http://localhost:${PORT}`); });

  module.exports = app;
