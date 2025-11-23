// update_from_bookings disabled — removed from repository
// update_from_bookings.js
// Usage: node update_from_bookings.js bookings_latest.json
// This script reads a bookings JSON file (array of booking records) and applies
// updates to flights.json and hotels.xml in the repository root. It makes
// timestamped backups before modifying files and prints a short summary.

const fs = require('fs-extra');
const path = require('path');
const xml2js = require('xml2js');

async function main(){
  const arg = process.argv[2];
  if(!arg){
    console.error('Usage: node update_from_bookings.js <bookings.json>');
    process.exit(2);
  }
  const bookingsPath = path.resolve(arg);
  if(!await fs.pathExists(bookingsPath)){
    console.error('Bookings file not found:', bookingsPath);
    process.exit(2);
  }

  const repo = path.resolve(__dirname);
  const flightsPath = path.join(repo, 'flights.json');
  const hotelsPath = path.join(repo, 'hotels.xml');

  const now = new Date().toISOString().replace(/[:.]/g, '-');
  try{
    const bookings = await fs.readJson(bookingsPath);
    if(!Array.isArray(bookings)){
      console.error('Bookings file should be an array of booking records');
      process.exit(2);
    }

    // Backup originals
    if(await fs.pathExists(flightsPath)) await fs.copy(flightsPath, flightsPath + '.' + now + '.bak');
    if(await fs.pathExists(hotelsPath)) await fs.copy(hotelsPath, hotelsPath + '.' + now + '.bak');

    // Load flights
    let flights = [];
    if(await fs.pathExists(flightsPath)) flights = await fs.readJson(flightsPath);

    // Load hotels XML
    let hotelsXml = null; let hotelsObj = null;
    if(await fs.pathExists(hotelsPath)){
      hotelsXml = await fs.readFile(hotelsPath, 'utf8');
      hotelsObj = await xml2js.parseStringPromise(hotelsXml, { explicitArray: false });
    }

    // Apply bookings
    const summary = { flightsUpdated: 0, hotelsUpdated: 0 };
    for(const b of bookings){
      try{
        if(b.type === 'flight' && b.item && b.item.flightId){
          const f = flights.find(x => x.flightId === b.item.flightId);
          const seatsUsed = (Array.isArray(b.passengers) ? b.passengers.length : (b.seatsRequested || 1));
          if(f){
            f.availableSeats = Math.max(0, (f.availableSeats || 0) - seatsUsed);
            summary.flightsUpdated++;
          } else {
            console.warn('Flight not found for booking:', b.item.flightId);
          }
        }

        if(b.type === 'hotel' && b.item && b.item.hotelId && hotelsObj){
          // hotelsObj.hotels.hotel may be array or single
          let list = hotelsObj.hotels && hotelsObj.hotels.hotel ? hotelsObj.hotels.hotel : [];
          if(!Array.isArray(list) && list) list = [list];
          const h = list.find(x => String(x.hotelId) === String(b.item.hotelId));
          const rooms = parseInt(b.rooms || '1', 10) || 1;
          if(h){
            h.availableRooms = String(Math.max(0, parseInt(h.availableRooms || '0', 10) - rooms));
            summary.hotelsUpdated++;
          } else {
            console.warn('Hotel not found for booking:', b.item.hotelId);
          }
          // put back
          hotelsObj.hotels.hotel = list;
        }
      }catch(err){ console.error('Error applying booking', b, err); }
    }

    // Persist flights
    if(flights && flights.length){
      await fs.writeJson(flightsPath, flights, { spaces: 2 });
    }

    // Persist hotels
    if(hotelsObj){
      const builder = new xml2js.Builder();
      const xml = builder.buildObject(hotelsObj);
      await fs.writeFile(hotelsPath, xml, 'utf8');
    }

    console.log('Update complete. Summary:', summary);
    console.log('Original files were backed up with timestamp suffix.');
    process.exit(0);
  }catch(err){
    console.error('Fatal error:', err);
    process.exit(1);
  }
}

main();
