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
    // First pass: validate availability for all bookings
    const availabilityErrors = [];

    // Normalize hotels and cars lists for easier lookup
    let hotels = hotelsObj.hotels && hotelsObj.hotels.hotel ? hotelsObj.hotels.hotel : [];
    if(!Array.isArray(hotels) && hotels) hotels = [hotels];
    let cars = carsObj.cars && carsObj.cars.car ? carsObj.cars.car : [];
    if(!Array.isArray(cars) && cars) cars = [cars];

    for(const b of payload.bookings){
      if(b.type === 'flight' && b.item && b.item.flightId){
        const f = flights.find(x=>x.flightId === b.item.flightId);
        const seatsNeeded = (b.passengers && Array.isArray(b.passengers)) ? b.passengers.length : (b.seatsRequested || 1);
        if(!f) availabilityErrors.push({type:'flight', flightId: b.item.flightId, error: 'flight not found'});
        else if((f.availableSeats || 0) < seatsNeeded) availabilityErrors.push({type:'flight', flightId: b.item.flightId, available: f.availableSeats || 0, needed: seatsNeeded});
      }

      if(b.type === 'hotel' && b.item && b.item.hotelId){
        const h = hotels.find(x=>x.hotelId === b.item.hotelId);
        const rooms = parseInt(b.rooms || '1', 10);
        if(!h) availabilityErrors.push({type:'hotel', hotelId: b.item.hotelId, error:'hotel not found'});
        else if(parseInt(h.availableRooms || '0',10) < rooms) availabilityErrors.push({type:'hotel', hotelId: b.item.hotelId, available: parseInt(h.availableRooms||'0',10), needed: rooms});
      }

      if(b.type === 'car' && b.item && b.item.carId){
        const c = cars.find(x=>x.carId === b.item.carId);
        if(!c) availabilityErrors.push({type:'car', carId: b.item.carId, error:'car not found'});
        else if(parseInt(c.availableUnits || '0',10) < 1) availabilityErrors.push({type:'car', carId: b.item.carId, available: parseInt(c.availableUnits||'0',10), needed:1});
      }
    }

    if(availabilityErrors.length > 0){
      return res.status(409).json({ok:false, error:'insufficient availability', details: availabilityErrors});
    }

    // All good: apply updates and persist
    const savedRecs = [];
    for(const b of payload.bookings){
      const bookingNumber = 'B' + Date.now() + Math.floor(Math.random()*9000+1000);
      const rec = { bookingNumber, createdAt: new Date().toISOString(), ...b };
      if(b && b.bookingRef) rec.bookingRef = b.bookingRef;

      // Apply updates depending on type
      if(b.type === 'flight' && b.item && b.item.flightId){
        const f = flights.find(x=>x.flightId === b.item.flightId);
        const seatsNeeded = (b.passengers && Array.isArray(b.passengers)) ? b.passengers.length : (b.seatsRequested || 1);
        if(f) f.availableSeats = Math.max(0, (f.availableSeats || 0) - seatsNeeded);
      }

      if(b.type === 'hotel' && b.item && b.item.hotelId){
        const h = hotels.find(x=>x.hotelId === b.item.hotelId);
        const rooms = parseInt(b.rooms || '1', 10);
        if(h) h.availableRooms = String(Math.max(0, parseInt(h.availableRooms || '0',10) - rooms));
      }

      if(b.type === 'car' && b.item && b.item.carId){
        const c = cars.find(x=>x.carId === b.item.carId);
        if(c) c.availableUnits = String(Math.max(0, parseInt(c.availableUnits||'0',10) - 1));
      }

      savedRecs.push(rec);
      existing.push(rec);
    }

    // Persist updated bookings and flights
    await writeJSON(bookingsPath, existing);
    await writeJSON(flightsPath, flights);

    // Persist updated hotels XML
    hotelsObj.hotels = hotelsObj.hotels || {};
    hotelsObj.hotels.hotel = hotels;
    const hotelsXmlString = new xml2js.Builder().buildObject(hotelsObj);
    await fs.writeFile(hotelsPath, hotelsXmlString, 'utf8');

    // Persist updated cars XML
    carsObj.cars = carsObj.cars || {};
    carsObj.cars.car = cars;
    const carsXmlString = new xml2js.Builder().buildObject(carsObj);
    await fs.writeFile(carsPath, carsXmlString, 'utf8');

    // Return saved booking records so client can show confirmation
    res.json({ok:true, bookings: savedRecs});
  }catch(err){ console.error(err); res.status(500).json({ok:false,error:err.message}); }
});

app.listen(PORT, ()=>{ console.log(`Travel Deals server listening on http://localhost:${PORT}`); });
