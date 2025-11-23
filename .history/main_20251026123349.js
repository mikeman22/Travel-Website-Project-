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

  // Load static data files (flights.json, hotels.xml, cars.xml) used by pages
  function loadData(){
    // return a promise that resolves when all data is fetched (silent-fail gracefully)
    return Promise.all([
      fetch('flights.json').then(r=>r.ok? r.json() : []).catch(()=>[]).then(j=>{ flightsData = j; }),
      fetch('hotels.xml').then(r=>r.ok? r.text() : '').catch(()=>'').then(t=>{ hotelsXmlText = t; }),
      fetch('cars.xml').then(r=>r.ok? r.text() : '').catch(()=>'').then(t=>{ carsXmlText = t; })
    ]).catch(()=>{});
  }

  // Full list of allowed cities (Texas & California) used for validation
  const allowedCities = ["Houston", "San Antonio", "Dallas", "Austin", "Fort Worth", "El Paso", "Arlington", "Corpus Christi", "Plano", "Laredo", "Lubbock", "Irving", "Frisco", "McKinney", "Midland", "Odessa", "Brownsville", "Abilene", "Beaumont", "Waco", "Carrollton", "Round Rock", "Richardson", "Lewisville", "Tyler", "Los Angeles", "San Diego", "San Jose", "San Francisco", "Fresno", "Sacramento", "Long Beach", "Oakland", "Bakersfield", "Anaheim", "Santa Ana", "Riverside", "Stockton", "Chula Vista", "Irvine", "Fremont", "San Bernardino", "Modesto", "Oxnard", "Fontana", "Moreno Valley", "Glendale", "Huntington Beach", "Santa Clarita"];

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
  function isAllowedCity(name){ return allowedCities.map(s=>s.toLowerCase()).includes((name||'').toLowerCase()); }
  function normalize(s){ return (s||'').trim(); }
  function isDateStringInRange(s){ if(!s) return false; const d = new Date(s + 'T00:00:00'); return d >= DATE_MIN && d <= DATE_MAX; }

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
          // If we have exact outbound and return matches, render both lists
          if((outMatches && outMatches.length) || (retMatches && retMatches.length)){
            results.innerHTML = '';
            const outTitle = document.createElement('h3'); outTitle.textContent = 'Departing flights'; results.appendChild(outTitle);
            if(outMatches && outMatches.length){ renderFlightResults(outMatches, results, passengersObj, 'depart'); }
            else {
              // try alternatives for outbound
              const altOut = searchFlightsWithinRange(origin, destination, departDate, totalPassengers, 3);
              if(altOut && altOut.length){ displayResult(results, `<strong>No exact departing matches — alternatives within 3 days:</strong>`); renderFlightResults(altOut, results, passengersObj, 'depart'); }
              else { displayResult(results, `<strong>No available departing flights found for your criteria.</strong>`, true); }
            }

            const retTitle = document.createElement('h3'); retTitle.textContent = 'Returning flights'; results.appendChild(retTitle);
            if(retMatches && retMatches.length){ renderFlightResults(retMatches, results, passengersObj, 'return'); }
            else {
              const altRet = searchFlightsWithinRange(destination, origin, returnDate, totalPassengers, 3);
              if(altRet && altRet.length){ displayResult(results, `<strong>No exact returning matches — alternatives within 3 days:</strong>`); renderFlightResults(altRet, results, passengersObj, 'return'); }
              else { displayResult(results, `<strong>No available returning flights found for your criteria.</strong>`, true); }
            }
          } else {
            // No exact matches for either leg: try alternatives for both
            const altOut = searchFlightsWithinRange(origin, destination, departDate, totalPassengers, 3);
            const altRet = searchFlightsWithinRange(destination, origin, returnDate, totalPassengers, 3);
            if((altOut && altOut.length) || (altRet && altRet.length)){
              results.innerHTML = '';
              if(altOut && altOut.length){ const outTitle = document.createElement('h3'); outTitle.textContent = 'Departing alternatives'; results.appendChild(outTitle); renderFlightResults(altOut, results, passengersObj, 'depart'); }
              if(altRet && altRet.length){ const retTitle = document.createElement('h3'); retTitle.textContent = 'Returning alternatives'; results.appendChild(retTitle); renderFlightResults(altRet, results, passengersObj, 'return'); }
            } else {
              displayResult(results, `<strong>No available flights found for your round-trip criteria.</strong>`, true);
            }
          }
        } else {
          // one-way search handling
          if(outMatches && outMatches.length){
            renderFlightResults(outMatches, results, passengersObj, payload.type);
          } else {
            // Try +-3 days
            const altMatches = searchFlightsWithinRange(origin, destination, departDate, totalPassengers, 3);
            if(altMatches && altMatches.length){
              displayResult(results, `<strong>No exact matches — showing alternatives within 3 days:</strong>`);
              renderFlightResults(altMatches, results, passengersObj, payload.type);
            } else {
              displayResult(results, `<strong>No available flights found for your criteria.</strong>`, true);
            }
          }
        }
      } else {
        // fallback: show the entered payload and provide an Add to cart button so users
        // can still add the searched flight even when flights.json wasn't loaded.
        results.innerHTML = '';
        const node = document.createElement('div'); node.className = 'result-item';
        const title = document.createElement('h4'); title.textContent = `Flight search — ${payload.origin} → ${payload.destination} (${payload.departDate})`;
        const pre = document.createElement('pre'); pre.style.whiteSpace='pre-wrap'; pre.style.margin='8px 0'; pre.textContent = JSON.stringify(payload, null, 2);
        const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
        btn.addEventListener('click', ()=>{
          // create a minimal flight-like item from the payload
          const fakeFlight = { flightId: 'FAKE-' + Date.now(), origin: payload.origin, destination: payload.destination, departureDate: payload.departDate, departureTime: '', arrivalDate:'', arrivalTime:'', availableSeats: (payload.passengers? (payload.passengers.adults + payload.passengers.children + payload.passengers.infants) : 1), price: 0 };
          addToCart({ type: 'flight', tripType: payload.type, flight: fakeFlight, passengers: payload.passengers });
          btn.textContent='Added ✓'; btn.disabled=true;
        });
        node.appendChild(title); node.appendChild(pre); node.appendChild(btn); results.appendChild(node);
      }

      // clear any field highlights after success
      [ 'origin','destination','departDate','returnDate','pAdults','pChildren','pInfants' ].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('error'); });
    });

    // When the user clicks the native Reset button, the form fields change but
    // the UI (returnLabel visibility, passenger form visibility) may not update
    // because we only listened for the select 'change' event. Handle reset here.
    form.addEventListener('reset', (e) => {
      // run after browser has applied the reset values
      setTimeout(() => {
        try{
          if(tripType && returnLabel) returnLabel.style.display = tripType.value === 'round' ? '' : 'none';
          if(pForm) pForm.classList.add('hidden');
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
    // clear container and show a list
    container.innerHTML = '';
    flights.forEach(f => {
      const node = document.createElement('div'); node.className = 'result-item';
      const title = document.createElement('h4'); title.textContent = `${f.flightId} — ${f.origin} → ${f.destination} (${f.departureDate})`;
      const pre = document.createElement('pre'); pre.style.whiteSpace='pre-wrap'; pre.style.margin='8px 0'; pre.textContent = `Departure: ${f.departureTime}  Arrival: ${f.arrivalTime}\nAvailable seats: ${f.availableSeats}  Price (adult): $${f.price}`;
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
  // Compute passenger/guest count for the cart (flights count passengers, hotels count rooms, others count 1)
  function computeCartPassengerCount(){ try{ const cart = getCart(); let count = 0; cart.forEach(it => {
      if(it.type === 'flight'){ const p = it.passengers || {}; count += (Number(p.adults||0) + Number(p.children||0) + Number(p.infants||0)); }
      else if(it.type === 'hotel'){ count += Number(it.rooms || 1); }
      else { count += 1; }
    }); return count; }catch(e){ return 0; } }

  // Update cart badge to show passenger/guest count
  function updateCartBadge(){ try{ const el = document.getElementById('cartCount'); if(!el) return; el.textContent = computeCartPassengerCount(); }catch(e){ /* ignore */ } }

  // Render the contents of the mini-cart dropdown (separate so it can be called from storage events)
  function renderMiniCartContents(mini){ try{ if(!mini) return; const cart = getCart(); mini.innerHTML = '<strong>Cart preview</strong><div style="margin-top:6px"></div>'; const body = mini.querySelector('div'); if(!cart || cart.length===0){ body.innerHTML = '<div>Your cart is empty.</div>'; return; }
      cart.forEach((it, idx)=>{
        const row = document.createElement('div'); row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center'; row.style.marginBottom='6px';
        const left = document.createElement('div'); left.style.flex='1'; left.style.marginRight='8px';
        if(it.type==='flight'){ left.textContent = `${it.flight.origin}→${it.flight.destination} ${it.flight.departureDate}`; }
        else if(it.type==='hotel'){ left.textContent = `${it.item.name || it.item.hotelId || 'Hotel'}`; }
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
        const header = document.createElement('div'); header.innerHTML = `<strong>Booking #: ${b.bookingNumber || ''}</strong> <div>BookingRef: ${b.bookingRef || ''}</div><div>Contact phone: ${b.contactPhone || ''}</div>`;
        card.appendChild(header);
        if(b.type === 'flight' || (b.item && b.item.flightId)){
          const f = b.item || b.flight || {};
          const details = document.createElement('div'); details.innerHTML = `Flight-ID: ${f.flightId || ''} <br> ${f.origin || ''} → ${f.destination || ''} <br> Departure: ${f.departureDate || ''} ${f.departureTime || ''} <br> Arrival: ${f.arrivalDate || ''} ${f.arrivalTime || ''}`;
          card.appendChild(details);
          if(b.totalPrice !== undefined) { const priceDiv = document.createElement('div'); priceDiv.innerHTML = `<strong>Total price: $${Number(b.totalPrice).toFixed(2)}</strong>`; card.appendChild(priceDiv); }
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
        html += `<div>Hotel: ${it.item.name || it.item.hotelId}</div><div>Rooms: ${it.rooms || 1}</div>`;
      } else if(it.type === 'car'){
        html += `<div>Car: ${it.item.type || it.item.carId}</div>`;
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

  // Show booking form for flights (simple unified form for demonstration)
    const formArea = document.getElementById('bookingFormArea'); formArea.innerHTML = '';
    const form = document.createElement('form'); form.className='form-card';
    // Build booking form dynamically so we can collect per-passenger info for each cart item
    const phoneLabel = document.createElement('label'); phoneLabel.textContent = 'Contact phone: ';
    const phoneInput = document.createElement('input'); phoneInput.id = 'bookingPhone'; phoneInput.placeholder='(123) 456-7890'; phoneLabel.appendChild(phoneInput);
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
            const dob = document.createElement('input'); dob.type='date'; dob.id = `p_${idx}_dob_${seq}`; dob.style.marginLeft='8px';
            const ssn = document.createElement('input'); ssn.placeholder='SSN (xxx-xx-xxxx)'; ssn.id = `p_${idx}_ssn_${seq}`; ssn.style.marginLeft='8px';
            pdiv.appendChild(fn); pdiv.appendChild(ln); pdiv.appendChild(dob); pdiv.appendChild(ssn);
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
  // Add utility controls: download bookings and flights snapshot
  const util = document.createElement('div'); util.style.marginTop='12px';
  const btnBookings = document.createElement('button'); btnBookings.className='btn'; btnBookings.textContent='Download bookings (JSON)';
  const btnFlights = document.createElement('button'); btnFlights.className='btn'; btnFlights.textContent='Download flights snapshot (JSON)';
  btnBookings.addEventListener('click', (e)=>{ e.preventDefault(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); if(bookings.length===0){ alert('No bookings to download'); return; } downloadJSON('bookings.json', bookings); });
  btnFlights.addEventListener('click', (e)=>{ e.preventDefault(); const snap = JSON.parse(localStorage.getItem('flights_snapshot')||'[]'); if(!snap || snap.length===0){ alert('No flights snapshot available (try making a booking first)'); return; } downloadJSON('flights_snapshot.json', snap); });
  util.appendChild(btnBookings); util.appendChild(document.createTextNode(' ')); util.appendChild(btnFlights); formArea.appendChild(util);
  form.querySelector('#clearCart').addEventListener('click', (e)=>{ e.preventDefault(); localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){} });
    form.querySelector('#finalizeBooking').addEventListener('click', (e)=>{
      e.preventDefault(); const phone = document.getElementById('bookingPhone').value.trim();
      if(!/^\(\d{3}\)\s?\d{3}-\d{4}$/.test(phone)){ alert('Phone must be in the format (ddd) ddd-dddd'); return; }
      const currentCart = getCart();
  const bookingsPayload = [];
  const sharedBookingRef = 'B' + Date.now();
      let anyInvalid = false;

      currentCart.forEach((it, idx) => {
        if(it.type === 'flight'){
          const pax = [];
          const adults = (it.passengers && it.passengers.adults) || 0;
          const children = (it.passengers && it.passengers.children) || 0;
          const infants = (it.passengers && it.passengers.infants) || 0;
          let seq = 0;
          function collectCategory(cat, n){
            for(let i=0;i<n;i++){
              const fn = document.getElementById(`p_${idx}_first_${seq}`);
              const ln = document.getElementById(`p_${idx}_last_${seq}`);
              const dob = document.getElementById(`p_${idx}_dob_${seq}`);
              const ssn = document.getElementById(`p_${idx}_ssn_${seq}`);
              if(!fn || !ln || !dob || !ssn){ anyInvalid = true; return; }
              const first = fn.value.trim(); const last = ln.value.trim(); const dobv = dob.value; const ssnv = ssn.value.trim();
              if(!first || !last || !dobv || !/^\d{3}-\d{2}-\d{4}$/.test(ssnv)) { anyInvalid = true; }
              pax.push({ first, last, dob: dobv, ssn: ssnv, category: cat });
              seq++;
            }
          }
          collectCategory('adult', adults);
          collectCategory('child', children);
          collectCategory('infant', infants);

          const priceAdult = Number(it.flight.price || 0);
          const totalPrice = (adults * priceAdult) + (children * priceAdult * 0.7) + (infants * priceAdult * 0.1);

          bookingsPayload.push({ bookingRef: sharedBookingRef, type: 'flight', item: { flightId: it.flight.flightId, origin: it.flight.origin, destination: it.flight.destination, departureDate: it.flight.departureDate, departureTime: it.flight.departureTime }, passengers: pax, contactPhone: phone, totalPrice });
        }
        else if(it.type === 'hotel'){
          bookingsPayload.push({ bookingRef: sharedBookingRef, type: 'hotel', item: it.item, passengers: [], contactPhone: phone });
        }
        else if(it.type === 'car'){
          bookingsPayload.push({ bookingRef: sharedBookingRef, type: 'car', item: it.item, passengers: [], contactPhone: phone });
        }
        else if(it.type === 'cruise'){
          bookingsPayload.push({ bookingRef: sharedBookingRef, type: 'cruise', item: it.item, passengers: [], contactPhone: phone });
        }
      });

      if(anyInvalid){ alert('Please fill all passenger fields correctly (SSN format: xxx-xx-xxxx).'); return; }

      fetch('/api/bookings', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ bookings: bookingsPayload }) }).then(r=>r.json()).then(resp=>{
        if(resp && resp.ok){
          const saved = resp.bookings || [];
          // persist snapshot of flights
          fetch('/api/flights').then(r=>r.json()).then(j=>{ if(j) localStorage.setItem('flights_snapshot', JSON.stringify(j)); }).catch(()=>{});
          // clear cart and update UI
          localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){}
          // show confirmation details returned by server
          showBookingConfirmation(saved);
        } else if(resp && resp.details){
          // availability or validation errors from server
          const target = document.getElementById('bookingFormArea') || document.getElementById('cartContents') || document.body;
          displayResult(target, `<strong>Booking failed — insufficient availability:</strong><br>${JSON.stringify(resp.details)}`, true);
        } else {
          // generic fallback: save locally and show booking confirmation generated locally
          const now = Date.now(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); const savedLocal = [];
          bookingsPayload.forEach(p => { const rec = Object.assign({ bookingNumber: 'B' + now + Math.floor(Math.random()*9999), createdAt: new Date().toISOString() }, p); bookings.push(rec); savedLocal.push(rec); });
          localStorage.setItem('travel_bookings', JSON.stringify(bookings)); localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){}
          showBookingConfirmation(savedLocal);
        }
      }).catch(err=>{
        // network/server unavailable: save bookings locally and show confirmation
        const now = Date.now(); const bookings = JSON.parse(localStorage.getItem('travel_bookings')||'[]'); const savedLocal = [];
        bookingsPayload.forEach(p => { const rec = Object.assign({ bookingNumber: 'B' + now + Math.floor(Math.random()*9999), createdAt: new Date().toISOString() }, p); bookings.push(rec); savedLocal.push(rec); });
        localStorage.setItem('travel_bookings', JSON.stringify(bookings)); localStorage.removeItem('travel_cart'); initCartPage(); try{ updateCartBadge(); }catch(e){}
        showBookingConfirmation(savedLocal);
      });
    });
  }

  // -------------------- Stays logic (NO regex) --------------------
  function initStays(){
    const form = document.getElementById('staysForm'); if(!form) return;
    const results = document.getElementById('staysResults');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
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
          const matches = hotels.filter(h => (h.querySelector('city') && h.querySelector('city').textContent.trim().toLowerCase() === city.toLowerCase()));
          // further filter by availableRooms and date overlap
          const found = [];
          const cin = new Date(inD+'T00:00:00'); const cout = new Date(outD+'T00:00:00');
          matches.forEach(h => {
            const avail = parseInt(h.querySelector('availableRooms') ? h.querySelector('availableRooms').textContent : '0', 10);
            if(avail <=0) return;
            const price = h.querySelector('pricePerNight') ? h.querySelector('pricePerNight').textContent : '0';
            const hid = h.querySelector('hotelId') ? h.querySelector('hotelId').textContent : '';
            const name = h.querySelector('name') ? h.querySelector('name').textContent : '';
            found.push({ hotelId: hid, name, city, availableRooms: avail, pricePerNight: Number(price) });
          });
          if(found.length===0){ displayResult(results, 'No available hotels found for the requested city and dates.', true); return; }
          // render results with Add to cart button
          results.innerHTML = '';
          found.forEach(h => {
            const node = document.createElement('div'); node.className='result-item';
            const title = document.createElement('h4'); title.textContent = `${h.name} — ${h.city}`;
            const pre = document.createElement('div'); pre.style.margin='8px 0'; pre.textContent = `Available rooms: ${h.availableRooms}  Price/night: $${h.pricePerNight}`;
            const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
            btn.addEventListener('click', ()=>{ addToCart({ type:'hotel', item: { hotelId: h.hotelId, hotelName: h.name, city: h.city, pricePerNight: h.pricePerNight }, rooms: roomsNeeded, guests: {adults,children,infants}, checkIn: inD, checkOut: outD }); btn.textContent='Added ✓'; btn.disabled=true; });
            node.appendChild(title); node.appendChild(pre); node.appendChild(btn); results.appendChild(node);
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
          addToCart({ type:'hotel', item: { hotelId: 'HOTEL-'+Date.now(), name: payload.city + ' - Sample Hotel', city: payload.city, pricePerNight: 0 }, rooms: payload.roomsNeeded || 1, guests: payload.guests, checkIn: payload.checkIn, checkOut: payload.checkOut });
          btn.textContent='Added ✓'; btn.disabled=true;
        });
        node.appendChild(title); node.appendChild(pre); node.appendChild(btn); results.appendChild(node);
      }
    });
  }

  // -------------------- Cars logic (DOM methods required) --------------------
  function initCars(){
    const form = document.getElementById('carForm'); if(!form) return;
    const results = document.getElementById('carResults');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const city = normalize(document.getElementById('carCity').value);
      const type = normalize(document.getElementById('carType').value);
      const pick = document.getElementById('carPick').value;
      const drop = document.getElementById('carDrop').value;

      const errors = [];

      if(!city) errors.push('City required.');
      if(!isAllowedCity(city)) errors.push('City must be in Texas or California.');
      if(!type) errors.push('Car type is required (Economy, SUV, Compact, Midsize).');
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
  // Add an Add to cart button for car search results so users can add even without suggestions
  const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
  btn.addEventListener('click', ()=>{ addToCart({ type:'car', item:{ carId:'CAR-'+Date.now(), city, type, pick, drop }, pick, drop }); btn.textContent='Added ✓'; btn.disabled=true; });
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
        const suggestions = cars.filter(c=>c.city.toLowerCase()===preferredCity.toLowerCase() && c.availableUnits>0).slice(0,5);
        if(suggestions.length===0) return;
        const suggTitle = document.createElement('h4'); suggTitle.textContent='Suggested cars based on your recent bookings'; results.appendChild(suggTitle);
        suggestions.forEach(s=>{
          const n = document.createElement('div'); n.className='result-item'; n.textContent = `${s.type} in ${s.city} — $${s.pricePerDay}/day — Units: ${s.availableUnits}`;
          const b = document.createElement('button'); b.className='btn primary'; b.textContent='Book this car';
          b.addEventListener('click', ()=>{ addToCart({ type:'car', item:{ carId:s.carId, city:s.city, type:s.type, pricePerDay:s.pricePerDay }, pick: document.getElementById('carPick').value, drop: document.getElementById('carDrop').value }); b.textContent='Added ✓'; b.disabled=true; });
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
    $('#cruiseForm').on('submit', function(e){ e.preventDefault();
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
      else { const df = new Date(from+'T00:00:00'); const dt = new Date(to+'T00:00:00');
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

      if(errors.length){ displayResult(results, errors.map(e => `⚠️ ${e}`).join('<br>'), true); return; }

  const payload = { destination: dest, departingBetween: {from,to}, duration: {min,max}, guests: {adults,children,infants}, roomsNeeded };
  // Render cruise summary and allow adding to cart
  results.innerHTML = '';
  const node = document.createElement('div'); node.className='result-item';
  const title = document.createElement('h4'); title.textContent = `Cruise to ${dest}`;
  const pre = document.createElement('pre'); pre.style.whiteSpace='pre-wrap'; pre.textContent = JSON.stringify(payload, null, 2);
  const btn = document.createElement('button'); btn.className='btn primary'; btn.textContent='Add to cart';
  btn.addEventListener('click', ()=>{ addToCart({ type:'cruise', item: payload }); btn.textContent='Added ✓'; btn.disabled=true; });
  node.appendChild(title); node.appendChild(pre); node.appendChild(btn); results.appendChild(node);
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
      const comment = normalize(document.getElementById('comment').value);
      const genderNode = document.querySelector('input[name="gender"]:checked');

      const errors = [];

      // First/Last name: alphabetic only and first letter must be capitalized
      const nameRegex = /^[A-Z][a-zA-Z]*$/;
      if(!nameRegex.test(first)) errors.push('First name must be alphabetic and start with a capital letter.');
      if(!nameRegex.test(last)) errors.push('Last name must be alphabetic and start with a capital letter.');

      // First and Last cannot be the same (case-insensitive)
      if(first && last && first.toLowerCase() === last.toLowerCase()) errors.push('First name and last name cannot be the same.');

      // Phone format: (ddd) ddd-dddd — regex enforced per spec
      const phoneRegex = /^\(\d{3}\)\s?\d{3}-\d{4}$/;
      if(!phoneRegex.test(phone)) errors.push('Phone must be in the format (ddd) ddd-dddd.');

      // Email must contain @ and . (simple check per assignment)
      if(!(email.includes('@') && email.includes('.'))) errors.push('Email must contain "@" and "."');

      // Gender (radio) must be selected
      if(!genderNode) errors.push('Gender must be selected.');

      // Comment length must be at least 10 characters
      if(!comment || comment.length < 10) errors.push('Comment must be at least 10 characters.');

      if(errors.length){ displayResult(results, errors.map(e => `⚠️ ${e}`).join('<br>'), true); highlightInvalidFields(errors); return; }

      const payload = { first, last, phone, email, gender: genderNode.value, comment };
      displayResult(results, `<strong>Contact submission successful:</strong><div class="result-item">${formatObject(payload)}</div>`);
      // Try to persist contact to server; fallback to localStorage if server not available
      fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }).then(r=>r.json()).then(j=>{
        if(j && j.ok) console.info('Contact saved on server'); else { const list = JSON.parse(localStorage.getItem('travel_contacts')||'[]'); list.push(Object.assign({receivedAt:new Date().toISOString()}, payload)); localStorage.setItem('travel_contacts', JSON.stringify(list)); }
      }).catch(()=>{ const list = JSON.parse(localStorage.getItem('travel_contacts')||'[]'); list.push(Object.assign({receivedAt:new Date().toISOString()}, payload)); localStorage.setItem('travel_contacts', JSON.stringify(list)); });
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
