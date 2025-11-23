// Quick checker for flights.json — mirrors the main.js search logic
const fs = require('fs');
const path = require('path');

function loadFlights(filePath){
  try{
    let text = fs.readFileSync(filePath, 'utf8');
    try{ return JSON.parse(text); }catch(e){
      // Strip leading // markers at line starts and block comments, then parse
      const uncommented = text.replace(/^\s*\/\/\s?/mg, '');
      const noComments = uncommented.replace(/\/\*[\s\S]*?\*\//g, '');
      return JSON.parse(noComments);
    }
  }catch(e){
    console.error('Failed to load flights:', e.message);
    return [];
  }
}

function searchFlights(flights, origin, destination, departDate, seatsRequired){
  const o = (origin||'').toLowerCase();
  const d = (destination||'').toLowerCase();
  return flights.filter(f => (f.origin||'').toLowerCase()===o && (f.destination||'').toLowerCase()===d && f.departureDate === departDate && (f.availableSeats||0) >= seatsRequired);
}

function searchFlightsWithinRange(flights, origin, destination, departDate, seatsRequired, days){
  const base = new Date(departDate + 'T00:00:00'); if(isNaN(base.getTime())) return [];
  const results = [];
  for(let delta = -days; delta<=days; delta++){
    const d = new Date(base);
    d.setDate(base.getDate() + delta);
    const ds = d.toISOString().slice(0,10);
    const found = searchFlights(flights, origin, destination, ds, seatsRequired);
    if(found && found.length) results.push(...found.map(f=>Object.assign({matchDate: ds}, f)));
  }
  return results;
}

// Parameters to test
const origin = 'Dallas';
const destination = 'Los Angeles';
const departDate = '2024-09-09';
const seatsRequired = 1;
const days = 3;

const flightsFile = path.join(__dirname, '..', 'flights.json');
const flights = loadFlights(flightsFile);

console.log(`Loaded ${flights.length} flights from ${flightsFile}`);

const exact = searchFlights(flights, origin, destination, departDate, seatsRequired);
console.log('\nExact matches for', origin, '→', destination, departDate, 'seatsRequired=', seatsRequired);
if(exact.length===0) console.log('  (none)');
exact.forEach(f=>{
  console.log(`  ${f.flightId} ${f.origin}→${f.destination} ${f.departureDate} ${f.departureTime} -> ${f.arrivalDate} ${f.arrivalTime} seats:${f.availableSeats}`);
});

const nearby = searchFlightsWithinRange(flights, origin, destination, departDate, seatsRequired, days);
console.log(`\nNearby matches within ±${days} days:`);
if(nearby.length===0) console.log('  (none)');
nearby.forEach(f=>{
  console.log(`  ${f.flightId} ${f.origin}→${f.destination} depart:${f.departureDate} (matchDate:${f.matchDate}) ${f.departureTime} -> ${f.arrivalDate} ${f.arrivalTime} seats:${f.availableSeats}`);
});

// Also show distinct match dates found
const dates = [...new Set(nearby.map(f=>f.matchDate))];
console.log('\nDistinct match dates:', dates.join(', ') || '(none)');
