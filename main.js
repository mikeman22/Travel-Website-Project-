/* main.js - Behavior & validation for TravelDeals
    This file includes detailed inline comments explaining each validation step, as required.
    It supports: datetime header, UI controls (font/bg color), page-specific validations for:
    Flights (regex where needed), Stays (no regex), Cars (DOM methods), Cruises (jQuery), Contact (regex)
*/

(function(){
  // Constants for allowed date window (assignment requires Sep 1, 2024 to Dec 1, 2024)
  const DATE_MIN = new Date('2024-09-01T00:00:00');
  const DATE_MAX = new Date('2024-12-01T00:00:00');

  // In-memory data loaded from project files
  let flightsData = [];
  let hotelsXmlText = null;
  let carsXmlText = null;

  // Fallback hotels XML for file:// or when fetch fails (ensures stays page works offline)
  const FALLBACK_HOTELS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<hotels>
  <hotel>
    <hotelId>H101</hotelId>
    <name>Dallas Grand Hotel</name>
    <city>Dallas</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>180</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H102</hotelId>
    <name>Uptown Dallas Suites</name>
    <city>Dallas</city>
    <availableRooms>25</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>220</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H103</hotelId>
    <name>Dallas Budget Inn</name>
    <city>Dallas</city>
    <availableRooms>50</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>90</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H104</hotelId>
    <name>Arlington Plaza Hotel</name>
    <city>Arlington</city>
    <availableRooms>18</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>125</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H105</hotelId>
    <name>Arlington Comfort Suites</name>
    <city>Arlington</city>
    <availableRooms>12</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>99</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H201</hotelId>
    <name>Houston Central</name>
    <city>Houston</city>
    <availableRooms>40</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>170</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H202</hotelId>
    <name>Galleria Suites Houston</name>
    <city>Houston</city>
    <availableRooms>20</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>210</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H203</hotelId>
    <name>Space City Motel</name>
    <city>Houston</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>100</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H301</hotelId>
    <name>Austin Downtown</name>
    <city>Austin</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>190</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H302</hotelId>
    <name>6th Street B&amp;B</name>
    <city>Austin</city>
    <availableRooms>15</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>240</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H303</hotelId>
    <name>South Congress Hotel</name>
    <city>Austin</city>
    <availableRooms>20</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>200</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H401</hotelId>
    <name>San Antonio Riverwalk</name>
    <city>San Antonio</city>
    <availableRooms>50</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>175</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H402</hotelId>
    <name>The Alamo Hotel</name>
    <city>San Antonio</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>150</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H403</hotelId>
    <name>San Antonio Suites</name>
    <city>San Antonio</city>
    <availableRooms>20</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>130</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H501</hotelId>
    <name>LA Central</name>
    <city>Los Angeles</city>
    <availableRooms>60</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>200</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H502</hotelId>
    <name>Hollywood Hills Hotel</name>
    <city>Los Angeles</city>
    <availableRooms>20</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>300</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H503</hotelId>
    <name>Santa Monica Pier Inn</name>
    <city>Los Angeles</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>250</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H601</hotelId>
    <name>SF Bay View</name>
    <city>San Francisco</city>
    <availableRooms>40</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>280</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H602</hotelId>
    <name>Golden Gate Hotel</name>
    <city>San Francisco</city>
    <availableRooms>25</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>220</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H603</hotelId>
    <name>Fisherman's Wharf Inn</name>
    <city>San Francisco</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>240</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H701</hotelId>
    <name>San Diego Gaslamp</name>
    <city>San Diego</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>190</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H702</hotelId>
    <name>La Jolla Cove Suites</name>
    <city>San Diego</city>
    <availableRooms>15</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>260</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H703</hotelId>
    <name>San Diego Mission Bay</name>
    <city>San Diego</city>
    <availableRooms>25</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>210</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H801</hotelId>
    <name>San Jose Tech Hub</name>
    <city>San Jose</city>
    <availableRooms>40</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>180</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H802</hotelId>
    <name>Silicon Valley Suites</name>
    <city>San Jose</city>
    <availableRooms>20</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>230</pricePerNight>
  </hotel>
  <hotel>
    <hotelId>H803</hotelId>
    <name>San Jose Airport Inn</name>
    <city>San Jose</city>
    <availableRooms>30</availableRooms>
    <date>2024-09-15</date>
    <pricePerNight>140</pricePerNight>
  </hotel>
</hotels>`;

  // Fallback cars XML for offline/file:// scenarios so pricing works without a server
  const CARS_XML_FALLBACK = `<?xml version="1.0" encoding="UTF-8"?>
<cars>
  <car>
    <carId>C104</carId>
    <city>Dallas</city>
    <type>SUV</type>
    <pricePerDay>80</pricePerDay>
    <availableUnits>12</availableUnits>
  </car>
  <car>
    <carId>C101</carId>
    <city>Dallas</city>
    <type>Economy</type>
    <pricePerDay>45</pricePerDay>
    <availableUnits>20</availableUnits>
  </car>
  <car>
    <carId>C504</carId>
    <city>Los Angeles</city>
    <type>SUV</type>
    <pricePerDay>90</pricePerDay>
    <availableUnits>18</availableUnits>
  </car>
  <car>
    <carId>C302</carId>
    <city>Austin</city>
    <type>Compact</type>
    <pricePerDay>60</pricePerDay>
    <availableUnits>15</availableUnits>
  </car>
</cars>`;

  // Load static data files (flights.json, hotels.xml, cars.xml) used by pages
  function loadData(){
    // return a promise that resolves when all data is fetched (silent-fail gracefully)
    return Promise.all([
      // Attempt to load flights.json. If it's valid JSON we parse it normally.
      // If the file contains comments (e.g. // ...), r.json() will fail — try a tolerant fallback
      fetch('flights.json').then(r=>{
        if(!r.ok) return [];
        // Try to parse JSON directly first
        return r.text().then(text => {
          try{
            return JSON.parse(text);
          }catch(err){
            // Fallback: try to tolerate commented JSON files by removing leading
            // '//' comment markers at the start of lines and block comments then parsing.
            try{
              const noLeading = text.replace(/^\s*\/\/\s?/mg, '');
              const noComments = noLeading.replace(/\/\*[\s\S]*?\*\//g, '');
              return JSON.parse(noComments);
            }catch(err2){
              return [];
            }
          }
        });
      }).catch(()=>[]).then(j=>{ flightsData = j; }),
      fetch('hotels.xml').then(r=>r.ok? r.text() : '').catch(()=>'').then(t=>{ hotelsXmlText = t; }),
      fetch('cars.xml').then(r=>r.ok? r.text() : '').catch(()=>'').then(t=>{ carsXmlText = t; })
    ]).then(()=>{
      // If hotels.xml failed to load (e.g., file:// restrictions), use embedded fallback
      if((!hotelsXmlText || hotelsXmlText.trim().length===0) && typeof window !== 'undefined'){
        try{ hotelsXmlText = FALLBACK_HOTELS_XML; }catch(e){}
      }
      // If flights failed to load (common when opening via file://), try embedded fallback
      try{
        if((!flightsData || flightsData.length === 0) && typeof window !== 'undefined'){
          if(Array.isArray(window.FALLBACK_FLIGHTS)){
            flightsData = window.FALLBACK_FLIGHTS;
          } else if(typeof window.FALLBACK_FLIGHTS_TEXT === 'string' && window.FALLBACK_FLIGHTS_TEXT.trim().length){
            const src = window.FALLBACK_FLIGHTS_TEXT;
            const noLeading = src.replace(/^\s*\/\/\s?/mg, '');
            const noComments = noLeading.replace(/\/\*[\s\S]*?\*\//g, '');
            flightsData = JSON.parse(noComments);
          }
        }
      }catch(e){ /* ignore parse errors; UI will show a clear message */ }
      // If cars.xml failed to load (file:// or fetch blocked), use embedded fallback so prices are available
      try{
        if((!carsXmlText || carsXmlText.trim().length===0) && typeof window !== 'undefined'){
          try{ carsXmlText = CARS_XML_FALLBACK; }catch(e){}
        }
      }catch(e){}
    }).catch(()=>{});
  }

  // Default list of cities (used if no page-specific lists exist)
  const allowedCitiesDefault = ["Dallas", "Houston", "Austin", "San Antonio", "Los Angeles", "San Francisco", "San Diego", "San Jose"];

  // Build allowed cities dynamically from the page controls when possible so
  // dropdowns always show all cities and validation accepts them.
  function getAllowedCitiesFromDOM(){
    try{
      const vals = new Set();
      // Any shared datalist (legacy) or selects we introduced for stable UX
      document.querySelectorAll('datalist#cities option, select#origin option, select#destination option, select#stayCity option, select#carCity option').forEach(o=>{
        const v = (o.value || o.textContent || '').trim();
        if(v) vals.add(v);
      });
      return Array.from(vals);
    }catch(e){ return []; }
  }

  // Utility: format Date to yyyy-mm-dd for input 'min' and 'max'
  function formatDateForInput(d){ const yyyy=d.getFullYear(); const mm=String(d.getMonth()+1).padStart(2,'0'); const dd=String(d.getDate()).padStart(2,'0'); return `${yyyy}-${mm}-${dd}`; }

  // --- Header datetime ---
  function initDateTime(){ const el = document.getElementById('datetime'); if(!el) return; function update(){ const now=new Date(); el.textContent = now.toLocaleString(); } update(); setInterval(update, 1000); }

  // --- Nav toggle for small screens ---
  function initNavToggle(){ const btns = document.querySelectorAll('.nav-toggle'); btns.forEach(btn => btn.addEventListener('click', ()=>{ const list = document.getElementById('nav-list'); const expanded = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', String(!expanded)); if(list) list.style.display = expanded ? 'none' : 'flex'; })); }

  // --- Font size and background color controls ---
  function initUIControls(){
    const fontCtrls = document.querySelectorAll('#fontSizeCtrl');
    const bgCtrls = document.querySelectorAll('#bgColorCtrl');

    function applyFont(size){ document.documentElement.style.fontSize = size + 'px'; localStorage.setItem('travel_font', size); }
    function applyBg(color){ document.documentElement.style.setProperty('--bg', color); localStorage.setItem('travel_bg', color); }

    // load saved values from localStorage so user preference persists across pages/sessions
    const savedFont = localStorage.getItem('travel_font');
    const savedBg = localStorage.getItem('travel_bg');
    if(savedFont) applyFont(savedFont);
    if(savedBg) applyBg(savedBg);

    fontCtrls.forEach(c => c.addEventListener('change', (e) => applyFont(e.target.value)));
    bgCtrls.forEach(c => c.addEventListener('input', (e) => applyBg(e.target.value)));
  }

  // --- Attach global date range limits to date inputs used for travel ---
  function attachGlobalDateRanges(){
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(inp => {
      // Only apply the assignment-specified min/max window to travel-related inputs.
      inp.setAttribute('min', formatDateForInput(DATE_MIN));
      inp.setAttribute('max', formatDateForInput(DATE_MAX));
    });
  }

  // --- Helper validators ---
  function isAllowedCity(name){
    const domList = getAllowedCitiesFromDOM();
    const list = (domList && domList.length) ? domList : allowedCitiesDefault;
    return list.map(s=>s.toLowerCase()).includes((name||'').toLowerCase());
  }
    function normalize(s){ return (s||'').trim(); }
    // Escape string for use in RegExp
    function escapeRegExp(s){ return (s||'').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function isDateStringInRange(s){ if(!s) return false; const d = new Date(s + 'T00:00:00'); return d >= DATE_MIN && d <= DATE_MAX; }

  // --- START OF NEW HELPERS ---
  // Formats phone number as (ddd)ddd-dddd
  function formatPhone(value) {
    let v = (value || '').replace(/\D/g, ''); // strip non-digits
    if (v.length > 10) v = v.slice(0, 10);
    if (v.length > 6) return `(${v.slice(0, 3)})${v.slice(3, 6)}-${v.slice(6)}`;
    if (v.length > 3) return `(${v.slice(0, 3)})${v.slice(3)}`;
    if (v.length > 0) return `(${v.slice(0, 3)}`;
    return '';
  }

  // Formats SSN as xxx-xx-xxxx
  function formatSSN(value) {
    let v = (value || '').replace(/\D/g, ''); // strip non-digits
    if (v.length > 9) v = v.slice(0, 9);
    if (v.length > 5) return `${v.slice(0, 3)}-${v.slice(3, 5)}-${v.slice(5)}`;
    if (v.length > 3) return `${v.slice(0, 3)}-${v.slice(3)}`;
    return v;
  }
  // --- END OF NEW HELPERS ---

  // --- Display helper: shows result or error messages in the results pane ---
  function displayResult(container, html, isError=false){ if(!container) return; container.innerHTML = `<div class="${isError ? 'error' : ''}">${html}</div>`; // trigger small animation
    container.classList.remove('animated-fade'); void container.offsetWidth; container.classList.add('animated-fade'); }

  // --- Formatting object for display ---
  function formatObject(obj){ return `<pre style="white-space:pre-wrap;margin:0;">${JSON.stringify(obj,null,2)}</pre>`; }

  // -------------------- Flights logic --------------------
  function initFlights(){
    console.debug('[TravelDeals] initFlights');
    const form = document.getElementById('flightForm'); if(!form) { console.warn('[TravelDeals] flightForm not found'); return; }
    const tripType = document.getElementById('tripType');
    const returnLabel = document.getElementById('returnLabel');
    const passengerToggle = document.getElementById('passengerToggle');
    const pForm = document.getElementById('passengerForm');
    const results = document.getElementById('flightResults');
  // mark the form so we can detect whether handlers were attached
  try{ form.dataset.handlersAttached = 'false'; }catch(e){}

    // Show/hide return date based on trip type (one-way vs round-trip)
    if(tripType && returnLabel) {
      tripType.addEventListener('change', ()=>{ returnLabel.style.display = tripType.value === 'round' ? '' : 'none'; });
    }

    // Passenger icon toggles a small passenger breakdown form
    if(passengerToggle && pForm){
      passengerToggle.addEventListener('click', ()=>{
        const isHidden = pForm.classList.toggle('hidden');
        // toggle aria states for accessibility
        try{ passengerToggle.setAttribute('aria-expanded', String(!isHidden)); pForm.setAttribute('aria-hidden', String(isHidden)); }catch(e){}
      });
    }

  // On submit validate inputs per assignment rules (using regex where required)
    form.addEventListener('submit', (e) => {
      try{ form.dataset.handlersAttached = 'true'; }catch(e){}
      e.preventDefault();
      const origin = normalize(document.getElementById('origin') && document.getElementById('origin').value);
      const destination = normalize(document.getElementById('destination') && document.getElementById('destination').value);
      const departDate = document.getElementById('departDate') && document.getElementById('departDate').value;
      const returnDate = document.getElementById('returnDate') && document.getElementById('returnDate').value;
      const adults = parseInt((document.getElementById('pAdults') && document.getElementById('pAdults').value) || '0', 10);
      const children = parseInt((document.getElementById('pChildren') && document.getElementById('pChildren').value) || '0', 10);
      const infants = parseInt((document.getElementById('pInfants') && document.getElementById('pInfants').value) || '0', 10);

      console.debug('[TravelDeals] flight submit', { origin, destination, departDate, returnDate, adults, children, infants, tripType: tripType && tripType.value });

      const errors = [];

      // Validate origin/destination against allowed cities (Texas or California).
      if(!isAllowedCity(origin)) errors.push('Origin must be a city in Texas or California.');
      if(!isAllowedCity(destination)) errors.push('Destination must be a city in Texas or California.');

      // --- START OF FIX (Add "Same City" Error) ---
      if (origin && destination && origin.toLowerCase() === destination.toLowerCase()) {
        errors.push('Origin and destination cannot be the same.');
      }
      // --- END OF FIX ---

      // Validate departure date is present and within the allowed window
      if(!departDate || !isDateStringInRange(departDate)) errors.push('Departure date is required and must be between Sep 1, 2024 and Dec 1, 2024.');

      // If round-trip, validate return date is present, within range, and not before departure
      if(tripType && tripType.value === 'round'){
        if(!returnDate || !isDateStringInRange(returnDate)) errors.push('Return date is required and must be between Sep 1, 2024 and Dec 1, 2024.');
        else {
          const dep = new Date(departDate + 'T00:00:00');
          const ret = new Date(returnDate + 'T00:00:00');
          if(isNaN(dep.getTime()) || isNaN(ret.getTime())) errors.push('Invalid date(s) provided.');
          else if(ret < dep) errors.push('Return date cannot be before departure date.');
        }
      }

  // Passenger counts per category cannot exceed 4 (assignment requirement)
      if(adults > 4 || children > 4 || infants > 4) errors.push('Number of passengers for each category cannot exceed 4.');
  // Require at least one adult for flight bookings
  if(adults < 1) errors.push('At least one adult passenger is required.');

      // Highlight invalid fields
      [ 'origin','destination','departDate','returnDate','pAdults','pChildren','pInfants' ].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('error'); });
      if(errors.length){
        // add error class to known related fields
        errors.forEach(err => {
          const low = err.toLowerCase();
          if(low.includes('origin')) document.getElementById('origin').classList.add('error');
          if(low.includes('destination')) document.getElementById('destination').classList.add('error');
          if(low.includes('departure') || low.includes('depart')) document.getElementById('departDate').classList.add('error');
          if(low.includes('return')) { const el = document.getElementById('returnDate'); if(el) el.classList.add('error'); }
          if(low.includes('adult')) document.getElementById('pAdults').classList.add('error');
        });
        displayResult(results, errors.map(e => `⚠️ ${e}`).join('<br>'), true); return;
      }

      // Build payload for search
      const payload = { type: tripType ? tripType.value : 'oneway', origin, destination, departDate, returnDate: (tripType && tripType.value==='round')?returnDate:'N/A', passengers: {adults,children,infants} };

      // If flights data is present, perform an availability search
  const passengersObj = { adults, children, infants };
  const totalPassengers = adults + children + infants;
  if(flightsData && flightsData.length){
        // Search matching flights for requested depart date
        const outMatches = searchFlights(origin, destination, departDate, totalPassengers);
        // For round-trip searches we also need to find return flights (destination -> origin)
        if(payload.type === 'round'){
          const retMatches = searchFlights(destination, origin, returnDate, totalPassengers);
          
          if((outMatches && outMatches.length) || (retMatches && retMatches.length) || (searchFlightsWithinRange(origin, destination, departDate, totalPassengers, 3).length > 0) || (searchFlightsWithinRange(destination, origin, returnDate, totalPassengers, 3).length > 0) ){
            results.innerHTML = ''; // Clear results area
            
            // Departing flights
            const outTitle = document.createElement('h3'); outTitle.textContent = 'Departing flights'; results.appendChild(outTitle);
            if(outMatches && outMatches.length){ 
              renderFlightResults(outMatches, results, passengersObj, 'depart'); 
            } else {
              const altOut = searchFlightsWithinRange(origin, destination, departDate, totalPassengers, 3);
              if(altOut && altOut.length){ 
                const msg = document.createElement('div');
                msg.innerHTML = `<strong>No exact departing matches — alternatives within 3 days:</strong>`;
                results.appendChild(msg);
                renderFlightResults(altOut, results, passengersObj, 'depart'); 
              }
              else { 
                const err = document.createElement('div');
                err.className = 'error';
                err.innerHTML = 'No available departing flights found for your criteria.';
                results.appendChild(err);
              }
            }

            // Returning flights
            const retTitle = document.createElement('h3'); retTitle.textContent = 'Returning flights'; results.appendChild(retTitle);
            if(retMatches && retMatches.length){ 
              renderFlightResults(retMatches, results, passengersObj, 'return'); 
            } else {
              const altRet = searchFlightsWithinRange(destination, origin, returnDate, totalPassengers, 3);
              if(altRet && altRet.length){ 
                const msg = document.createElement('div');
                msg.innerHTML = `<strong>No exact returning matches — alternatives within 3 days:</strong>`;
                results.appendChild(msg);
                renderFlightResults(altRet, results, passengersObj, 'return'); 
              }
              else { 
                const err = document.createElement('div');
                err.className = 'error';
                err.innerHTML = 'No available returning flights found for your criteria.';
                results.appendChild(err);
              }
            }
          } else {
             displayResult(results, `<strong>No available flights found for your round-trip criteria.</strong>`, true);
          }

        } else {
          // one-way search handling
          if(outMatches && outMatches.length){
            results.innerHTML = ''; // Clear results
            renderFlightResults(outMatches, results, passengersObj, payload.type);
          } else {
            // Try +-3 days
            const altMatches = searchFlightsWithinRange(origin, destination, departDate, totalPassengers, 3);
            if(altMatches && altMatches.length){
              results.innerHTML = ''; // Clear results
              const msg = document.createElement('div'); // Create message
              msg.innerHTML = `<strong>No exact matches — showing alternatives within 3 days:</strong>`;
              results.appendChild(msg); // Append message
              renderFlightResults(altMatches, results, passengersObj, payload.type); // Append results
            } else {
              displayResult(results, `<strong>No available flights found for your criteria.</strong>`, true);
            }
          }
        }
      } else {
        // Flight data was not loaded; show an informative message rather than a
        // synthetic fallback. This avoids confusion when flights.json is missing
        // or invalid.
        results.innerHTML = '';
        displayResult(results, `<strong>Flight data is not available. Please check <code>flights.json</code> or your network connection.</strong>`, true);
      }

      // clear any field highlights after success
      [ 'origin','destination','departDate','returnDate','pAdults','pChildren','pInfants' ].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('error'); });
    });

    // When the user clicks the native Reset button, clear results and UI
    form.addEventListener('reset', (e) => {
      // run after browser has applied the reset values
      setTimeout(() => {
        try{
          if(tripType && returnLabel) returnLabel.style.display = tripType.value === 'round' ? '' : 'none';
          if(pForm) pForm.classList.add('hidden');
          if(results) results.innerHTML = ''; // Clear results
        }catch(err){ console.debug('[TravelDeals] reset handler error', err); }
      }, 0);
    });
  }

  // Search helpers using flightsData
  function searchFlights(origin, destination, departDate, seatsRequired){
    if(!flightsData || flightsData.length === 0) return [];
    const o = (origin||'').toLowerCase(); const d = (destination||'').toLowerCase();
    return flightsData.filter(f => f.origin.toLowerCase()===o && f.destination.toLowerCase()===d && f.departureDate === departDate && f.availableSeats >= seatsRequired);
  }

  function searchFlightsWithinRange(origin, destination, departDate, seatsRequired, days){
    const base = new Date(departDate+'T00:00:00'); if(isNaN(base.getTime())) return [];
    const results = [];
    for(let delta = -days; delta<=days; delta++){
      const d = new Date(base); d.setDate(base.getDate() + delta);
      const ds = d.toISOString().slice(0,10);
      const found = searchFlights(origin, destination, ds, seatsRequired);
      if(found && found.length) results.push(...found.map(f=>Object.assign({matchDate:ds},f)));
    }
    return results;
  }

  // Render flight results and provide Add to Cart buttons
  function renderFlightResults(flights, container, passengersObj, tripType){
    if(!container) return;
    
    // NOTE: This function now APPENDS to the container.
    // The caller is responsible for clearing the container.

    flights.forEach(f => {
      const node = document.createElement('div'); node.className = 'result-item';
      // Use matchDate (from the within-range search) when present so the user sees the actual matching date
      const depDate = f.matchDate || f.departureDate || '';
      const arrDate = f.arrivalDate || '';
      const title = document.createElement('h4'); title.textContent = `${f.flightId} — ${f.origin} → ${f.destination} (${depDate})`;
      
      const pre = document.createElement('pre'); pre.style.whiteSpace='pre-wrap'; pre.style.margin='8px 0';
      
      // Calculate total price for all passengers
      const pax = passengersObj || {adults:0, children:0, infants:0};
      const priceAdult = Number(f.price || 0);
      const totalPrice = ( (pax.adults||0) * priceAdult ) + ( (pax.children||0) * priceAdult * 0.7 ) + ( (pax.infants||0) * priceAdult * 0.1 );

      // Include departure and arrival dates/times and show matchDate when applicable
      pre.textContent = `Departure: ${depDate} ${f.departureTime}  Arrival: ${arrDate} ${f.arrivalTime}\nAvailable seats: ${f.availableSeats}  Price (adult): $${f.price}\n\nTotal for ${pax.adults} adult(s), ${pax.children} child(ren), ${pax.infants} infant(s): $${totalPrice.toFixed(2)}`;
      if(f.matchDate){
        const note = document.createElement('div'); note.style.fontSize='0.9em'; note.style.marginTop='6px'; note.innerHTML = `<em>Shown date is a nearby match: ${f.matchDate}</em>`;
        node.appendChild(note);
      }

      const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
      btn.addEventListener('click', ()=>{
        addToCart({ type: 'flight', tripType: tripType, flight: f, passengers: passengersObj });
        btn.textContent='Added ✓'; btn.disabled=true;
      });
      node.appendChild(title); node.appendChild(pre); node.appendChild(btn); container.appendChild(node);
    });
  }

  // Cart: simple localStorage-based cart with add/get/save
  function getCart(){ try{ return JSON.parse(localStorage.getItem('travel_cart')||'[]'); }catch(e){ return []; } }
  function saveCart(cart){ localStorage.setItem('travel_cart', JSON.stringify(cart)); }
  
  // Compute cart item count (number of items in cart)
  function computeCartPassengerCount(){ 
    try{ 
      const cart = getCart(); 
      return cart.length; // Count items, not passengers
    }catch(e){ return 0; } 
  }

  // Update cart badge to show passenger/guest count
  function updateCartBadge(){ try{ const el = document.getElementById('cartCount'); if(!el) return; el.textContent = computeCartPassengerCount(); }catch(e){ /* ignore */ } }

  // Render the contents of the mini-cart dropdown (separate so it can be called from storage events)
  function renderMiniCartContents(mini){ try{ if(!mini) return; const cart = getCart(); mini.innerHTML = '<strong>Cart preview</strong><div style="margin-top:6px"></div>'; const body = mini.querySelector('div'); if(!cart || cart.length===0){ body.innerHTML = '<div>Your cart is empty.</div>'; return; }
      cart.forEach((it, idx)=>{
        const row = document.createElement('div'); row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center'; row.style.marginBottom='6px';
        const left = document.createElement('div'); left.style.flex='1'; left.style.marginRight='8px';
        if(it.type==='flight'){ left.textContent = `${it.flight.origin}→${it.flight.destination} ${it.flight.departureDate}`; }
        else if(it.type==='hotel'){ left.textContent = `${it.item.hotelName || it.item.hotelId || 'Hotel'}`; }
        else if(it.type==='car'){ left.textContent = `${it.item.type || it.item.carId || 'Car'}`; }
        else { left.textContent = `${it.type}`; }
        const controls = document.createElement('div');
        const btnView = document.createElement('button'); btnView.textContent='View'; btnView.className='btn'; btnView.style.marginRight='6px'; btnView.addEventListener('click', ()=>{ window.location.href='cart.html'; });
        const btnRem = document.createElement('button'); btnRem.textContent='Remove'; btnRem.className='btn'; btnRem.addEventListener('click', ()=>{ removeCartItem(idx); renderMiniCartContents(mini); updateCartBadge(); });
        controls.appendChild(btnView); controls.appendChild(btnRem);
        row.appendChild(left); row.appendChild(controls); body.appendChild(row);
      });
    }catch(e){ console.debug('renderMiniCartContents failed', e); } }

  // Create a small mini-cart dropdown that appears when clicking the Cart link in the header
  function createMiniCart(){ try{
      // Ensure only one miniCart exists
      let mini = document.getElementById('miniCart'); if(mini) return;
      mini = document.createElement('div'); mini.id = 'miniCart'; mini.style.position='absolute'; mini.style.minWidth='240px'; mini.style.maxWidth='360px'; mini.style.background='white'; mini.style.border='1px solid #ccc'; mini.style.boxShadow='0 4px 12px rgba(0,0,0,0.15)'; mini.style.padding='8px'; mini.style.zIndex=2000; mini.style.display='none'; mini.style.borderRadius='6px';
      document.body.appendChild(mini);

      // Toggle mini cart when clicking the header cart link(s)
      const cartLinks = Array.from(document.querySelectorAll('a[href="cart.html"]'));
      cartLinks.forEach(a => {
        a.addEventListener('click', (ev)=>{
          // prevent navigation when toggling
          ev.preventDefault(); positionAndShowMiniCart(a, mini);
        });
      });

      // Close when clicking outside
      document.addEventListener('click', (ev)=>{
        if(!mini) return; if(ev.target.closest && ev.target.closest('#miniCart')) return; if(ev.target.closest && ev.target.closest('a[href="cart.html"]')) return; mini.style.display='none';
      });

      // Position mini cart under clicked anchor
      function positionAndShowMiniCart(anchor, miniEl){ const rect = anchor.getBoundingClientRect(); miniEl.style.top = (rect.bottom + window.scrollY + 6) + 'px'; miniEl.style.left = (rect.left + window.scrollX) + 'px'; renderMiniCartContents(miniEl); miniEl.style.display='block'; }

    }catch(e){ console.debug('miniCart init failed', e); } }

  // Remove an item from the cart by index and refresh views
  function removeCartItem(index){ try{ const cart = getCart(); if(index < 0 || index >= cart.length) return; cart.splice(index,1); saveCart(cart); try{ updateCartBadge(); }catch(e){} // refresh cart page if visible
    if(document.getElementById('cartContents')) initCartPage(); // hide mini cart if open
    const mini = document.getElementById('miniCart'); if(mini) mini.style.display='none'; }catch(e){ console.error(e); } }

  // Edit an item in the cart (simple inline edits for common types)
  function editCartItem(index){ try{ const cart = getCart(); const it = cart[index]; if(!it) return; if(it.type === 'flight'){ const adults = prompt('Adults', (it.passengers && it.passengers.adults) || 1); const children = prompt('Children', (it.passengers && it.passengers.children) || 0); const infants = prompt('Infants', (it.passengers && it.passengers.infants) || 0); it.passengers = { adults: Number(adults||0), children: Number(children||0), infants: Number(infants||0) }; cart[index] = it; saveCart(cart); initCartPage(); updateCartBadge(); } else if(it.type === 'hotel'){ const rooms = prompt('Rooms', it.rooms || 1); it.rooms = Number(rooms||1); cart[index] = it; saveCart(cart); initCartPage(); updateCartBadge(); } else { alert('Edit not supported for this item type. You can remove and re-add it.'); } }catch(e){ console.error(e); } }

  // Listen for storage changes so multiple tabs/windows stay in sync
  window.addEventListener('storage', (e)=>{
    if(e.key === 'travel_cart'){
      updateCartBadge();
      if(document.getElementById('cartContents')) initCartPage();
      const mini = document.getElementById('miniCart'); if(mini && mini.style.display === 'block') renderMiniCartContents(mini);
    }
  });

  function addToCart(item){ const cart = getCart(); cart.push(item); saveCart(cart); try{ updateCartBadge(); createMiniCart(); }catch(e){} }

  // Utility to download JSON data as a file
  function downloadJSON(filename, data){ try{ const json = JSON.stringify(data, null, 2); const blob = new Blob([json], {type: 'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); }catch(e){ alert('Download failed: '+e); } }

  // Render booking confirmation details on the cart page
  function showBookingConfirmation(bookings){
    try{
      const out = document.getElementById('cartContents'); if(!out) return;
      out.innerHTML = '<h3>Booking Confirmation</h3>';
      bookings.forEach(b => {
        const card = document.createElement('div'); card.className='result-item';
        const header = document.createElement('div'); header.innerHTML = `<strong>Booking #: ${b.bookingNumber || ''}</strong> <div>BookingRef: ${b.bookingRef || ''}</div><div>User-ID: ${b.userId || ''}</div><div>Contact phone: ${b.contactPhone || ''}</div>`;
        card.appendChild(header);
        if(b.type === 'flight' || (b.item && b.item.flightId)){
          const f = b.item || b.flight || {};
          const details = document.createElement('div'); details.innerHTML = `Flight-ID: ${f.flightId || ''} <br> ${f.origin || ''} → ${f.destination || ''} <br> Departure: ${f.departureDate || ''} ${f.departureTime || ''} <br> Arrival: ${f.arrivalDate || ''} ${f.arrivalTime || ''}`;
          card.appendChild(details);
          if(b.totalPrice !== undefined) { const priceDiv = document.createElement('div'); priceDiv.innerHTML = `<strong>Total price: $${Number(b.totalPrice).toFixed(2)}</strong>`; card.appendChild(priceDiv); }
        }
        if(b.type === 'hotel' || (b.item && b.item.hotelId)){
          const h = b.item || {};
          const hotelDiv = document.createElement('div');
          hotelDiv.innerHTML = `Hotel: ${h.hotelName || ''} (ID: ${h.hotelId || ''}) <br> City: ${h.city || ''} <br> Check-in: ${h.checkIn || ''} <br> Check-out: ${h.checkOut || ''} <br> Rooms: ${b.rooms || ''} <br> Price/night: $${Number(h.pricePerNight||0).toFixed(2)} <br> <strong>Total price: $${Number(b.totalPrice||0).toFixed(2)}</strong>`;
          card.appendChild(hotelDiv);
        }
        if(Array.isArray(b.passengers) && b.passengers.length){
          const pheader = document.createElement('div'); pheader.innerHTML = '<strong>Passengers</strong>';
          const plist = document.createElement('div'); b.passengers.forEach(p=>{ const pdiv = document.createElement('div'); pdiv.innerHTML = `SSN: ${p.ssn || ''} — ${p.first || ''} ${p.last || ''} — DOB: ${p.dob || ''}`; plist.appendChild(pdiv); });
          card.appendChild(pheader); card.appendChild(plist);
        }
        out.appendChild(card);
      });
      // offer download of bookings JSON
      const dl = document.createElement('button'); dl.className='btn'; dl.textContent = 'Download booking(s) JSON'; dl.addEventListener('click', ()=>{ downloadJSON('bookings_result.json', bookings); });
      out.appendChild(dl);
    }catch(e){ console.error('showBookingConfirmation error', e); }
  }

  // Initialize cart page (if present)
  function initCartPage(){ const el = document.getElementById('cartContents'); if(!el) return;
    const cart = getCart(); el.innerHTML = '';
    if(cart.length===0){ el.innerHTML = '<div class="result-item">Your cart is empty.</div>'; return; }

    // Detect paired round-trip flights: find flight items that are inverse routes
    const flightItems = cart.map((it, idx) => ({ it, idx })).filter(x=>x.it.type==='flight');
    const paired = new Set();
    const pairs = [];
    for(let i=0;i<flightItems.length;i++){
      for(let j=i+1;j<flightItems.length;j++){
        const a = flightItems[i].it; const b = flightItems[j].it;
        if(a.flight && b.flight && a.flight.origin === b.flight.destination && a.flight.destination === b.flight.origin){
          pairs.push({ aIndex: flightItems[i].idx, bIndex: flightItems[j].idx }); paired.add(flightItems[i].idx); paired.add(flightItems[j].idx);
        }
      }
    }

  cart.forEach((it, idx)=>{
      const card = document.createElement('div'); card.className='result-item';
      let html = `<strong>Item ${idx+1} — ${it.type.toUpperCase()}</strong>`;
      if(it.type==='flight' && paired.has(idx)){
        const pr = pairs.find(p=>p.aIndex===idx || p.bIndex===idx);
        if(pr){
          const otherIdx = (pr.aIndex===idx) ? pr.bIndex : pr.aIndex;
          const thisDate = new Date(it.flight.departureDate + 'T00:00:00');
          const other = cart[otherIdx];
          const otherDate = new Date(other.flight.departureDate + 'T00:00:00');
          html += ` <em>(${ thisDate <= otherDate ? 'Departing flight' : 'Returning flight' })</em>`;
        }
      }
      html += '<br>';
      if(it.type==='flight'){
        const pax = it.passengers || {adults:0,children:0,infants:0};
        html += `<div>${it.flight.flightId} ${it.flight.origin} → ${it.flight.destination} on ${it.flight.departureDate} @ ${it.flight.departureTime}</div><div>Arrival: ${it.flight.arrivalDate || ''} @ ${it.flight.arrivalTime || ''}</div><div>Adults: ${pax.adults} Children: ${pax.children} Infants: ${pax.infants}</div><div>Price (adult): $${it.flight.price}</div>`;
        const priceAdult = Number(it.flight.price || 0);
        const totalPrice = ( (pax.adults||0) * priceAdult ) + ( (pax.children||0) * priceAdult * 0.7 ) + ( (pax.infants||0) * priceAdult * 0.1 );
        html += `<div><strong>Estimated total price (this flight): $${totalPrice.toFixed(2)}</strong></div>`;
      
      } else if(it.type === 'hotel'){
        const guests = it.guests || {adults:0, children:0, infants:0};
        html += `<div>Hotel: ${it.item.hotelName || it.item.hotelId}</div>`;
        html += `<div>City: ${it.item.city || 'N/A'}</div>`;
        html += `<div>Rooms: ${it.rooms || 1}</div>`;
        html += `<div>Guests: ${guests.adults} Adult(s), ${guests.children} Child(ren), ${guests.infants} Infant(s)</div>`;
        html += `<div>Check-in: ${it.checkIn || 'N/A'}</div><div>Check-out: ${it.checkOut || 'N/A'}</div>`;
        
        // Calculate total price
        if (it.checkIn && it.checkOut && it.item.pricePerNight) {
            const date1 = new Date(it.checkIn + 'T00:00:00');
            const date2 = new Date(it.checkOut + 'T00:00:00');
            const timeDiff = date2.getTime() - date1.getTime();
            const nights = Math.ceil(timeDiff / (1000 * 3600 * 24)); // Calculate number of nights
            
            if (nights > 0) {
                const pricePerNight = Number(it.item.pricePerNight || 0);
                const rooms = Number(it.rooms || 1);
                const totalHotelPrice = pricePerNight * rooms * nights;
                html += `<div>Price per night/room: $${pricePerNight.toFixed(2)}</div>`;
                html += `<div><strong>Estimated total price (${nights} night(s), ${rooms} room(s)): $${totalHotelPrice.toFixed(2)}</strong></div>`;
            } else {
                 html += `<div>Price per night/room: $${Number(it.item.pricePerNight || 0).toFixed(2)}</div>`;
            }
        }

      } else if(it.type === 'car'){
        const carId = it.item && (it.item.carId || it.item.carID || it.item.id) || '';
        const ctype = it.item && it.item.type || '';
        const city = it.item && it.item.city || it.item && it.item.city || '';
        const pricePerDay = Number((it.item && it.item.pricePerDay) || it.item && it.item.price || 0);
        const pick = it.pick || it.pickup || it.pickUp || '';
        const drop = it.drop || it.dropoff || it.dropOff || '';
        let days = 1;
        try{ if(pick && drop){ const d1 = new Date(pick + 'T00:00:00'); const d2 = new Date(drop + 'T00:00:00'); days = Math.max(1, Math.round((d2.getTime()-d1.getTime())/(1000*60*60*24))); } }catch(e){}
        const total = (typeof it.totalPrice !== 'undefined') ? Number(it.totalPrice) : (pricePerDay * days);
        html += `<div>Car: ${ctype} ${carId ? ' — ' + carId : ''}</div>`;
        if(city) html += `<div>City: ${city}</div>`;
        if(pick) html += `<div>Pick-up: ${pick}</div>`;
        if(drop) html += `<div>Drop-off: ${drop}</div>`;
  html += `<div>Price per day: $${pricePerDay.toFixed(2)}</div>`;
  // Show available units when known
  const availUnits = (it.item && (typeof it.item.availableUnits !== 'undefined')) ? it.item.availableUnits : null;
  if(availUnits !== null){ html += `<div>Available units: ${availUnits}</div>`; }
        html += `<div><strong>Estimated total (${days} day(s)): $${total.toFixed(2)}</strong></div>`;
      } else {
        html += `<div>${JSON.stringify(it.item||{})}</div>`;
      }

      // action buttons
      html += `<div style="margin-top:8px"><button class="btn view-item" data-idx="${idx}">View</button> <button class="btn edit-item" data-idx="${idx}">Edit</button> <button class="btn remove-item" data-idx="${idx}">Remove</button></div>`;
      card.innerHTML = html;
      el.appendChild(card);
      // attach listeners
      const btnRemove = card.querySelector('.remove-item'); if(btnRemove) btnRemove.addEventListener('click', (e)=>{ e.preventDefault(); removeCartItem(idx); });
      const btnEdit = card.querySelector('.edit-item'); if(btnEdit) btnEdit.addEventListener('click', (e)=>{ e.preventDefault(); editCartItem(idx); });
      const btnView = card.querySelector('.view-item'); if(btnView) btnView.addEventListener('click', (e)=>{ e.preventDefault(); window.location.href='cart.html'; });
    });

    // If there are round-trip pairs, show a combined total summary for each pair
    try{
      if(pairs.length > 0){
        const summaryCard = document.createElement('div'); summaryCard.className='result-item';
        const title = document.createElement('h4'); title.textContent = 'Round-trip combined totals'; summaryCard.appendChild(title);
        const list = document.createElement('ul');
        pairs.forEach(p=>{
          const a = cart[p.aIndex]; const b = cart[p.bIndex];
          let total = 0;
          function priceForFlightItem(it){
            const pax = it.passengers || {adults:0,children:0,infants:0};
            const priceAdult = Number(it.flight && it.flight.price || 0);
            return ( (pax.adults||0) * priceAdult ) + ( (pax.children||0) * priceAdult * 0.7 ) + ( (pax.infants||0) * priceAdult * 0.1 );
          }
          if(a && a.type==='flight') total += priceForFlightItem(a);
          if(b && b.type==='flight') total += priceForFlightItem(b);
          const li = document.createElement('li');
          const aLabel = a && a.flight ? `${a.flight.origin}→${a.flight.destination}` : 'Flight A';
          const bLabel = b && b.flight ? `${b.flight.origin}→${b.flight.destination}` : 'Flight B';
          li.textContent = `${aLabel} + ${bLabel}: $${total.toFixed(2)}`;
          list.appendChild(li);
        });
        summaryCard.appendChild(list);
        el.appendChild(summaryCard);
      }
    }catch(e){ /* ignore summary errors */ }

  // Show booking form for flights (simple unified form for demonstration)
    const formArea = document.getElementById('bookingFormArea'); formArea.innerHTML = '';
    const form = document.createElement('form'); form.className='form-card';
    // Build booking form dynamically so we can collect per-passenger info for each cart item
    const phoneLabel = document.createElement('label'); phoneLabel.textContent = 'Contact phone: ';
    const phoneInput = document.createElement('input'); phoneInput.id = 'bookingPhone'; phoneInput.placeholder='(123) 456-7890'; 
    
    // --- START OF FIX (Auto-format phone) ---
    phoneInput.addEventListener('input', (e) => { e.target.value = formatPhone(e.target.value); });
    // --- END OF FIX ---
    
    phoneLabel.appendChild(phoneInput);
    form.appendChild(phoneLabel);

    // For each cart item, create passenger entry groups as needed
    cart.forEach((it, idx) => {
      const itemBlock = document.createElement('div'); itemBlock.className='result-item';
      const title = document.createElement('h4'); title.textContent = `Item ${idx+1} — ${it.type.toUpperCase()}`; itemBlock.appendChild(title);
      if(it.type === 'flight'){
        const details = document.createElement('div'); details.textContent = `${it.flight.flightId} ${it.flight.origin} → ${it.flight.destination} on ${it.flight.departureDate} @ ${it.flight.departureTime}`;
        itemBlock.appendChild(details);
        const pax = it.passengers || {adults:0,children:0,infants:0};
        const summary = document.createElement('div'); summary.textContent = `Adults: ${pax.adults}  Children: ${pax.children}  Infants: ${pax.infants}`;
        itemBlock.appendChild(summary);

        // Generate passenger fields in order: adults, children, infants
        const total = (pax.adults||0) + (pax.children||0) + (pax.infants||0);
        const wrapper = document.createElement('div'); wrapper.className='passenger-list';
        let seq = 0;
        function addCategory(cat, n){
          for(let i=0;i<n;i++){
            const pdiv = document.createElement('div'); pdiv.style.marginTop='8px';
            const title = document.createElement('strong'); title.textContent = `${cat.toUpperCase()} #${i+1}`; pdiv.appendChild(title);
            
            const fn = document.createElement('input'); fn.placeholder='First name'; fn.id = `p_${idx}_first_${seq}`; fn.style.marginLeft='8px';
            const ln = document.createElement('input'); ln.placeholder='Last name'; ln.id = `p_${idx}_last_${seq}`; ln.style.marginLeft='8px';
            
            // --- START OF FIX (Add DOB Label) ---
            const dobLabel = document.createElement('label'); dobLabel.textContent = ' DOB: '; dobLabel.style.marginLeft='8px';
            const dob = document.createElement('input'); dob.type='date'; dob.id = `p_${idx}_dob_${seq}`;
            dobLabel.appendChild(dob);
            // --- END OF FIX ---
            
            const ssn = document.createElement('input'); ssn.placeholder='SSN (xxx-xx-xxxx)'; ssn.id = `p_${idx}_ssn_${seq}`; ssn.style.marginLeft='8px';
            
            // --- START OF FIX (Auto-format SSN) ---
            ssn.addEventListener('input', (e) => { e.target.value = formatSSN(e.target.value); });
            // --- END OF FIX ---
            
            pdiv.appendChild(fn); pdiv.appendChild(ln); pdiv.appendChild(dobLabel); pdiv.appendChild(ssn);
            wrapper.appendChild(pdiv);
            seq++;
          }
        }
        addCategory('adult', pax.adults||0);
        addCategory('child', pax.children||0);
        addCategory('infant', pax.infants||0);
        itemBlock.appendChild(wrapper);

        // Price preview
        const priceAdult = Number(it.flight.price || 0);
        const totalPrice = ( (pax.adults||0) * priceAdult ) + ( (pax.children||0) * priceAdult * 0.7 ) + ( (pax.infants||0) * priceAdult * 0.1 );
        const priceDiv = document.createElement('div'); priceDiv.style.marginTop='8px'; priceDiv.textContent = `Estimated total price: $${totalPrice.toFixed(2)}`;
        itemBlock.appendChild(priceDiv);
      } else {
        // other item types get a simple representation
        itemBlock.appendChild(document.createElement('div')).textContent = JSON.stringify(it.item || {});
      }
      form.appendChild(itemBlock);
    });

    const actions = document.createElement('div'); actions.style.marginTop='12px';
    const btnBook = document.createElement('button'); btnBook.className='btn primary'; btnBook.id='finalizeBooking'; btnBook.textContent='Book';
    const btnClear = document.createElement('button'); btnClear.className='btn'; btnClear.id='clearCart'; btnClear.textContent='Clear cart';
    actions.appendChild(btnBook); actions.appendChild(document.createTextNode(' ')); actions.appendChild(btnClear);
    form.appendChild(actions);
    formArea.appendChild(form);
  // Add utility controls: download bookings and snapshots
  const util = document.createElement('div'); util.style.marginTop='12px';
  const btnAllBookings = document.createElement('button'); btnAllBookings.className='btn'; btnAllBookings.textContent='Download ALL bookings (JSON)';
  const btnLastBooking = document.createElement('button'); btnLastBooking.className='btn'; btnLastBooking.textContent='Download LATEST booking (JSON)';
  const btnFlights = document.createElement('button'); btnFlights.className='btn'; btnFlights.textContent='Download flights snapshot (JSON)';
  const btnHotels = document.createElement('button'); btnHotels.className='btn'; btnHotels.textContent='Download hotels snapshot (XML)';
  const btnCars = document.createElement('button'); btnCars.className='btn'; btnCars.textContent='Download cars snapshot (XML)';
  const btnPushLatest = document.createElement('button'); btnPushLatest.className='btn'; btnPushLatest.textContent='Push LATEST booking to server';
  const btnPushAll = document.createElement('button'); btnPushAll.className='btn'; btnPushAll.textContent='Push ALL bookings to server';
  btnAllBookings.addEventListener('click', (e)=>{ e.preventDefault(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); if(bookings.length===0){ alert('No bookings to download'); return; } downloadJSON('bookings_all.json', bookings); });
  btnLastBooking.addEventListener('click', (e)=>{ e.preventDefault(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); if(bookings.length===0){ alert('No bookings to download'); return; } const last = bookings[bookings.length-1]; if(!last || !last.bookingRef){ alert('No recent booking found'); return; } const group = bookings.filter(b=>b.bookingRef === last.bookingRef); if(group.length===0) { alert('No grouped booking found'); return; } downloadJSON('bookings_latest.json', group); });
  btnFlights.addEventListener('click', (e)=>{ e.preventDefault(); const snap = JSON.parse(localStorage.getItem('flights_snapshot')||'[]'); if(!snap || snap.length===0){ alert('No flights snapshot available (try making a booking first)'); return; } downloadJSON('flights_snapshot.json', snap); });
  btnFlights.addEventListener('click', (e)=>{ e.preventDefault(); const snap = JSON.parse(localStorage.getItem('flights_snapshot')||'[]'); if(!snap || snap.length===0){ alert('No flights snapshot available (try making a booking first)'); return; } downloadJSON('flights_snapshot.json', snap); });
  btnHotels.addEventListener('click', (e)=>{ e.preventDefault(); const xml = localStorage.getItem('hotels_snapshot_xml')||''; if(!xml){ alert('No hotels snapshot available (try making a booking first)'); return; } const blob = new Blob([xml], {type:'application/xml'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='hotels_snapshot.xml'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); });
  btnCars.addEventListener('click', (e)=>{ e.preventDefault(); const xml = localStorage.getItem('cars_snapshot_xml')||''; if(!xml){ alert('No cars snapshot available (try making a booking first)'); return; } const blob = new Blob([xml], {type:'application/xml'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='cars_snapshot.xml'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); });
  util.appendChild(btnAllBookings); util.appendChild(document.createTextNode(' ')); util.appendChild(btnLastBooking); util.appendChild(document.createTextNode(' ')); util.appendChild(btnFlights); util.appendChild(document.createTextNode(' ')); util.appendChild(btnHotels); util.appendChild(document.createTextNode(' ')); util.appendChild(btnCars); formArea.appendChild(util);
  // Server push buttons
  const pushArea = document.createElement('div'); pushArea.style.marginTop='8px';
  pushArea.appendChild(btnPushLatest); pushArea.appendChild(document.createTextNode(' ')); pushArea.appendChild(btnPushAll);
  formArea.appendChild(pushArea);

  // Helper to POST bookings to server
  async function postBookingsToServer(bookings){
    try{
      const resp = await fetch('/api/bookings', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ bookings }) });
      const json = await resp.json();
      if(resp.ok && json && json.ok){
        // server returned saved records
        const saved = json.bookings || [];
        // merge into local storage bookings list (avoid duplicates by bookingNumber)
        const existing = JSON.parse(localStorage.getItem('travel_bookings')||'[]');
        saved.forEach(s => { if(!existing.find(x=>x.bookingNumber===s.bookingNumber)) existing.push(s); });
        localStorage.setItem('travel_bookings', JSON.stringify(existing));
        // refresh snapshots from server endpoints where available
  try{ const f = await fetch('/api/flights'); if(f.ok){ const jf = await f.json(); if(jf){ localStorage.setItem('flights_snapshot', JSON.stringify(jf)); flightsData = jf; } } }catch(e){}
        displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `<strong>Server saved ${saved.length} booking(s).</strong>`);
        return true;
      } else {
        const details = (json && json.details) ? JSON.stringify(json.details) : (json && json.error) ? json.error : 'Server rejected bookings';
        displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `<strong>Server error:</strong><br>${details}`, true);
        return false;
      }
    }catch(err){ displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `Failed to reach server: ${err.message}`, true); return false; }
  }

  btnPushLatest.addEventListener('click', async (e)=>{ e.preventDefault(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); if(bookings.length===0){ alert('No bookings available locally to push'); return; } const last = bookings[bookings.length-1]; if(!last || !last.bookingRef){ alert('No grouped recent booking found'); return; } const group = bookings.filter(b=>b.bookingRef === last.bookingRef); if(group.length===0){ alert('No grouped booking found'); return; } btnPushLatest.textContent='Pushing...'; btnPushLatest.disabled=true; await postBookingsToServer(group); btnPushLatest.textContent='Push LATEST booking to server'; btnPushLatest.disabled=false; });

  btnPushAll.addEventListener('click', async (e)=>{ e.preventDefault(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); if(bookings.length===0){ alert('No bookings available locally to push'); return; } btnPushAll.textContent='Pushing...'; btnPushAll.disabled=true; await postBookingsToServer(bookings); btnPushAll.textContent='Push ALL bookings to server'; btnPushAll.disabled=false; });

  // --------- File System Access API helpers (optional, Chromium only) ---------
  // Allow the user to grant write access to a local flights.json so the client
  // can directly overwrite it when bookings are made (no Node server required).
  let flightsFileHandle = null;
  // Allow the user to grant write access to a local cars.xml so the client
  // can directly overwrite it when bookings are made (no Node server required).
  let carsFileHandle = null;

  async function requestFlightsFileAccess(){
    if(!window.showOpenFilePicker){ alert('Your browser does not support the File System Access API. Use the server or download+script method.'); return; }
    try{
      const [handle] = await window.showOpenFilePicker({
        types: [{ description: 'JSON', accept: {'application/json': ['.json'] } }],
        excludeAcceptAllOption: true,
        multiple: false
      });
      // Basic check: suggested name contains flights
      flightsFileHandle = handle;
      displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `<strong>File access granted for:</strong> ${handle.name}`);
    }catch(err){ console.debug('File access cancelled or failed', err); alert('File access not granted.'); }
  }

  async function writeFlightsFileFromSnapshot(){
    if(!flightsFileHandle){ alert('No flights.json file handle available. Click "Grant flights.json access" first.'); return false; }
    try{
      const snap = JSON.parse(localStorage.getItem('flights_snapshot')||'[]');
      if(!snap || !snap.length){ alert('No flights snapshot available in localStorage. Make a booking first or fetch /api/flights.'); return false; }
      const writable = await flightsFileHandle.createWritable();
      await writable.write(JSON.stringify(snap, null, 2));
      await writable.close();
      displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `<strong>flights.json updated successfully.</strong>`);
      return true;
    }catch(err){ console.error('writeFlightsFileFromSnapshot failed', err); alert('Failed to write flights.json: ' + (err && err.message)); return false; }
  }
  
  async function requestCarsFileAccess(){
    // Prefer save picker when available so user can create/choose a file name
    if(!window.showSaveFilePicker && !window.showOpenFilePicker){ alert('Your browser does not support the File System Access API. Use the download method instead.'); return; }
    try{
      let handle;
      if(window.showSaveFilePicker){
        handle = await window.showSaveFilePicker({
          suggestedName: 'cars.xml',
          types: [{ description: 'XML', accept: {'application/xml': ['.xml'] } }],
        });
      } else {
        const [h] = await window.showOpenFilePicker({ types:[{ description:'XML', accept:{'application/xml':['.xml']} }], multiple:false });
        handle = h;
      }
      carsFileHandle = handle;
      displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `<strong>File access granted for:</strong> ${handle.name}`);
    }catch(err){ console.debug('Cars file access cancelled or failed', err); alert('File access not granted.'); }
  }

  async function writeCarsFileFromSnapshot(){
    if(!carsFileHandle){ alert('No cars.xml file handle available. Click "Grant cars.xml access" first.'); return false; }
    try{
      const xml = localStorage.getItem('cars_snapshot_xml') || carsXmlText || '';
      if(!xml || xml.length === 0){ alert('No cars snapshot available in localStorage. Make a booking first or refresh from source.'); return false; }
      const writable = await carsFileHandle.createWritable();
      await writable.write(xml);
      await writable.close();
      displayResult(document.getElementById('bookingFormArea')||document.getElementById('cartContents')||document.body, `<strong>cars.xml updated successfully.</strong>`);
      return true;
    }catch(err){ console.error('writeCarsFileFromSnapshot failed', err); alert('Failed to write cars.xml: ' + (err && err.message)); return false; }
  }
  const btnGrantFlights = document.createElement('button'); btnGrantFlights.className='btn'; btnGrantFlights.textContent='Grant flights.json access';
  const btnSaveFlightsFile = document.createElement('button'); btnSaveFlightsFile.className='btn'; btnSaveFlightsFile.textContent='Save flights snapshot to file';
  btnGrantFlights.addEventListener('click', (e)=>{ e.preventDefault(); requestFlightsFileAccess(); });
  btnSaveFlightsFile.addEventListener('click', async (e)=>{ e.preventDefault(); btnSaveFlightsFile.disabled=true; btnSaveFlightsFile.textContent='Saving...'; await writeFlightsFileFromSnapshot(); btnSaveFlightsFile.textContent='Save flights snapshot to file'; btnSaveFlightsFile.disabled=false; });
  pushArea.appendChild(document.createTextNode(' ')); pushArea.appendChild(btnGrantFlights); pushArea.appendChild(document.createTextNode(' ')); pushArea.appendChild(btnSaveFlightsFile);
  // Cars file access buttons (mirror flights helpers)
  const btnGrantCars = document.createElement('button'); btnGrantCars.className='btn'; btnGrantCars.textContent='Grant cars.xml access';
  const btnSaveCarsFile = document.createElement('button'); btnSaveCarsFile.className='btn'; btnSaveCarsFile.textContent='Save cars snapshot to file';
  btnGrantCars.addEventListener('click', (e)=>{ e.preventDefault(); requestCarsFileAccess(); });
  btnSaveCarsFile.addEventListener('click', async (e)=>{ e.preventDefault(); btnSaveCarsFile.disabled=true; btnSaveCarsFile.textContent='Saving...'; await writeCarsFileFromSnapshot(); btnSaveCarsFile.textContent='Save cars snapshot to file'; btnSaveCarsFile.disabled=false; });
  pushArea.appendChild(document.createTextNode(' ')); pushArea.appendChild(btnGrantCars); pushArea.appendChild(document.createTextNode(' ')); pushArea.appendChild(btnSaveCarsFile);
  form.querySelector('#clearCart').addEventListener('click', (e)=>{ e.preventDefault(); localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){} });
    form.querySelector('#finalizeBooking').addEventListener('click', (e)=>{
      e.preventDefault(); const phone = document.getElementById('bookingPhone').value.trim();
      // Track whether we already applied an optimistic local snapshot update
      let optimisticApplied = false;
      
      // --- START OF FIX (Validate phone format) ---
      // Use regex that allows for the optional space after ')' but removes it for the check
      if(!/^\(\d{3}\)\d{3}-\d{4}$/.test(phone.replace(/\s/g, ''))){ alert('Phone must be in the format (ddd)ddd-dddd.'); return; }
      // --- END OF FIX ---

  const currentCart = getCart();
  // Ensure a stable user-id across sessions
  let userId = localStorage.getItem('travel_user_id');
  if(!userId){ userId = 'U' + Date.now() + Math.floor(Math.random()*9000+1000); localStorage.setItem('travel_user_id', userId); }
  const bookingsPayload = [];
      const sharedBookingRef = 'B' + Date.now();
      
      // --- START OF FIX (Specific error messages) ---
      let validationErrors = []; 
      // --- END OF FIX ---

      currentCart.forEach((it, idx) => {
        if(it.type === 'flight'){
          const pax = [];
          const adults = (it.passengers && it.passengers.adults) || 0;
          const children = (it.passengers && it.passengers.children) || 0;
          const infants = (it.passengers && it.passengers.infants) || 0;
          let seq = 0;
          function collectCategory(cat, n){
            for(let i=0;i<n;i++){
              const pIndex = seq; // passenger index
              const fn = document.getElementById(`p_${idx}_first_${seq}`);
              const ln = document.getElementById(`p_${idx}_last_${seq}`);
              const dob = document.getElementById(`p_${idx}_dob_${seq}`);
              const ssn = document.getElementById(`p_${idx}_ssn_${seq}`);
              
              if(!fn || !ln || !dob || !ssn){ validationErrors.push('A form field is missing.'); return; } // Should not happen
              
              const first = fn.value.trim(); 
              const last = ln.value.trim(); 
              const dobv = dob.value; 
              const ssnv = ssn.value.trim();
              
              // --- START OF FIX (Specific error messages & DOB range check) ---
              if(!first) { validationErrors.push(`Passenger ${pIndex+1} (Item ${idx+1}): First name is required.`); }
              if(!last) { validationErrors.push(`Passenger ${pIndex+1} (Item ${idx+1}): Last name is required.`); }
              
              if(!dobv) { 
                validationErrors.push(`Passenger ${pIndex+1} (Item ${idx+1}): Date of Birth is required.`); 
              } else {
                const today = new Date();
                today.setHours(0,0,0,0); // Set to midnight to compare with date input
                const minDobDate = new Date();
                minDobDate.setFullYear(today.getFullYear() - 120); // 120 years ago
                minDobDate.setHours(0,0,0,0);
                
                // Add T00:00:00 to avoid timezone issues with parsing
                const dobDate = new Date(dobv + 'T00:00:00'); 
                
                if (dobDate > today) {
                  validationErrors.push(`Passenger ${pIndex+1} (Item ${idx+1}): Date of Birth cannot be in the future.`);
                } else if (dobDate < minDobDate) {
                  validationErrors.push(`Passenger ${pIndex+1} (Item ${idx+1}): Date of Birth must be within the last 120 years.`);
                }
              }
              
              if(!/^\d{3}-\d{2}-\d{4}$/.test(ssnv)) { validationErrors.push(`Passenger ${pIndex+1} (Item ${idx+1}): SSN must be in xxx-xx-xxxx format.`); }
              // --- END OF FIX ---
              
              pax.push({ first, last, dob: dobv, ssn: ssnv, category: cat });
              seq++;
            }
          }
          collectCategory('adult', adults);
          collectCategory('child', children);
          collectCategory('infant', infants);

          const priceAdult = Number(it.flight.price || 0);
          const totalPrice = (adults * priceAdult) + (children * priceAdult * 0.7) + (infants * priceAdult * 0.1);

          bookingsPayload.push({ userId, bookingRef: sharedBookingRef, type: 'flight', item: { flightId: it.flight.flightId, origin: it.flight.origin, destination: it.flight.destination, departureDate: it.flight.departureDate, departureTime: it.flight.departureTime }, passengers: pax, contactPhone: phone, totalPrice });
        }
        else if(it.type === 'hotel'){
          // Build explicit hotel booking payload with computed nights and total price
          const hotelItem = it.item || {};
          const checkIn = it.checkIn || '';
          const checkOut = it.checkOut || '';
          let nights = 0;
          try{
            if(checkIn && checkOut){ const d1 = new Date(checkIn + 'T00:00:00'); const d2 = new Date(checkOut + 'T00:00:00'); const diff = d2.getTime() - d1.getTime(); nights = Math.max(0, Math.ceil(diff / (1000*3600*24))); }
          }catch(e){}
          const pricePerNight = Number(hotelItem.pricePerNight || 0);
          const rooms = Number(it.rooms || 1);
          const totalPrice = pricePerNight * rooms * Math.max(1, nights);
          bookingsPayload.push({
            userId,
            bookingRef: sharedBookingRef,
            type: 'hotel',
            item: {
              hotelId: hotelItem.hotelId || hotelItem.hotelID || hotelItem.id || '',
              hotelName: hotelItem.hotelName || hotelItem.name || '',
              city: hotelItem.city || '',
              pricePerNight: pricePerNight,
              checkIn: checkIn,
              checkOut: checkOut
            },
            rooms: rooms,
            guests: it.guests || { adults:0, children:0, infants:0 },
            contactPhone: phone,
            totalPrice: totalPrice
          });
        }
        else if(it.type === 'car'){
          bookingsPayload.push({ userId, bookingRef: sharedBookingRef, type: 'car', item: it.item, passengers: [], contactPhone: phone });
        }
        else if(it.type === 'cruise'){
          bookingsPayload.push({ userId, bookingRef: sharedBookingRef, type: 'cruise', item: it.item, passengers: [], contactPhone: phone });
        }
      });

      // --- START OF FIX (Show specific errors) ---
      if(validationErrors.length > 0){ 
        alert('Please fix the following errors:\n- ' + validationErrors.join('\n- ')); 
        return; 
      }
      // --- END OF FIX ---

      // Build a local "pending" representation and apply optimistic snapshots
      try{
        const now = Date.now();
        const pending = [];
        bookingsPayload.forEach(p => { const rec = Object.assign({ bookingNumber: 'T' + now + Math.floor(Math.random()*9999), createdAt: new Date().toISOString() }, p); pending.push(rec); });
        // store pending bookings so we can reconcile after server response
        try{ localStorage.setItem('pending_bookings', JSON.stringify(pending)); }catch(e){}
        try{ createLocalSnapshots(pending); optimisticApplied = true; }catch(e){}
      }catch(e){/* ignore optimistic snapshot errors */}

      fetch('/api/bookings', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ bookings: bookingsPayload }) }).then(r=>r.json()).then(resp=>{
        if(resp && resp.ok){
          const saved = resp.bookings || [];
          // persist snapshot of flights and update in-memory flightsData so UI reflects server-side changes
          // Also update local snapshots immediately with the returned bookings so the UI
          // shows reduced availability right away (optimistic/reflective update).
          try{
            if(Array.isArray(saved) && saved.length){
              // Merge authoritative saved bookings into travel_bookings
              const existing = JSON.parse(localStorage.getItem('travel_bookings')||'[]');
              localStorage.setItem('travel_bookings', JSON.stringify(existing.concat(saved)));
              // remove any pending placeholders now that server returned authoritative records
              try{ localStorage.removeItem('pending_bookings'); }catch(e){}
              // if optimistic snapshots weren't applied for some reason, apply server snapshot
              try{ if(!optimisticApplied) createLocalSnapshots(saved); }catch(e){}
            }
          }catch(e){}
          fetch('/api/flights').then(r=>r.json()).then(j=>{ if(j){ localStorage.setItem('flights_snapshot', JSON.stringify(j)); try{ flightsData = j; }catch(e){} } }).catch(()=>{});
          // clear cart and update UI
          localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){}
          // show confirmation details returned by server
          showBookingConfirmation(saved);
        } else if(resp && resp.details){
          // availability or validation errors from server
          const target = document.getElementById('bookingFormArea') || document.getElementById('cartContents') || document.body;
          displayResult(target, `<strong>Booking failed — insufficient availability:</strong><br>${JSON.stringify(resp.details)}`, true);
        } else {
          // generic fallback (server returned unexpected response): persist pending locally
          const storedPending = JSON.parse(localStorage.getItem('pending_bookings')||'[]');
          const toSave = Array.isArray(storedPending) && storedPending.length ? storedPending : (function(){ const now=Date.now(); const arr=[]; bookingsPayload.forEach(p=>arr.push(Object.assign({ bookingNumber: 'B'+now+Math.floor(Math.random()*9999), createdAt: new Date().toISOString() }, p))); return arr; })();
          const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); bookings.push(...toSave); localStorage.setItem('travel_bookings', JSON.stringify(bookings));
          try{ if(!optimisticApplied) createLocalSnapshots(toSave); }catch(e){}
          // If the user previously granted a File System Access handle for flights.json,
          // attempt to automatically write the updated flights snapshot to disk so the
          // availability change is persisted without running the Node server.
          try{
            if(typeof flightsFileHandle !== 'undefined' && flightsFileHandle){
              (async () => {
                try{
                  await writeFlightsFileFromSnapshot();
                }catch(err){ console.debug('Automatic writeFlightsFileFromSnapshot failed', err); }
              })();
            }
          }catch(e){ console.debug('auto-save flights.json check failed', e); }
          // Offer the user downloads that represent the persisted booking and updated availability
          try{
              // Download the bookings for this reservation
              downloadJSON('bookings_latest.json', savedLocal);

              // Only download snapshots relevant to the saved booking types
              // (avoid auto-downloading unrelated snapshot files)
              // Download updated hotels XML snapshot if present
              if(Array.isArray(savedLocal) && savedLocal.some(b => b.type === 'hotel')){
                const hotelsXml = localStorage.getItem('hotels_snapshot_xml') || '';
                if(hotelsXml){ const blob = new Blob([hotelsXml], {type:'application/xml'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='hotels_snapshot.xml'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); }
              }
              if(Array.isArray(savedLocal) && savedLocal.some(b => b.type === 'car')){
                const carsXml = localStorage.getItem('cars_snapshot_xml') || '';
                if(carsXml){ const blob2 = new Blob([carsXml], {type:'application/xml'}); const url2 = URL.createObjectURL(blob2); const a2 = document.createElement('a'); a2.href = url2; a2.download='cars_snapshot.xml'; document.body.appendChild(a2); a2.click(); a2.remove(); URL.revokeObjectURL(url2); }
              }

              // Finally, download updated flights JSON snapshot if present. Delay slightly
              // to ensure browsers that only surface the last download will show the flights file.
              try{
                setTimeout(()=>{
                  try{ const flightsSnap = JSON.parse(localStorage.getItem('flights_snapshot')||'[]'); if(flightsSnap && flightsSnap.length) downloadJSON('flights_snapshot.json', flightsSnap); }catch(e){}
                }, 300);
              }catch(e){}
          }catch(e){}
          localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){}
          showBookingConfirmation(savedLocal);
        }
      }).catch(err=>{
        // network/server unavailable: save bookings locally and show confirmation
        const now = Date.now(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); const savedLocal = [];
        bookingsPayload.forEach(p => { const rec = Object.assign({ bookingNumber: 'B' + now + Math.floor(Math.random()*9999), createdAt: new Date().toISOString() }, p); bookings.push(rec); savedLocal.push(rec); });
        localStorage.setItem('travel_bookings', JSON.stringify(bookings));
  try{ if(!optimisticApplied) createLocalSnapshots(savedLocal); }catch(e){}
        // Attempt to auto-save the flights snapshot to the user-granted flights.json file
        // when operating offline (no server). This mirrors the server behavior for local
        // convenience. Requires the user to have clicked "Grant flights.json access" first.
        try{
          if(typeof flightsFileHandle !== 'undefined' && flightsFileHandle){
            (async () => {
              try{
                await writeFlightsFileFromSnapshot();
              }catch(err){ console.debug('Automatic writeFlightsFileFromSnapshot failed', err); }
            })();
          }
        }catch(e){ console.debug('auto-save flights.json check failed', e); }
        // Offer downloads for the offline booking and updated availability (hotels/cars)
        try{
          downloadJSON('bookings_latest.json', savedLocal);
          if(Array.isArray(savedLocal) && savedLocal.some(b => b.type === 'hotel')){
            const hotelsXml = localStorage.getItem('hotels_snapshot_xml') || '';
            if(hotelsXml){ const blob = new Blob([hotelsXml], {type:'application/xml'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download='hotels_snapshot.xml'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); }
          }
          if(Array.isArray(savedLocal) && savedLocal.some(b => b.type === 'car')){
            const carsXml = localStorage.getItem('cars_snapshot_xml') || '';
            if(carsXml){ const blob2 = new Blob([carsXml], {type:'application/xml'}); const url2 = document.createObjectURL(blob2); const a2 = document.createElement('a'); a2.href = url2; a2.download='cars_snapshot.xml'; document.body.appendChild(a2); a2.click(); a2.remove(); URL.revokeObjectURL(url2); }
          }
          // Finally download flights snapshot so the user gets the updated flights JSON.
          // Delay slightly so it is the last download the browser processes.
          try{ setTimeout(()=>{ try{ const flightsSnap = JSON.parse(localStorage.getItem('flights_snapshot')||'[]'); if(flightsSnap && flightsSnap.length) downloadJSON('flights_snapshot.json', flightsSnap); }catch(e){} }, 300); }catch(e){}
        }catch(e){}
        localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){}
        showBookingConfirmation(savedLocal);
      });
    });
  }

  // Build local snapshots for flights (JSON) and hotels/cars (XML) to emulate persistence when no server is used
  function createLocalSnapshots(savedBookings){
    try{
      // Flights JSON snapshot
      if(Array.isArray(savedBookings)){
        const flightsCopy = (flightsData && flightsData.length) ? JSON.parse(JSON.stringify(flightsData)) : [];
        savedBookings.filter(b=>b.type==='flight' && b.item && b.item.flightId).forEach(b=>{
          const seatsUsed = (b.passengers && b.passengers.length) || 1;
          const f = flightsCopy.find(x=>x.flightId===b.item.flightId);
          if(f){
            const curr = parseInt(f.availableSeats || 0, 10);
            const next = Math.max(0, curr - seatsUsed);
            f.availableSeats = next;
            try{ console.debug('createLocalSnapshots: flight', f.flightId, 'seats', curr, '->', next); }catch(e){}
          }
        });
        if(flightsCopy.length) localStorage.setItem('flights_snapshot', JSON.stringify(flightsCopy));
        // Also update the in-memory flights data so subsequent searches reflect
        // the reduced availability immediately in this browser session.
        try{ flightsData = flightsCopy; }catch(e){/* ignore */}
      }

      // Hotels XML snapshot
      if(hotelsXmlText){
        let xml = hotelsXmlText; // original
        savedBookings.filter(b=>b.type==='hotel' && b.item && b.item.hotelId).forEach(b=>{
          const re = new RegExp(`<hotel>\\s*<hotelId>${b.item.hotelId}<\\/hotelId>[\\s\\S]*?<availableRooms>(\\d+)<\\/availableRooms>`, 'm');
          const m = xml.match(re);
          if(m){ const curr = parseInt(m[1],10); const next = Math.max(0, curr - (parseInt(b.rooms||'1',10) || 1)); xml = xml.replace(re, (full, num)=> full.replace(num, String(next))); }
        });
        localStorage.setItem('hotels_snapshot_xml', xml);
      }

      // Cars XML snapshot
      if(carsXmlText){
        let xml = carsXmlText;
        savedBookings.filter(b=>b.type==='car' && b.item && b.item.carId).forEach(b=>{
          const re = new RegExp(`<car>\\s*<carId>${b.item.carId}<\\/carId>[\\s\\S]*?<availableUnits>(\\d+)<\\/availableUnits>`, 'm');
          const m = xml.match(re);
          if(m){ const curr = parseInt(m[1],10); const next = Math.max(0, curr - 1); xml = xml.replace(re, (full, num)=> full.replace(num, String(next))); }
        });
        localStorage.setItem('cars_snapshot_xml', xml);
      }
    }catch(e){ console.debug('createLocalSnapshots failed', e); }
  }

  // -------------------- Stays logic (NO regex) --------------------
  function initStays(){
    const form = document.getElementById('staysForm'); if(!form) return;
    const results = document.getElementById('staysResults');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // Ensure cars XML is available for price lookups: prefer local snapshot, otherwise try to fetch on-demand
      try{
        if(!carsXmlText){
          const snap = localStorage.getItem('cars_snapshot_xml');
          if(snap && snap.length) { carsXmlText = snap; }
          else {
            // If the user previously granted a File System Access handle for cars.xml, try reading it
            try{
              if(typeof carsFileHandle !== 'undefined' && carsFileHandle && carsFileHandle.getFile){
                const f = await carsFileHandle.getFile(); carsXmlText = await f.text();
              }
            }catch(err){ /* ignore read errors */ }
            if(!carsXmlText){ const r = await fetch('cars.xml'); if(r && r.ok){ carsXmlText = await r.text(); } }
          }
        }
      }catch(err){ /* ignore fetch errors, price will default to 0 */ }
      const city = normalize(document.getElementById('stayCity').value);
      const inD = document.getElementById('checkIn').value;
      const outD = document.getElementById('checkOut').value;
      const adults = parseInt(document.getElementById('sAdults').value || '0', 10);
      const children = parseInt(document.getElementById('sChildren').value || '0', 10);
      const infants = parseInt(document.getElementById('sInfants').value || '0', 10);

      const errors = [];

      // Basic non-regex checks: city must be provided and must be in allowedCities
      if(!city) errors.push('City is required.');
      if(!isAllowedCity(city)) errors.push('City must be in Texas or California.');

      // Dates: check-in and check-out required and must be within allowed window
      if(!inD || !outD) errors.push('Check-in and check-out dates are required.');
      else { 
        const din = new Date(inD + 'T00:00:00'); const dout = new Date(outD + 'T00:00:00');
        if(din < DATE_MIN || din > DATE_MAX) errors.push('Check-in must be between Sep 1, 2024 and Dec 1, 2024.');
        if(dout < DATE_MIN || dout > DATE_MAX) errors.push('Check-out must be between Sep 1, 2024 and Dec 1, 2024.');
        if(dout <= din) errors.push('Check-out must be after check-in.');
      }

  // Guests per room: up to 2 non-infant guests per room (infants can stay with adults)
  if(adults < 0 || children < 0 || infants < 0) errors.push('Guest counts must be non-negative.');
  // Require at least one adult for stays
  if(adults < 1) errors.push('At least one adult guest is required for stays.');
      const nonInfants = adults + children;
      const roomsNeeded = Math.ceil(nonInfants / 2) || 1;

      if(errors.length){ displayResult(results, errors.map(e => `⚠️ ${e}`).join('<br>'), true); return; }

      const payload = { city, checkIn: inD, checkOut: outD, guests: {adults,children,infants}, roomsNeeded };
      // If hotels XML was loaded, search available hotels in the requested city
      if(hotelsXmlText){
        try{
          const parser = new DOMParser();
          const doc = parser.parseFromString(hotelsXmlText, 'application/xml');
          const hotels = Array.from(doc.querySelectorAll('hotel'));
          
          // --- START OF FIX (Better error message) ---
          // Step 1: Filter by city
          const cityMatches = hotels.filter(h => (h.querySelector('city') && h.querySelector('city').textContent.trim().toLowerCase() === city.toLowerCase()));

          // Step 2: Check if any hotels were found in that city
          if (cityMatches.length === 0) {
              displayResult(results, `No hotels found in ${city}.`, true);
              return;
          }

          // Step 3: Filter city matches by available rooms
      const found = cityMatches.filter(h => {
        const avail = parseInt(h.querySelector('availableRooms') ? h.querySelector('availableRooms').textContent : '0', 10);
        return avail >= roomsNeeded; // Check if available rooms is >= rooms needed
      }).map(h => {
        // Map to the final object structure and normalize field names
        const price = h.querySelector('pricePerNight') ? h.querySelector('pricePerNight').textContent : '0';
        const hid = h.querySelector('hotelId') ? h.querySelector('hotelId').textContent : '';
        const name = h.querySelector('name') ? h.querySelector('name').textContent : '';
        const avail = parseInt(h.querySelector('availableRooms') ? h.querySelector('availableRooms').textContent : '0', 10);
        return { hotelId: hid, hotelName: name, city, availableRooms: avail, pricePerNight: Number(price) };
      });
          
          // Step 4: Check if any hotels had enough rooms
          if(found.length === 0){ 
              displayResult(results, 'Hotels were found, but none have enough available rooms for your party.', true); 
              return; 
          }
          // --- END OF FIX ---
          
          // render results with Add to cart button
          results.innerHTML = '';
          found.forEach(h => {
            const node = document.createElement('div'); node.className='result-item';
            const title = document.createElement('h4'); title.textContent = `${h.hotelName} — ${h.city}`;
            const meta = document.createElement('div'); meta.style.margin='6px 0'; meta.innerHTML = `<strong>Hotel ID:</strong> ${h.hotelId} <br> <strong>Check-in:</strong> ${inD} <br> <strong>Check-out:</strong> ${outD}`;
            const pre = document.createElement('div'); pre.style.margin='8px 0'; pre.textContent = `Available rooms: ${h.availableRooms}  Price/night: $${h.pricePerNight}`;
            const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
            btn.addEventListener('click', ()=>{
              addToCart({ type:'hotel', item: { hotelId: h.hotelId, hotelName: h.hotelName, city: h.city, pricePerNight: h.pricePerNight }, rooms: roomsNeeded, guests: {adults,children,infants}, checkIn: inD, checkOut: outD });
              btn.textContent='Added ✓'; btn.disabled=true;
            });
            node.appendChild(title); node.appendChild(meta); node.appendChild(pre); node.appendChild(btn); results.appendChild(node);
          });
        }catch(err){ console.error('Stays: parse error', err); displayResult(results, `<strong>Search successful — stay details:</strong><div class="result-item">${formatObject(payload)}</div>`); }
      } else {
        // fallback: show payload with an Add to cart button so user can still add a stay
        results.innerHTML = '';
        const node = document.createElement('div'); node.className = 'result-item';
        const title = document.createElement('h4'); title.textContent = `Hotel search — ${payload.city}`;
        const pre = document.createElement('pre'); pre.style.whiteSpace='pre-wrap'; pre.style.margin='8px 0'; pre.textContent = JSON.stringify(payload, null, 2);
        const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
        btn.addEventListener('click', ()=>{
          addToCart({ type:'hotel', item: { hotelId: 'HOTEL-'+Date.now(), hotelName: payload.city + ' - Sample Hotel', city: payload.city, pricePerNight: 0 }, rooms: payload.roomsNeeded || 1, guests: payload.guests, checkIn: payload.checkIn, checkOut: payload.checkOut });
          btn.textContent='Added ✓'; btn.disabled=true;
        });
        node.appendChild(title); node.appendChild(pre); node.appendChild(btn); results.appendChild(node);
      }
    });

    // Clear results when form is reset
    form.addEventListener('reset', (e) => {
        if (results) {
            results.innerHTML = '';
        }
    });
  }

  // -------------------- Cars logic (DOM methods required) --------------------
  function initCars(){
    const form = document.getElementById('carForm'); if(!form) return;
    const results = document.getElementById('carResults');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // Ensure cars XML is available for price lookups: prefer local snapshot, then try file-handle, then fetch, finally fall back to embedded XML
      try{
        if(!carsXmlText){
          // 1) Prefer a local snapshot stored in localStorage (reflects in-browser bookings)
          const snap = localStorage.getItem('cars_snapshot_xml');
          if(snap && snap.length) { carsXmlText = snap; }
          else {
            // 2) If the user previously granted a File System Access handle for cars.xml, try reading it
            try{
              if(typeof carsFileHandle !== 'undefined' && carsFileHandle && carsFileHandle.getFile){
                const f = await carsFileHandle.getFile(); carsXmlText = await f.text();
              }
            }catch(err){ /* ignore read errors */ }
            // 3) Try a normal fetch (works when served over http(s))
            if(!carsXmlText){
              try{ const r = await fetch('cars.xml'); if(r && r.ok){ carsXmlText = await r.text(); } }catch(e){ /* ignore fetch error */ }
            }
          }
          // 4) As a last resort (file:// or other blocked environments) use the embedded fallback so price lookups return meaningful values
          if((!carsXmlText || carsXmlText.trim().length === 0) && typeof CARS_XML_FALLBACK !== 'undefined'){
            try{ carsXmlText = CARS_XML_FALLBACK; }catch(e){}
          }
        }
      }catch(err){ /* ignore errors, price will default to 0 */ }

      const city = normalize(document.getElementById('carCity').value);
      const type = normalize(document.getElementById('carType').value);
      const pick = document.getElementById('carPick').value;
      const drop = document.getElementById('carDrop').value;

      const errors = [];

      if(!city) errors.push('City required.');
      if(!isAllowedCity(city)) errors.push('City must be in Texas or California.');
  if(!type) errors.push('Car type is required (Economy, SUV, Compact, Midsize).');
  // Validate allowed car types (case-insensitive)
  const allowedCarTypes = ['economy','suv','compact','midsize'];
  if(type && allowedCarTypes.indexOf(type.toLowerCase()) === -1) errors.push('Car type must be one of: Economy, SUV, Compact, Midsize.');
      if(!pick || !drop) errors.push('Pick-up and drop-off dates required.');
      else { const dp = new Date(pick+'T00:00:00'); const dr = new Date(drop+'T00:00:00');
        if(dp < DATE_MIN || dp > DATE_MAX) errors.push('Pick-up must be between Sep 1, 2024 and Dec 1, 2024.');
        if(dr < DATE_MIN || dr > DATE_MAX) errors.push('Drop-off must be between Sep 1, 2024 and Dec 1, 2024.');
        if(dr <= dp) errors.push('Drop-off must be after pick-up.');
      }

      if(errors.length){ displayResult(results, errors.map(e => `⚠️ ${e}`).join('<br>'), true); return; }

  // Create result nodes using DOM API (no innerHTML for the content block)
  results.innerHTML = ''; // clear old results
  const card = document.createElement('div'); card.className = 'result-item';
  const h = document.createElement('h4'); h.textContent = 'Car booking summary';
  const ul = document.createElement('ul');
  [[`City`, city], [`Type`, type], [`Pick-up`, pick], [`Drop-off`, drop]].forEach(([k,v]) => { const li = document.createElement('li'); li.textContent = `${k}: ${v}`; ul.appendChild(li); });
  // Determine a reasonable pricePerDay by looking up carsXmlText when available
  let pricePerDay = 0;
  try{
    if(carsXmlText){
      // Debug: show which source is used and a short preview to help troubleshooting
      try{ console.debug('initCars: using carsXmlText length=', (carsXmlText||'').length, ' preview=', (carsXmlText||'').slice(0,200).replace(/\n/g,' ')); }catch(e){}
      const parser = new DOMParser(); const doc = parser.parseFromString(carsXmlText, 'application/xml');
      const cityLC = (city||'').trim().toLowerCase();
      const typeLC = (type||'').trim().toLowerCase();
      const allCars = Array.from(doc.querySelectorAll('car'));
      // First preference: exact city+type with availableUnits > 0
      const nodes = allCars.filter(c => {
        const ccity = c.querySelector('city') ? c.querySelector('city').textContent.trim().toLowerCase() : '';
        const ctype = c.querySelector('type') ? c.querySelector('type').textContent.trim().toLowerCase() : '';
        const avail = c.querySelector('availableUnits') ? parseInt(c.querySelector('availableUnits').textContent,10) : 0;
        return ccity === cityLC && ctype === typeLC && avail > 0;
      });
      try{ console.debug('initCars: matched car nodes count (avail>0)=', nodes.length); }catch(e){}
      if(nodes && nodes.length){ pricePerDay = Number(nodes[0].querySelector('pricePerDay') ? nodes[0].querySelector('pricePerDay').textContent : 0); }
      // If none found, relax availability constraint (use price even if availableUnits == 0)
      if((!nodes || nodes.length === 0)){
        const nodesAny = allCars.filter(c => {
          const ccity = c.querySelector('city') ? c.querySelector('city').textContent.trim().toLowerCase() : '';
          const ctype = c.querySelector('type') ? c.querySelector('type').textContent.trim().toLowerCase() : '';
          return ccity === cityLC && ctype === typeLC;
        });
        try{ console.debug('initCars: matched car nodes count (any avail)=', nodesAny.length); }catch(e){}
        if(nodesAny && nodesAny.length){ pricePerDay = Number(nodesAny[0].querySelector('pricePerDay') ? nodesAny[0].querySelector('pricePerDay').textContent : 0); }
      }
      // If DOMParser didn't find a match (some environments or malformed XML), try a regex fallback on the raw XML text
      if((!nodes || nodes.length === 0) && carsXmlText && (city || type)){
        try{
          const cityEsc = escapeRegExp((city||'').trim());
          const typeEsc = escapeRegExp((type||'').trim());
          const re = new RegExp(`<car>[\s\S]*?<city>\s*${cityEsc}\s*<\/city>[\s\S]*?<type>\s*${typeEsc}\s*<\/type>[\s\S]*?<pricePerDay>\s*(\d+(?:\.\d+)?)\s*<\/pricePerDay>[\s\S]*?<\/car>`, 'i');
          const m = carsXmlText.match(re);
          if(m && m[1]){ pricePerDay = Number(m[1]); console.debug('initCars: regex fallback found pricePerDay=', pricePerDay); }
        }catch(err){ /* ignore fallback errors */ }
      }
    }
  }catch(e){ pricePerDay = 0; }

  // Add price info to the summary
  const liPrice = document.createElement('li'); liPrice.textContent = `Price/day: $${Number(pricePerDay || 0).toFixed(2)}`; ul.appendChild(liPrice);
  // Lookup available units for this city/type and show it
  let availableUnitsForSearch = null;
  try{
    if(carsXmlText){
      const pdoc = new DOMParser().parseFromString(carsXmlText, 'application/xml');
      const allCars = Array.from(pdoc.querySelectorAll('car'));
      const cityLC = (city||'').trim().toLowerCase(); const typeLC = (type||'').trim().toLowerCase();
      const match = allCars.find(c => { const ccity = c.querySelector('city')?c.querySelector('city').textContent.trim().toLowerCase():''; const ctype = c.querySelector('type')?c.querySelector('type').textContent.trim().toLowerCase():''; return ccity===cityLC && ctype===typeLC; });
      if(match && match.querySelector('availableUnits')) availableUnitsForSearch = parseInt(match.querySelector('availableUnits').textContent,10);
    }
  }catch(e){ availableUnitsForSearch = null; }
  const liUnits = document.createElement('li'); liUnits.textContent = `Available units: ${availableUnitsForSearch !== null ? availableUnitsForSearch : 'N/A'}`; ul.appendChild(liUnits);
  const days = (pick && drop) ? Math.max(1, Math.round((new Date(drop+'T00:00:00').getTime() - new Date(pick+'T00:00:00').getTime())/(1000*60*60*24))) : 1;
  const totalPrice = pricePerDay * days;
  const liTotal = document.createElement('li'); liTotal.textContent = `Estimated total (${days} day(s)): $${totalPrice.toFixed(2)}`; ul.appendChild(liTotal);

  // Add an Add to cart button for car search results so users can add even without suggestions
  const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
  btn.addEventListener('click', ()=>{
    // Prefer to use a real carId from the cars XML when available so server-side
    // bookings can find the car. Fall back to a synthetic id when no match exists
    let chosenCarId = 'CAR-' + Date.now();
    let chosenAvailableUnits = availableUnitsForSearch;
    try{
      if(carsXmlText){
        const parser = new DOMParser(); const doc = parser.parseFromString(carsXmlText, 'application/xml');
        const allCars = Array.from(doc.querySelectorAll('car'));
        const cityLC = (city||'').trim().toLowerCase(); const typeLC = (type||'').trim().toLowerCase();
        const match = allCars.find(c => {
          const ccity = c.querySelector('city') ? c.querySelector('city').textContent.trim().toLowerCase() : '';
          const ctype = c.querySelector('type') ? c.querySelector('type').textContent.trim().toLowerCase() : '';
          return ccity === cityLC && ctype === typeLC;
        });
        if(match){ if(match.querySelector('carId')) chosenCarId = match.querySelector('carId').textContent.trim(); if(match.querySelector('availableUnits')) chosenAvailableUnits = parseInt(match.querySelector('availableUnits').textContent,10); }
      }
    }catch(e){ /* ignore parse errors and keep synthetic id */ }

    const cartItem = { type:'car', item:{ carId: chosenCarId, city, type, pricePerDay, availableUnits: (typeof chosenAvailableUnits === 'number' ? chosenAvailableUnits : null) }, pick, drop, totalPrice };
    addToCart(cartItem);
    btn.textContent='Added ✓'; btn.disabled=true;
  });
  card.appendChild(h); card.appendChild(ul); card.appendChild(btn); results.appendChild(card);
    });

    // Suggest cars based on previous bookings (from server or localStorage)
    try{
      let bookings = [];
      // Prefer server bookings.json if available
      fetch('/bookings.json').then(r=>{ if(r.ok) return r.json(); throw new Error('no'); }).then(j=>{ bookings = j || []; renderCarSuggestions(); }).catch(()=>{
        bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); renderCarSuggestions();
      });
      function renderCarSuggestions(){
        if(!carsXmlText) return;
        const parser = new DOMParser(); const doc = parser.parseFromString(carsXmlText, 'application/xml');
        const cars = Array.from(doc.querySelectorAll('car')).map(c => ({ carId: c.querySelector('carId') ? c.querySelector('carId').textContent : '', city: c.querySelector('city') ? c.querySelector('city').textContent : '', type: c.querySelector('type') ? c.querySelector('type').textContent : '', pricePerDay: Number(c.querySelector('pricePerDay') ? c.querySelector('pricePerDay').textContent : '0'), availableUnits: parseInt(c.querySelector('availableUnits') ? c.querySelector('availableUnits').textContent : '0',10) }));
        // Determine preferred city from last booking if available
        let preferredCity = null;
        if(bookings && bookings.length){
          const last = bookings[bookings.length-1];
          if(last && last.item && (last.item.destination || last.item.city)) preferredCity = last.item.destination || last.item.city;
        }
        if(!preferredCity) preferredCity = document.getElementById('carCity') && document.getElementById('carCity').value || 'San Diego';
        
        // Filter suggestions by preferred city (which is now one of the 8 hubs)
        const suggestions = cars.filter(c=>c.city.toLowerCase()===preferredCity.toLowerCase() && c.availableUnits>0).slice(0,5);
        
        if(suggestions.length===0) return;
  const suggTitle = document.createElement('h4'); suggTitle.textContent='Suggested cars'; results.appendChild(suggTitle);
        suggestions.forEach(s=>{
          const n = document.createElement('div'); n.className='result-item'; n.textContent = `${s.type} in ${s.city} — $${s.pricePerDay}/day — Units: ${s.availableUnits}`;
          const b = document.createElement('button'); b.className='btn primary'; b.textContent='Book this car';
          // Add a small left margin so the button isn't too close to the suggestion text
          b.style.marginLeft = '10px';
          b.addEventListener('click', async ()=>{
            // Gather pick/drop from the form and validate
            const pick = document.getElementById('carPick').value;
            const drop = document.getElementById('carDrop').value;
            const errors = [];
            if(!pick || !drop) errors.push('Pick-up and drop-off dates required.');
            else {
              const dp = new Date(pick+'T00:00:00'); const dr = new Date(drop+'T00:00:00');
              if(dp < DATE_MIN || dp > DATE_MAX) errors.push('Pick-up must be between Sep 1, 2024 and Dec 1, 2024.');
              if(dr < DATE_MIN || dr > DATE_MAX) errors.push('Drop-off must be between Sep 1, 2024 and Dec 1, 2024.');
              if(dr <= dp) errors.push('Drop-off must be after pick-up.');
            }
            // Validate type (should already match but be safe)
            const allowed = ['economy','suv','compact','midsize'];
            if(!s.type || allowed.indexOf((s.type||'').toLowerCase())===-1) errors.push('Selected car has unsupported type.');
            if(errors.length){ alert('Cannot book: ' + errors.join('\n')); return; }

            // Ask for user phone number (required for booking)
            let phone = window.prompt('Enter contact phone for the booking in format (123)456-7890:');
            if(phone === null) return; // cancelled
            phone = phone.trim();
            // basic phone validation (allow optional spaces)
            if(!/^\(\d{3}\)\d{3}-\d{4}$/.test(phone.replace(/\s/g,''))){ alert('Phone must be in the format (ddd)ddd-dddd'); return; }

            // Compute number of days
            const dp = new Date(pick+'T00:00:00'); const dr = new Date(drop+'T00:00:00');
            const days = Math.max(1, Math.round((dr.getTime() - dp.getTime()) / (1000*60*60*24)));
            const pricePerDay = Number(s.pricePerDay || 0);
            const totalPrice = pricePerDay * days;

            // Create booking record and download as XML
            const bookingNumber = 'BK' + Date.now() + Math.floor(Math.random()*9000+1000);
            const xmlLines = [];
            xmlLines.push('<?xml version="1.0" encoding="UTF-8"?>');
            xmlLines.push('<bookings>');
            xmlLines.push('  <booking>');
            xmlLines.push(`    <bookingNumber>${bookingNumber}</bookingNumber>`);
            xmlLines.push(`    <phone>${phone}</phone>`);
            xmlLines.push(`    <carId>${s.carId}</carId>`);
            xmlLines.push(`    <city>${s.city}</city>`);
            xmlLines.push(`    <type>${s.type}</type>`);
            xmlLines.push(`    <pick>${pick}</pick>`);
            xmlLines.push(`    <drop>${drop}</drop>`);
            xmlLines.push(`    <pricePerDay>${pricePerDay}</pricePerDay>`);
            xmlLines.push(`    <days>${days}</days>`);
            xmlLines.push(`    <totalPrice>${totalPrice}</totalPrice>`);
            xmlLines.push('  </booking>');
            xmlLines.push('</bookings>');
            const xmlContent = xmlLines.join('\n');
            const blob = new Blob([xmlContent], {type:'application/xml'});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = `booking_${bookingNumber}.xml`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);

            // Update carsXmlText snapshot: decrement availableUnits for this carId by 1
            try{
              if(carsXmlText){
                // Correct regex: capture digits (\d+) for availableUnits
                const re = new RegExp(`<car>\\s*<carId>${s.carId}<\\/carId>[\\s\\S]*?<availableUnits>(\\d+)<\\/availableUnits>`, 'm');
                const m = carsXmlText.match(re);
                if(m){
                  const curr = parseInt(m[1],10);
                  const next = Math.max(0, curr - 1);
                  carsXmlText = carsXmlText.replace(re, (full, num)=> full.replace(num, String(next)));
                  localStorage.setItem('cars_snapshot_xml', carsXmlText);
                }
              }
            }catch(err){ console.debug('failed to update cars snapshot', err); }

            // Try to persist the car booking to the server immediately if available
            (async function(){
              try{
                const bookingPayload = [{ userId: localStorage.getItem('travel_user_id') || ('U'+Date.now()), bookingRef: 'B'+Date.now(), type: 'car', item: { carId: s.carId, city: s.city, type: s.type }, contactPhone: phone }];
                const resp = await fetch('/api/bookings', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ bookings: bookingPayload }) });
                if(resp && resp.ok){ const json = await resp.json(); if(json && json.ok){ const saved = json.bookings || [];
                    // merge authoritative saved booking(s)
                    try{ const existing = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); saved.forEach(sv=>{ if(!existing.find(x=>x.bookingNumber===sv.bookingNumber)) existing.push(sv); }); localStorage.setItem('travel_bookings', JSON.stringify(existing)); }catch(e){}
                    // refresh cars.xml from server so authoritative availableUnits are current
                    try{ const r = await fetch('cars.xml'); if(r && r.ok){ const txt = await r.text(); if(txt){ carsXmlText = txt; localStorage.setItem('cars_snapshot_xml', txt); } } }catch(e){}
                }}
              }catch(e){ /* server not available or failed — already updated local snapshot above */ }
            })();

            // Compute next available units (we already decremented snapshot above)
            let nextUnits = null;
            try{ if(typeof s.availableUnits === 'number') nextUnits = Math.max(0, s.availableUnits - 1); }catch(e){}
            // Add to local cart for UI consistency (include availableUnits so cart shows it)
            addToCart({ type:'car', item:{ carId:s.carId, city:s.city, type:s.type, pricePerDay:pricePerDay, availableUnits: nextUnits }, pick, drop, bookingNumber, contactPhone: phone, totalPrice });
            b.textContent='Added ✓'; b.disabled=true;
            // Refresh suggestions so updated availability is reflected
            try{ results.innerHTML = ''; renderCarSuggestions(); }catch(e){}
          });
          n.appendChild(b); results.appendChild(n);
        });
      }
    }catch(err){ console.debug('car suggestions skipped', err); }
  }

  // -------------------- Cruises (jQuery required by spec) --------------------
  function initCruises(){
    const form = document.getElementById('cruiseForm'); if(!form) return;
    const results = document.getElementById('cruiseResults');

    // If jQuery is present on the page, prefer it for the cruises validation as requested.
    if(typeof window.jQuery === 'undefined'){ // fallback
      form.addEventListener('submit', (e)=>{ e.preventDefault(); displayResult(results, 'jQuery not loaded — cruises page requires jQuery.', true); });
      return;
    }

    // Use jQuery to handle submission
    $('#cruiseForm').on('submit', function(e){
      e.preventDefault();
      const $results = $('#cruiseResults');
      const dest = $('#cruiseDest').val();
      const from = $('#cruiseFrom').val();
      const to = $('#cruiseTo').val();
      const min = parseInt($('#cruiseMin').val() || '0', 10);
      const max = parseInt($('#cruiseMax').val() || '0', 10);
      const adults = parseInt($('#cAdults').val() || '0', 10);
      const children = parseInt($('#cChildren').val() || '0', 10);
      const infants = parseInt($('#cInfants').val() || '0', 10);
      const errors = [];

      const allowedDest = ['Alaska','Bahamas','Europe','Mexico'];
      if(!dest || allowedDest.indexOf(dest) === -1) errors.push('Destination must be one of Alaska, Bahamas, Europe, Mexico.');

      if(!from || !to) errors.push('Departing between dates are required.');
      else {
        const df = new Date(from+'T00:00:00'); const dt = new Date(to+'T00:00:00');
        if(df < DATE_MIN || df > DATE_MAX) errors.push('Start date must be between Sep 1, 2024 and Dec 1, 2024.');
        if(dt < DATE_MIN || dt > DATE_MAX) errors.push('End date must be between Sep 1, 2024 and Dec 1, 2024.');
        if(dt < df) errors.push('End date must be after start date.');
      }

      if(min < 3) errors.push('Minimum duration cannot be less than 3 days.');
      if(max > 10) errors.push('Maximum duration cannot be greater than 10 days.');
      if(min > max) errors.push('Minimum cannot be greater than maximum.');

      if(adults < 0 || children < 0 || infants < 0) errors.push('Guest counts must be non-negative.');
      // Require at least one adult for cruises
      if(adults < 1) errors.push('At least one adult guest is required for cruises.');

      const nonInfants = adults + children;
      const roomsNeeded = Math.ceil(nonInfants / 2) || 1;
      // Validate guests per room (non-infants only): should not exceed 2 per room
      if(nonInfants > 0){
        const perRoom = Math.ceil(nonInfants / Math.max(1, roomsNeeded));
        if(perRoom > 2) errors.push('Non-infant guests per room cannot exceed 2.');
      }

      if(errors.length){
        $results.empty();
        const $err = $('<div>').addClass('result-item').html('<strong>Errors:</strong><br>' + errors.map(e=>`⚠️ ${e}`).join('<br>'));
        $results.append($err);
        return;
      }

      const payload = { destination: dest, departingBetween: {from,to}, duration: {min,max}, guests: {adults,children,infants}, roomsNeeded };
      // Render cruise summary and allow adding to cart using jQuery methods
      $results.empty();
      const $node = $('<div>').addClass('result-item');
      const $title = $('<h4>').text(`Cruise to ${dest}`);
      const $pre = $('<pre>').css('white-space','pre-wrap').text(JSON.stringify(payload, null, 2));
      const $btn = $('<button>').addClass('btn primary').text('Add to cart');
      $btn.on('click', function(){ addToCart({ type:'cruise', item: payload }); $(this).text('Added ✓').prop('disabled', true); });
      $node.append($title).append($pre).append($btn);
      $results.append($node);
    });

    // Clear results when form is reset
    $('#cruiseForm').on('reset', function(e){
        if(results) results.innerHTML = '';
    });
  }

  // -------------------- Contact (regex validations) --------------------
  function initContact(){
    const form = document.getElementById('contactForm'); if(!form) return;
    const results = document.getElementById('contactResults');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const first = normalize(document.getElementById('firstName').value);
      const last = normalize(document.getElementById('lastName').value);
      const phone = normalize(document.getElementById('phone').value);
      const email = normalize(document.getElementById('email').value);
      
      // --- START OF FIX (Corrected typo ..value) ---
      const comment = normalize(document.getElementById('comment').value);
      // --- END OF FIX ---
      
      const genderNode = document.querySelector('input[name="gender"]:checked');

      const errors = [];

  // First name: single word alphabetic, starting with capital letter
  const nameRegex = /^[A-Z][a-zA-Z]*$/;
  // Last name: allow multi-word (spaces or hyphens), each word must start with a capital letter
  const lastNameRegex = /^[A-Z][a-zA-Z]*(?:[ -][A-Z][a-zA-Z]*)*$/;
  if(!nameRegex.test(first)) errors.push('First name must be alphabetic and start with a capital letter.');
  if(!lastNameRegex.test(last)) errors.push('Last name must be alphabetic, may include spaces or hyphens, and each word must start with a capital letter.');

      // First and Last cannot be the same (case-insensitive)
      if(first && last && first.toLowerCase() === last.toLowerCase()) errors.push('First name and last name cannot be the same.');

      // Phone format: (ddd)ddd-dddd — strict to match booking phone format
      const phoneRegex = /^\(\d{3}\)\d{3}-\d{4}$/;
      if(!phoneRegex.test(phone)) errors.push('Phone must be in the format (ddd)ddd-dddd.');

      // Auto-format phone input as user types
      try{
        const phoneEl = document.getElementById('phone');
        if(phoneEl){ phoneEl.addEventListener('input', (ev)=>{ ev.target.value = formatPhone(ev.target.value); }); }
      }catch(e){ /* ignore */ }

      // Email must contain @ and . (simple check per assignment)
      if(!(email.includes('@') && email.includes('.'))) errors.push('Email must contain "@" and "."');

      // Gender (radio) must be selected
      if(!genderNode) errors.push('Gender must be selected.');

      // Comment length must be at least 10 characters
      if(!comment || comment.length < 10) errors.push('Comment must be at least 10 characters.');

      if(errors.length){ displayResult(results, errors.map(e => `⚠️ ${e}`).join('<br>'), true); highlightInvalidFields(errors); return; }

      const payload = { first, last, phone, email, gender: genderNode.value, comment };
      displayResult(results, `<strong>Contact submission successful:</strong><div class="result-item">${formatObject(payload)}</div>`);
      // Persist contact; prefer server, always mirror to localStorage so a JSON download is available.
      const saveLocal = () => { const list = JSON.parse(localStorage.getItem('travel_contacts')||'[]'); list.push(Object.assign({receivedAt:new Date().toISOString()}, payload)); localStorage.setItem('travel_contacts', JSON.stringify(list)); };
      fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
        .then(r=>r.json()).then(j=>{ if(!(j && j.ok)) saveLocal(); })
        .catch(saveLocal);
      // Offer a quick download of contacts JSON
      try{
        const dl = document.createElement('button'); dl.className='btn'; dl.style.marginTop='8px'; dl.textContent='Download contacts (JSON)';
        dl.addEventListener('click', ()=>{ const list = JSON.parse(localStorage.getItem('travel_contacts')||'[]'); downloadJSON('contacts.json', list); });
        results.appendChild(dl);
      }catch(e){}
    });

    // Simple helper to add an 'error' class to fields mentioned in the errors list
    function highlightInvalidFields(errors){ ['firstName','lastName','phone','email','comment'].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('error'); }); errors.forEach(err => { if(err.toLowerCase().includes('first')) document.getElementById('firstName').classList.add('error'); if(err.toLowerCase().includes('last')) document.getElementById('lastName').classList.add('error'); if(err.toLowerCase().includes('phone')) document.getElementById('phone').classList.add('error'); if(err.toLowerCase().includes('email')) document.getElementById('email').classList.add('error'); if(err.toLowerCase().includes('comment')) document.getElementById('comment').classList.add('error'); }); }
  }

  // -------------------- Initialize all page behaviors when DOM ready --------------------
  function initAll(){
    initDateTime();
    initNavToggle();
    initUIControls();
    attachGlobalDateRanges();

    // Load static data first, then initialize page-specific features that depend on it.
    loadData().then(()=>{
      initFlights();
      initStays();
      initCars();
      initCruises();
      initContact();
      // initialize cart page if present
  initCartPage();
  // update cart badge in header (if present) and initialize mini-cart
  try{ updateCartBadge(); createMiniCart(); }catch(e){}
    }).catch(()=>{
      // If data load fails, still initialize pages (they have fallbacks)
      initFlights(); initStays(); initCars(); initCruises(); initContact(); initCartPage();
    });
  }

  // Run initialization safely and surface any startup errors to the console
  function _safeInit(){
    try{
      initAll();
    }catch(err){
      console.error('[TravelDeals] initialization error', err);
      // Also show a non-blocking notice in-page so the user can see something is wrong
      try{
        var b = document.createElement('div'); b.style.position='fixed'; b.style.right='12px'; b.style.bottom='12px'; b.style.background='rgba(255,80,80,0.9)'; b.style.color='white'; b.style.padding='8px 12px'; b.style.borderRadius='8px'; b.style.zIndex=9999; b.textContent='TravelDeals: JS init error — see console'; document.body.appendChild(b);
      }catch(e){/* ignore DOM errors */}
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _safeInit); else _safeInit();

})();