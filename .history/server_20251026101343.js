const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const cors = require('cors');
const xml2js = require('xml2js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '2mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static site files from project root
app.use(express.static(path.join(__dirname)));

const flightsPath = path.join(__dirname, 'flights.json');
const hotelsPath = path.join(__dirname, 'hotels.xml');
const carsPath = path.join(__dirname, 'cars.xml');
const bookingsPath = path.join(__dirname, 'bookings.json');
const contactsPath = path.join(__dirname, 'contacts.json');

async function readJSON(p){ try{ return await fs.readJson(p); }catch(e){ return null; } }
async function writeJSON(p, obj){ return fs.writeJson(p, obj, {spaces:2}); }

// GET endpoints for debug/consumption (static files already served)
app.get('/api/flights', async (req,res)=>{ const f = await readJSON(flightsPath); res.json(f || []); });

// POST contact: append to contacts.json
app.post('/api/contact', async (req,res)=>{
  try{
    const payload = req.body;
    const list = (await readJSON(contactsPath)) || [];
    list.push(Object.assign({receivedAt: new Date().toISOString()}, payload));
    await writeJSON(contactsPath, list);
    res.json({ok:true});
  }catch(err){ console.error(err); res.status(500).json({ok:false,error:err.message}); }
});

// POST bookings: body { bookings: [ {type:'flight'|'hotel'|'car'|'cruise', item:..., passengers: [...], contactPhone } ] }
app.post('/api/bookings', async (req,res)=>{
  try{
    const payload = req.body;
    if(!payload || !Array.isArray(payload.bookings)) return res.status(400).json({ok:false, error:'invalid payload'});

    // load existing bookings
    const existing = (await readJSON(bookingsPath)) || [];

    // Load flights/hotels/cars
    const flights = (await readJSON(flightsPath)) || [];
    const hotelsXml = await fs.readFile(hotelsPath, 'utf8');
    const carsXml = await fs.readFile(carsPath, 'utf8');
    const hotelsObj = await xml2js.parseStringPromise(hotelsXml, {explicitArray:false});
    const carsObj = await xml2js.parseStringPromise(carsXml, {explicitArray:false});

    // Process each booking
    for(const b of payload.bookings){
      const bookingNumber = 'B' + Date.now() + Math.floor(Math.random()*9000+1000);
      const rec = { bookingNumber, createdAt: new Date().toISOString(), ...b };
      // If client provided a bookingRef, preserve it on the server record for traceability
      if(b && b.bookingRef){ rec.bookingRef = b.bookingRef; }

      // Apply updates depending on type
      if(b.type === 'flight' && b.item && b.item.flightId){
        const f = flights.find(x=>x.flightId === b.item.flightId);
        if(f){
          f.availableSeats = (f.availableSeats || 0) - (b.passengers?b.passengers.length:0);
          if(f.availableSeats < 0) f.availableSeats = 0;
        }
      }

      if(b.type === 'hotel' && b.item && b.item.hotelId){
        // hotelsObj.hotels.hotel could be array or object
        let hotels = hotelsObj.hotels && hotelsObj.hotels.hotel ? hotelsObj.hotels.hotel : [];
        if(!Array.isArray(hotels)) hotels = [hotels];
        const h = hotels.find(x=>x.hotelId === b.item.hotelId);
        if(h){
          const available = parseInt(h.availableRooms || '0', 10);
          const rooms = parseInt(b.rooms || '1', 10);
          h.availableRooms = String(Math.max(0, available - rooms));
        }
        // write back hotelsObj to XML after loop
        hotelsObj.hotels.hotel = hotels;
      }

      if(b.type === 'car' && b.item && b.item.carId){
        let cars = carsObj.cars && carsObj.cars.car ? carsObj.cars.car : [];
        if(!Array.isArray(cars)) cars = [cars];
        const c = cars.find(x=>x.carId === b.item.carId);
        if(c){ const avail = parseInt(c.availableUnits || '0',10); c.availableUnits = String(Math.max(0, avail - 1)); }
        carsObj.cars.car = cars;
      }

      existing.push(rec);
    }

    // Persist updated flights
    await writeJSON(bookingsPath, existing);
    await writeJSON(flightsPath, flights);

    // Persist updated hotels XML
    const builder = new xml2js.Builder({rootName:'hotels', xmldec:{version:'1.0', encoding:'UTF-8'}});
    const hotelsXmlOut = new xml2js.Builder().buildObject(hotelsObj);
    // xml2js.Builder above produced nested root; simpler: convert hotelsObj to xml
    const hotelsXmlString = new xml2js.Builder().buildObject(hotelsObj);
    await fs.writeFile(hotelsPath, hotelsXmlString, 'utf8');

    // Persist updated cars XML
    const carsXmlString = new xml2js.Builder().buildObject(carsObj);
    await fs.writeFile(carsPath, carsXmlString, 'utf8');

    res.json({ok:true});
  }catch(err){ console.error(err); res.status(500).json({ok:false,error:err.message}); }
});

app.listen(PORT, ()=>{ console.log(`Travel Deals server listening on http://localhost:${PORT}`); });
