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
// server.js removed from this repository.
// The project is intentionally client-side only now. If you need a server-based
// workflow, re-add a minimal Node/Express API and wiring separately.

module.exports = {};
    const payload = req.body;
