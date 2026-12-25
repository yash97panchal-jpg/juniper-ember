import { items, tables, options, customPrice } from '/data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = $('#main');
const money = n => '₹' + n.toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
const img = (name, alt, extra = 'loading="lazy" decoding="async"') => `<img src="/assets/${name}.jpg" alt="${esc(alt)}" ${extra}>`;
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const icons = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  coffee: '<path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2"/>',
  thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
  sparkles: '<path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
};
const svg = (name, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;

// Bag state
let bag = [];
try {
  bag = JSON.parse(localStorage.getItem('je-bag') || '[]');
  if (!Array.isArray(bag)) bag = [];
} catch {}
bag = bag.filter(x => x && typeof x.key === 'string' && typeof x.name === 'string' && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 20 && Number.isFinite(x.price));

function saveBag() {
  try { localStorage.setItem('je-bag', JSON.stringify(bag)); } catch {}
  $('#bag-count').textContent = bag.reduce((s, x) => s + x.qty, 0);
}
saveBag();

// Theme state (default night obsidian for 3D cinematic depth)
let theme;
try { theme = localStorage.getItem('je-theme'); } catch {}
if (theme === 'day') document.documentElement.dataset.theme = 'day';
else document.documentElement.dataset.theme = 'night';

function updateTheme() {
  const isNight = document.documentElement.dataset.theme === 'night';
  $('#theme-icon').innerHTML = isNight ? icons.sun : icons.moon;
  $('#theme').setAttribute('aria-label', isNight ? 'Switch to day theme' : 'Switch to night theme');
}
updateTheme();
$('#theme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'night' ? 'day' : 'night';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('je-theme', next); } catch {}
  updateTheme();
};

// Mobile nav
$('#nav-toggle').onclick = () => {
  const open = $('#navigation').classList.toggle('open');
  $('#nav-toggle').setAttribute('aria-expanded', String(open));
};

// Active nav link
const path = location.pathname.replace(/\/$/, '') || '/';
$$('nav a').forEach(a => {
  if (a.getAttribute('href') === path) a.classList.add('current');
});

// Toast
let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

function add(x) {
  const existing = bag.find(i => i.key === x.key);
  if (existing) {
    if (existing.qty >= 20) { toast('Quantity limit reached (20 max)'); return; }
    existing.qty++;
  } else {
    bag.push({ ...x, qty: 1 });
  }
  saveBag();
  toast(`${x.name} added to bag`);
}

const field = (label, name, type = 'text', extra = '') => `
  <div class="field">
    <label for="${name}">${label}</label>
    <input id="${name}" name="${name}" type="${type}" ${extra}>
  </div>`;

const pageHero = (kicker, title, desc) => `
  <section class="page-hero">
    <div class="wrap">
      <div class="chapter-label">${kicker}</div>
      <h1>${title}</h1>
      <p>${desc}</p>
    </div>
  </section>`;

const dishCard = x => `
  <article class="dish-item tilt-3d reveal">
    <div class="dish-photo">${img(x.img, x.name)}</div>
    <div class="dish-head">
      <h3>${x.name}</h3>
      <span class="dish-price">${money(x.price)}</span>
    </div>
    <p class="dish-desc">${x.desc}</p>
    <div class="diet-row">
      <span class="veg-dot" role="img" aria-label="Vegetarian"></span>
      <span>Vegetarian</span>
      ${x.jain ? '<span class="diet-tag">Jain</span>' : ''}
      ${x.swami ? '<span class="diet-tag">Swaminarayan</span>' : ''}
    </div>
    <div class="dish-foot">
      <span class="allergen-note">Allergens: ${x.allergens}</span>
      <button class="btn btn-outline btn-sm" type="button" data-add="${x.id}">Add to bag</button>
    </div>
  </article>`;

const referralField = (id = 'heard-from') => `
  <div class="field span2">
    <label for="${id}">How did you hear about us?</label>
    <select id="${id}" name="${id}">
      <option value="">Select an option</option>
      <option value="google">Google Search / Maps</option>
      <option value="instagram">Instagram</option>
      <option value="friend">Friend or family</option>
      <option value="ai">AI tool (ChatGPT, Claude, Perplexity)</option>
      <option value="walk-in">Walked by</option>
    </select>
  </div>`;

/* ==========================================================================
   HOME — 3D Spatial Scrollytelling Flagship Page
   Includes: 3D Hero, Kinetic Marquee, 3D Sticky Story, 3D Signature Cards,
   Interactive 3D Table Booking, Garba Night Offer, Heat Meter & FAQ.
   ========================================================================== */
function home() {
  const marqueeItems = [
    '100% Vegetarian Kitchen',
    'Jain & Swaminarayan Tagged',
    '3D Interactive Table Booking',
    'Garba Night Late Pickup · ₹449',
    'Wood-Fired Sourdough',
    'Custom Espresso & Pizza Lab',
    'Ahmedabad Heat Meter Offers'
  ];

  root.innerHTML = `
    <!-- Floating Chapter Rail -->
    <aside class="chapter-rail" aria-label="Page chapters">
      ${[
        ['scene-hero', '01 Intro'],
        ['scene-story', '02 Rituals'],
        ['scene-menu', '03 Menu'],
        ['scene-booking', '04 Tables'],
        ['scene-garba', '05 Garba'],
        ['scene-lab', '06 Lab'],
        ['scene-voices', '07 Voices']
      ].map(([id, label], idx) => `<button type="button" class="rail-dot ${idx === 0 ? 'active' : ''}" data-scroll-to="${id}"><span>${label}</span><i></i></button>`).join('')}
    </aside>

    <!-- SCENE 01: Full-Bleed 3D Spatial Hero -->
    <section class="cine-hero" id="scene-hero">
      <div class="cine-hero-media">
        <img id="hero-parallax-img" src="/assets/hero.jpg" alt="Juniper & Ember café interior in Ahmedabad" fetchpriority="high" decoding="async">
      </div>
      <div class="cine-hero-scrim" aria-hidden="true"></div>
      <div class="cine-hero-inner">
        <div class="wrap cine-hero-grid">
          <div>
            <div class="telemetry-pill" style="margin-bottom:20px">
              <span class="pulse-dot" aria-hidden="true"></span>
              <span>Ahmedabad · 23.02° N · 9 Tables Ready</span>
            </div>
            <h1>Good food.<br>Better <em>moments.</em></h1>
          </div>

          <div class="hero-float-card tilt-3d">
            <div class="chapter-label" style="margin-bottom:10px">Spatial Café Experience</div>
            <p>Specialty espresso, slow-fermented sourdough, interactive 3D table booking, and Garba Night late-night pickup boxes.</p>
            <div class="actions">
              <a class="btn btn-primary" href="/reserve">Book a table</a>
              <a class="btn btn-ghost-light" href="/menu">Explore menu</a>
            </div>
            <div class="hero-meta-row">
              <span>9 AM – 11 PM Daily</span>
              <span>Late Pickup · 01:30</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SCENE 02: Kinetic Marquee -->
    <div class="marquee-band" aria-hidden="true">
      <div class="marquee-track">
        ${[...marqueeItems, ...marqueeItems].map(t => `<span>${t}</span>`).join('')}
      </div>
    </div>

    <!-- Futuristic Telemetry Metrics Strip -->
    <section class="stats-strip" aria-label="Café facts">
      <div class="stat-box reveal"><div class="stat-num">100%</div><span>Vegetarian sourdough kitchen</span></div>
      <div class="stat-box reveal"><div class="stat-num">09</div><span>Selectable seats across 4 zones</span></div>
      <div class="stat-box reveal"><div class="stat-num">₹449</div><span>Garba Night Jain Pizza Box</span></div>
      <div class="stat-box reveal"><div class="stat-num">48h</div><span>Slow-fermented crust ritual</span></div>
    </section>

    <!-- SCENE 03: Pinned 3D Rotating Story Deck -->
    <section class="section wrap" id="scene-story" aria-label="A day at Juniper & Ember">
      <div class="scroll-story">
        <div class="story-sticky-stage">
          <div class="story-3d-frame" id="story-3d-frame">
            <img class="story-frame-img active" data-frame="0" src="/assets/beans.jpg" alt="Freshly roasted coffee beans" loading="lazy">
            <img class="story-frame-img" data-frame="1" src="/assets/dough.jpg" alt="Hand-stretched sourdough dough" loading="lazy">
            <img class="story-frame-img" data-frame="2" src="/assets/interior.jpg" alt="Warm evening pendant lights" loading="lazy">
            <div class="story-frame-caption">
              <span id="story-frame-label">01 · Morning roast</span>
              <span>DEPTH 03</span>
            </div>
          </div>
        </div>

        <div class="story-beats">
          <article class="story-beat active" data-beat="0" data-label="01 · Morning roast" data-ry="-6deg" data-rx="3deg">
            <div class="chapter-label">Chapter 01</div>
            <h2>Slow pours, warm light.</h2>
            <p>Small-batch espresso dialled in before the street wakes up. Pair a velvety Juniper Flat White with sunlit window seats built for deep work or calm mornings.</p>
            <div class="beat-meta"><span>Single-origin espresso</span><span>Oat &amp; regular milk</span></div>
          </article>

          <article class="story-beat" data-beat="1" data-label="02 · Sourdough bench" data-ry="6deg" data-rx="2deg">
            <div class="chapter-label">Chapter 02</div>
            <h2>Dough given time to breathe.</h2>
            <p>Every crust is hand-stretched and blistered in high heat — layered with bright basil-tomato sauce, including dedicated Jain &amp; Swaminarayan recipes.</p>
            <div class="beat-meta"><span>Hand-stretched base</span><span>Jain tomato-basil</span></div>
          </article>

          <article class="story-beat" data-beat="2" data-label="03 · Evening addas" data-ry="-4deg" data-rx="-2deg">
            <div class="chapter-label">Chapter 03</div>
            <h2>Tables built for long nights.</h2>
            <p>When the pendant lights come on, the room transforms into Ahmedabad’s favourite adda — reserve a corner for two or gather eight around the big table.</p>
            <div class="actions" style="margin-top:8px">
              <a class="text-link" href="#scene-booking">Jump to live floor plan ${svg('arrowRight', 16)}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- SCENE 04: 3D Interactive Signature Cards -->
    <section class="section surface-band" id="scene-menu">
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <div class="chapter-label">Signature menu</div>
            <h2>Tilt, inspect &amp; add.</h2>
          </div>
          <div>
            <p style="margin-bottom:14px">Hover any dish for 3D depth. Filter Jain, Swaminarayan, and mood options on the full menu.</p>
            <a class="text-link" href="/menu">View all 9 dishes ${svg('arrowRight', 16)}</a>
          </div>
        </div>
        <div class="dish-grid">
          ${[items[0], items[2], items[6]].map(dishCard).join('')}
        </div>
      </div>
    </section>

    <!-- SCENE 05: Live 3D Table Booking Preview (RIGHT on Homepage!) -->
    <section class="section wrap" id="scene-booking">
      <div class="grid-two" style="align-items:center">
        <div class="reveal">
          <div class="chapter-label">Live table booking</div>
          <h2 style="margin-bottom:16px">Pick your exact seat in 3D.</h2>
          <p style="margin-bottom:20px">Window corner for two, garden breeze for four, or an eight-person adda table. Choose your seat below and go straight to reservation confirmation.</p>
          <div class="legend">
            <span><i class="dot"></i>Available (T1–T9)</span>
            <span><i class="dot red"></i>Click to reserve</span>
          </div>
          <div id="home-seat-note" class="notice">No table selected yet — click any table on the floor plan.</div>
          <div class="actions" style="margin-top:20px">
            <a id="home-book-cta" class="btn btn-primary" href="/reserve">${svg('calendar', 18)} Open full booking page</a>
            <a class="btn btn-outline" href="/experiences#builder">Customize order first</a>
          </div>
        </div>

        <div class="floor-3d-wrap reveal">
          <div class="floor-3d" aria-label="Interactive 3D floor plan preview">
            <div class="floor-label">Street-facing windows</div>
            ${tables.map(t => `<button type="button" class="table-btn" data-home-table="${t[0]}" data-seats="${t[1]}" data-zone="${t[2]}">${t[0]} · ${t[2]}<small>${t[1]} seats</small></button>`).join('')}
            <div class="floor-label">Entrance · Espresso Bar</div>
          </div>
        </div>
      </div>
    </section>

    <!-- SCENE 06: Full-Bleed Garba Night Offer -->
    <section class="parallax-interlude" id="scene-garba">
      <img id="interlude-img" src="/assets/pizza.jpg" alt="Blistered sourdough pizza for Garba nights" loading="lazy">
      <div class="parallax-scrim" aria-hidden="true"></div>
      <div class="wrap garba-grid">
        <div class="reveal">
          <div class="chapter-label" style="color:#f0b272">Festival special · Navratri</div>
          <h2>Garba nights,<br>good bites.</h2>
          <p>Post-garba hunger hits different. Pre-order our Jain-friendly late-night pickup box and skip the midnight wait across Ahmedabad.</p>
          <div class="slot-pills">
            <span class="slot-pill">Pickup 23:30</span>
            <span class="slot-pill">Pickup 00:30</span>
            <span class="slot-pill">Pickup 01:30</span>
          </div>
          <div class="actions">
            <button type="button" class="btn btn-ember" data-add="nav">Add Garba Box · ₹449</button>
            <a class="btn btn-ghost-light" href="/experiences#navratri">See festival details</a>
          </div>
        </div>

        <div class="garba-card tilt-3d reveal">
          <div class="chapter-label" style="margin-bottom:8px">Limited combo</div>
          <h3 style="color:var(--on-dark)">Garba Night Pizza Box</h3>
          <div class="garba-price">₹449</div>
          <ul class="garba-list">
            <li><span>Jain sourdough pizza</span><span>Included</span></li>
            <li><span>Citrus cold brew</span><span>Included</span></li>
            <li><span>Late-night slot</span><span>23:30 – 01:30</span></li>
            <li><span>Dietary</span><span>Jain &amp; Swaminarayan</span></li>
          </ul>
          <a class="btn btn-primary" style="width:100%" href="/checkout">Choose pickup slot</a>
        </div>
      </div>
    </section>

    <!-- SCENE 07: Interactive Experiences Lab & Live Heat Meter -->
    <section class="section wrap" id="scene-lab">
      <div class="section-head reveal">
        <div>
          <div class="chapter-label">Interactive lab</div>
          <h2>Crafted around your mood.</h2>
        </div>
        <p>Live calculators and customizers built right into the café.</p>
      </div>
      <div class="feature-ledger">
        <article class="feature-cell tilt-3d reveal">
          <span class="feature-icon">${svg('coffee', 26)}</span>
          <h3>Custom Brew Lab</h3>
          <p>Pick espresso style, oat or regular milk, and extras — or build a custom sourdough pizza with live pricing.</p>
          <a class="text-link" href="/experiences#builder">Open custom bar ${svg('arrowRight', 15)}</a>
        </article>
        <article class="feature-cell tilt-3d reveal">
          <span class="feature-icon">${svg('thermo', 26)}</span>
          <h3>Live Heat Meter</h3>
          <p style="margin-bottom:6px">Slide temperature: <strong id="home-deg" style="color:var(--amber)">38°C</strong> → <strong id="home-offer" style="color:var(--amber)">15% off</strong></p>
          <input type="range" id="home-heat" min="20" max="45" value="38" aria-label="Sample Ahmedabad temperature">
          <a class="text-link" href="/experiences#heat">Explore cold drinks ${svg('arrowRight', 15)}</a>
        </article>
        <article class="feature-cell tilt-3d reveal">
          <span class="feature-icon">${svg('sparkles', 26)}</span>
          <h3>Coffee Club &amp; Gifts</h3>
          <p>Join our rewards waitlist or request a ₹500 / ₹1,000 / ₹2,000 digital gift card concept.</p>
          <a class="text-link" href="/rewards">Open coffee club ${svg('arrowRight', 15)}</a>
        </article>
      </div>
    </section>

    <!-- SCENE 08: Community Voices & AEO FAQ -->
    <section class="section alt-band" id="scene-voices">
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <div class="chapter-label">Voices</div>
            <h2>A place to belong.</h2>
          </div>
          <p>Illustrative guest notes showing how community reviews appear at launch.</p>
        </div>
        <div class="quote-grid reveal">
          <article class="quote-card tilt-3d">
            <div class="quote-stars">★★★★★</div>
            <blockquote>“The 3D table booking made grabbing an eight-seat adda effortless.”</blockquote>
            <small>Sample guest review</small>
          </article>
          <article class="quote-card tilt-3d">
            <div class="quote-stars">★★★★★</div>
            <blockquote>“Garba Night Pizza Box after midnight saved our whole group.”</blockquote>
            <small>Sample guest review</small>
          </article>
          <article class="quote-card tilt-3d">
            <div class="quote-stars">★★★★★</div>
            <blockquote>“Crisp sourdough crust, calm lighting, and great iced espresso.”</blockquote>
            <small>Sample guest review</small>
          </article>
        </div>

        <div style="margin-top:64px">
          <div class="chapter-label">Good to know</div>
          <h2 style="margin-bottom:24px">Frequently asked.</h2>
          <div class="faq-list">
            <details class="faq-item">
              <summary>Can I reserve a specific table online?</summary>
              <p>Yes — choose any window, garden, bar, or adda table directly on the homepage floor plan or on the full Reserve page with date, time slot, and party size.</p>
            </details>
            <details class="faq-item">
              <summary>What is inside the Garba Night Pizza Box?</summary>
              <p>A Jain &amp; Swaminarayan friendly sourdough pizza paired with a citrus cold brew for ₹449, with late-night pickup slots at 23:30, 00:30, and 01:30.</p>
            </details>
            <details class="faq-item">
              <summary>Is this a live ordering venue?</summary>
              <p>No — Juniper &amp; Ember is a client-concept demonstration site. Sample menus, prices, and hours are shown, and no real payments are collected.</p>
            </details>
          </div>
        </div>
      </div>
    </section>

    <!-- Closing Frame -->
    <section class="section forest-band">
      <div class="wrap closing-cta reveal">
        <div>
          <div class="chapter-label">Reserve</div>
          <h2>Your corner is waiting.</h2>
        </div>
        <div>
          <p style="margin-bottom:22px">Lock in your favourite seat, explore Jain &amp; Swaminarayan recipes, or customize your next brew.</p>
          <div class="actions">
            <a class="btn btn-primary" href="/reserve">Book a table</a>
            <a class="btn btn-ghost-light" href="/visit#reviews">Leave feedback</a>
          </div>
        </div>
      </div>
    </section>
  `;

  // Wire homepage 3D floor plan selector
  $$('[data-home-table]').forEach(btn => {
    btn.onclick = () => {
      $$('[data-home-table]').forEach(b => b.classList.toggle('selected', b === btn));
      const id = btn.dataset.homeTable;
      const zone = btn.dataset.zone;
      const seats = btn.dataset.seats;
      $('#home-seat-note').innerHTML = `Selected <strong>${id} · ${zone}</strong> (${seats} seats). Continue to pick your date &amp; time slot.`;
      $('#home-book-cta').href = `/reserve?table=${encodeURIComponent(id)}`;
      $('#home-book-cta').innerHTML = `${svg('calendar', 18)} Reserve ${id} (${zone})`;
      toast(`Selected table ${id} · ${zone}`);
    };
  });

  // Wire homepage live heat meter
  const heatRange = $('#home-heat');
  if (heatRange) {
    const syncHeat = () => {
      const t = Number(heatRange.value);
      $('#home-deg').textContent = `${t}°C`;
      $('#home-offer').textContent = t >= 40 ? '20% off' : t >= 35 ? '15% off' : t >= 30 ? '10% off' : 'No offer';
    };
    heatRange.oninput = syncHeat;
    syncHeat();
  }

  // Wire chapter rail clicks
  $$('.rail-dot').forEach(dot => {
    dot.onclick = () => {
      const target = document.getElementById(dot.dataset.scrollTo);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    };
  });

  initScrollStory();
  initChapterRail();
  initTiltCards();
}

/* ==========================================================================
   MENU
   ========================================================================== */
function menu() {
  root.innerHTML = pageHero('Made to order', 'Our menu.', 'Filter by category, dietary preference, or mood to find what fits the moment.') + `
    <section class="wrap section-tight">
      <div class="filterbar" id="cats" aria-label="Menu categories">
        ${['All', 'Coffee', 'Kitchen', 'Desserts', 'Seasonal'].map(x => `<button type="button" class="filter ${x === 'All' ? 'active' : ''}" data-cat="${x}">${x}</button>`).join('')}
        <input type="search" id="search" class="search-input" placeholder="Search dishes..." aria-label="Search dishes">
      </div>
      <div class="filterbar" style="padding-top:4px">
        <label class="option"><input type="checkbox" id="jain"> Jain</label>
        <label class="option"><input type="checkbox" id="swami"> Swaminarayan</label>
        <label class="option">
          <span>Mood</span>
          <select id="mood" style="border:0;background:transparent;padding:0;min-height:auto;font-weight:600">
            <option value="">Any</option><option>Focus</option><option>Refresh</option><option>Comfort</option><option>Indulge</option>
          </select>
        </label>
      </div>
      <p class="notice">Dietary labels reflect sample recipes. Guests with allergies or strict requirements should verify ingredients and cross-contact with kitchen staff before ordering.</p>
      <div class="dish-grid" id="menu-grid" style="margin-top:28px"></div>
      <p id="menu-count" style="margin-top:20px;font-size:0.88rem"></p>
    </section>
  `;

  let cat = 'All';
  function draw() {
    const q = $('#search').value.toLowerCase().trim();
    const m = $('#mood').value;
    const results = items.filter(x =>
      (cat === 'All' || x.cat === cat) &&
      (!$('#jain').checked || x.jain) &&
      (!$('#swami').checked || x.swami) &&
      (!m || x.mood === m) &&
      (!q || (x.name + ' ' + x.desc).toLowerCase().includes(q))
    );
    $('#menu-grid').innerHTML = results.map(dishCard).join('') || '<div class="empty" style="grid-column:1/-1">No dishes match your filters.</div>';
    $('#menu-count').textContent = `${results.length} ${results.length === 1 ? 'dish' : 'dishes'} shown`;
    initReveal();
    initTiltCards();
  }
  $('#cats').onclick = e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    cat = b.dataset.cat;
    $$('[data-cat]').forEach(x => x.classList.toggle('active', x === b));
    draw();
  };
  ['search', 'jain', 'swami', 'mood'].forEach(id => $('#' + id).addEventListener(id === 'search' ? 'input' : 'change', draw));
  draw();
}

/* ==========================================================================
   API Helper & Date
   ========================================================================== */
function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function api(url, body) {
  return fetch(url, body === undefined
    ? { headers: { Accept: 'application/json' } }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  ).then(async r => {
    const j = await r.json();
    if (!r.ok) throw Error(j.error || 'Request unavailable');
    return j;
  });
}

/* ==========================================================================
   RESERVE — Interactive Table Booking (with pre-select support from Home)
   ========================================================================== */
function reserve() {
  const preselect = new URLSearchParams(location.search).get('table') || '';
  root.innerHTML = pageHero('Table Booking', 'Your table awaits.', 'Choose your date, slot, and exact seat on the interactive floor plan.') + `
    <section class="wrap section-tight">
      <div class="status-bar">
        <span>Availability for selected slot</span>
        <strong id="live-status" aria-live="polite">Checking…</strong>
      </div>
      <div class="grid-two">
        <div class="panel">
          <h3>Choose your table</h3>
          <div class="form-grid" style="margin-top:16px">
            ${field('Date', 'date', 'date', `required min="${today()}" value="${today()}"`)}
            <div class="field">
              <label for="time">Time (90-min visit)</label>
              <select id="time">${['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00'].map(t => `<option>${t}</option>`).join('')}</select>
            </div>
            <div class="field span2">
              <label for="guests">Party size</label>
              <select id="guests">${[2, 3, 4, 5, 6, 7, 8].map(n => `<option>${n}</option>`).join('')}</select>
            </div>
          </div>
          <div class="legend">
            <span><i class="dot"></i>Available</span>
            <span><i class="dot red"></i>Unavailable or too small</span>
          </div>
          <div class="floor-3d-wrap">
            <div class="floor-3d">
              <div class="floor-label">Street-facing windows</div>
              ${tables.map(t => `<button type="button" class="table-btn" data-table="${t[0]}">${t[0]} · ${t[2]}<small>${t[1]} seats</small></button>`).join('')}
              <div class="floor-label">Entrance · Espresso Bar</div>
            </div>
          </div>
          <p class="form-note">Illustrative floor plan. Availability reads saved reservations when the backend database is connected.</p>
        </div>

        <form class="panel" id="reservation">
          <h3>Booking details</h3>
          <div id="selection" class="notice">Select an available table from the floor plan.</div>
          <div class="form-grid">
            ${field('Name', 'name', 'text', 'required maxlength="80" autocomplete="name"')}
            ${field('Phone', 'phone', 'tel', 'required maxlength="16" pattern="[+0-9 ()-]{8,16}"')}
            ${field('Email', 'email', 'email', 'maxlength="120"')}
            <div class="field">
              <label for="occasion">Occasion</label>
              <select id="occasion"><option>Casual visit</option><option>Group adda</option><option>Birthday</option><option>Work meetup</option></select>
            </div>
            ${referralField('reserve-heard')}
            <div class="field span2">
              <label for="notes">Special requests</label>
              <textarea id="notes" maxlength="300" placeholder="Dietary needs or seating notes"></textarea>
            </div>
          </div>
          <p class="form-note">Demo bookings save to the connected database only. Use fictional contact info; no real venue booking is sent.</p>
          <button class="btn btn-primary" style="margin-top:18px;width:100%" type="submit">Reserve selected table</button>
          <div id="reserve-result" role="status"></div>
        </form>
      </div>
    </section>
  `;

  let selected = tables.some(t => t[0] === preselect) ? preselect : '';
  let occupied = [], req = 0, loaded = false;
  function draw() {
    const guests = Number($('#guests').value);
    $$('[data-table]').forEach(b => {
      const t = tables.find(x => x[0] === b.dataset.table);
      b.disabled = !loaded || occupied.includes(t[0]) || guests > t[1];
      b.classList.toggle('selected', selected === t[0] && !b.disabled);
      if (b.disabled && selected === t[0]) selected = '';
    });
    $('#selection').textContent = selected ? `Selected ${selected} · ${guests} guests` : 'Select an available table from the floor plan.';
  }
  async function refresh() {
    const n = ++req;
    loaded = false;
    draw();
    $('#live-status').textContent = 'Checking…';
    try {
      const j = await api(`/api/availability?date=${encodeURIComponent($('#date').value)}&time=${encodeURIComponent($('#time').value)}`);
      if (n !== req) return;
      occupied = j.occupied;
      loaded = true;
      $('#live-status').textContent = occupied.length === tables.length ? 'Full' : occupied.length >= 5 ? `Busy · ${tables.length - occupied.length} free` : `Quiet · ${tables.length - occupied.length} free`;
      draw();
    } catch (e) {
      if (n === req) {
        $('#live-status').textContent = e.message;
        loaded = false;
        draw();
      }
    }
  }
  ['date', 'time'].forEach(id => $('#' + id).onchange = () => { selected = ''; refresh(); });
  $('#guests').onchange = draw;
  $$('[data-table]').forEach(b => b.onclick = () => { selected = b.dataset.table; draw(); });
  refresh();

  $('#reservation').onsubmit = async e => {
    e.preventDefault();
    if (!selected || !loaded) { toast('Select an available table first'); return; }
    const btn = e.submitter;
    btn.disabled = true;
    try {
      const j = await api('/api/book', {
        table: selected, date: $('#date').value, time: $('#time').value,
        guests: Number($('#guests').value), name: $('#name').value,
        phone: $('#phone').value, email: $('#email').value,
        occasion: $('#occasion').value, notes: $('#notes').value
      });
      $('#reserve-result').innerHTML = `<div class="notice">Demo reservation saved. Reference: <strong>${esc(j.id)}</strong></div>`;
      selected = '';
      refresh();
      toast('Reservation saved');
    } catch (err) {
      toast(err.message);
      refresh();
    } finally {
      btn.disabled = false;
    }
  };
}

/* ==========================================================================
   EXPERIENCES
   ========================================================================== */
function experiences() {
  root.innerHTML = pageHero('Experiences', 'A little extra craft.', 'Customize your coffee or sourdough pizza, test the Ahmedabad heat meter, or pre-order Garba Night pickup boxes.') + `
    <section class="wrap section-tight" id="builder">
      <div class="section-head">
        <div><div class="chapter-label">The custom bar</div><h2>Your recipe, your rules.</h2></div>
        <p>Price updates live as you adjust style, milk, crust, or toppings.</p>
      </div>
      <div class="filterbar" style="padding-top:0">
        <button type="button" class="filter active" data-build="coffee">Coffee</button>
        <button type="button" class="filter" data-build="pizza">Pizza</button>
      </div>
      <div class="panel builder tilt-3d" id="build"></div>
    </section>

    <section class="section surface-band" id="heat">
      <div class="wrap split">
        <div>
          <div class="chapter-label">Heat meter</div>
          <h2>When Ahmedabad heats up, chill out.</h2>
          <p style="margin-top:14px">Slide the temperature to preview chilled-drink offers.</p>
          <div class="panel" style="margin-top:24px">
            <label for="heat-range" style="font-weight:600;font-size:0.9rem">Sample temperature: <strong id="degrees" style="color:var(--amber)">36°C</strong></label>
            <input type="range" id="heat-range" min="20" max="45" value="36">
            <div class="total-line"><span>Cold-drink offer</span><span id="heat-value"></span></div>
            <p class="form-note" style="margin:0 0 16px">Illustrative calculator only; no live weather feed or checkout discounts applied.</p>
            <a class="btn btn-outline btn-sm" href="/menu">Browse cold drinks</a>
          </div>
        </div>
        <div class="split-media">${img('iced', 'Glass of iced latte swirling with milk')}</div>
      </div>
    </section>

    <section id="navratri" class="section wrap">
      <div class="split">
        <div class="split-media">${img('pizza', 'Freshly baked sourdough pizza')}</div>
        <div class="split-copy">
          <div class="chapter-label">Garba Night Offer</div>
          <h2>Garba nights, good bites.</h2>
          <p>Pre-order a Jain-friendly late-night pickup box featuring sourdough pizza and citrus cold brew during festival season (23:30, 00:30, or 01:30).</p>
          <div class="actions">
            <button type="button" class="btn btn-ember" data-add="nav">Add Garba Box · ₹449</button>
            <a class="btn btn-outline" href="/checkout">Choose pickup time</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section alt-band">
      <div class="wrap split">
        <div class="split-copy">
          <div class="chapter-label">Group seating</div>
          <h2>Bring the whole adda.</h2>
          <p>Large tables seat 6–8 guests comfortably for evening catch-ups, study breaks, or low-key celebrations.</p>
          <a class="btn btn-primary" href="/reserve">Reserve an adda table</a>
        </div>
        <div class="split-media">${img('coffee', 'Café coffee table prepared for friends')}</div>
      </div>
    </section>
  `;

  let type = 'coffee';
  function render() {
    const o = options[type];
    $('#build').innerHTML = `
      <div class="builder-media">${img(o.img, o.name)}</div>
      <div>
        <h3 style="margin-bottom:14px">${o.name}</h3>
        ${o.groups.map((g, i) => `
          <fieldset>
            <legend>${g[0]}</legend>
            <div class="choice-row">
              ${g[1].map((v, k) => `<label class="option"><input type="${i === 2 ? 'checkbox' : 'radio'}" name="g${i}" value="${v}" ${i !== 2 && k === 0 ? 'checked' : ''}>${v}</label>`).join('')}
            </div>
          </fieldset>`).join('')}
        <div class="total-line"><span>Custom total</span><span id="build-price"></span></div>
        <button type="button" class="btn btn-primary" id="add-custom">Add custom order</button>
        <p class="form-note">Ask staff about allergens and cross-contact.</p>
      </div>
    `;
    const choices = () => [$('[name=g0]:checked').value, $('[name=g1]:checked').value, $$('[name=g2]:checked').map(x => x.value)];
    const update = () => { $('#build-price').textContent = money(customPrice(type, choices())); };
    $('#build').onchange = update;
    update();
    $('#add-custom').onclick = () => {
      const c = choices();
      add({ key: `custom:${type}:${JSON.stringify(c)}`, id: 'custom', type, choices: c, name: o.name, price: customPrice(type, c), desc: c.flat().join(', ') });
    };
  }
  $$('[data-build]').forEach(b => b.onclick = () => {
    type = b.dataset.build;
    $$('[data-build]').forEach(x => x.classList.toggle('active', x === b));
    render();
  });
  render();

  function heat() {
    const t = Number($('#heat-range').value);
    $('#degrees').textContent = `${t}°C`;
    $('#heat-value').textContent = t >= 40 ? '20% off' : t >= 35 ? '15% off' : t >= 30 ? '10% off' : 'No offer';
  }
  $('#heat-range').oninput = heat;
  heat();
  initTiltCards();
}

/* ==========================================================================
   STORY, VISIT, REWARDS, CHECKOUT, PRIVACY
   ========================================================================== */
function story() {
  root.innerHTML = pageHero('Our story', 'Made slowly. Shared warmly.', 'Juniper & Ember celebrates unhurried craft, roasted coffee, and neighbourhood tables.') + `
    <section class="wrap section-tight">
      <div class="split">
        <div class="split-media">${img('beans', 'Freshly roasted coffee beans')}</div>
        <div class="split-copy">
          <div class="chapter-label">Philosophy</div>
          <h2>Little rituals, lasting warmth.</h2>
          <p>A good café acts like a pause button. Our concept pairs specialty espresso with thoughtful vegetarian cooking inspired by the everyday addas of Ahmedabad.</p>
        </div>
      </div>
    </section>
    <section class="section surface-band">
      <div class="wrap">
        <div class="section-head"><div><div class="chapter-label">Bench to table</div><h2>The garden pizza.</h2></div><p>Three deliberate stages behind our blistered crust.</p></div>
        ${[
          ['kitchen', '01 · Prepare', 'Fresh basil, ripe tomatoes, and slow-fermented sourdough prepped every morning.'],
          ['dough', '02 · Shape', 'Stretched by hand with a bright tomato-basil base — also available Jain-style.'],
          ['pizza', '03 · Bake & share', 'High heat for charred airy edges, finished generously with fresh basil leaves.']
        ].map(x => `<div class="story-step reveal"><div class="story-step-media">${img(x[0], x[1])}</div><div><div class="chapter-label">${x[1]}</div><h2>${x[2]}</h2></div></div>`).join('')}
      </div>
    </section>
    <section class="wrap section">
      <div class="section-head"><div><div class="chapter-label">Atmosphere</div><h2>Inside the room.</h2></div></div>
      <div class="gallery reveal">
        <div class="gallery-item">${img('hero', 'Main café seating area')}</div>
        <div class="gallery-item">${img('latte', 'Pouring latte art')}</div>
        <div class="gallery-item">${img('dessert', 'Vanilla bean sundae')}</div>
      </div>
    </section>
  `;
}

function visit() {
  root.innerHTML = pageHero('Come over', 'Stay a while.', 'Ahmedabad is our concept setting. Exact address and phone details will be added upon confirmation.') + `
    <section class="wrap section-tight">
      <div class="grid-two">
        <div class="panel"><h3>Find us</h3><p style="margin:10px 0">Prahlad Nagar / Satellite area, Ahmedabad, Gujarat (illustrative location).</p><p style="margin-bottom:18px">Sample hours: Daily, 9:00 AM – 11:00 PM</p><a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=Prahlad+Nagar+Ahmedabad" target="_blank" rel="noopener noreferrer">Open area map</a><div class="notice">Exact street address and phone number are awaiting client confirmation.</div></div>
        <div class="panel" id="connect"><h3>Get in touch</h3><p style="margin:10px 0 18px">Official WhatsApp, Instagram, and Facebook handles will link here once supplied.</p><div class="actions"><button type="button" class="btn btn-outline" data-contact="WhatsApp">WhatsApp</button><button type="button" class="btn btn-outline" data-contact="Instagram">Instagram</button><button type="button" class="btn btn-outline" data-contact="Facebook">Facebook</button></div></div>
      </div>
    </section>
    <section id="reviews" class="section surface-band">
      <div class="wrap grid-two">
        <div><div class="chapter-label">Your experience</div><h2>Tell us how it felt.</h2><p style="margin-top:14px">Feedback is held for moderation before public display.</p></div>
        <form class="panel" id="review-form"><h3>Leave a review</h3><div class="form-grid" style="margin-top:14px">${field('Display name', 'name', 'text', 'required maxlength="70"')}<div class="field"><label for="rating">Rating</label><select id="rating">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></div>${referralField('review-heard')}<div class="field span2"><label for="review">Your review</label><textarea id="review" required maxlength="600"></textarea></div></div><button class="btn btn-primary" style="margin-top:16px" type="submit">Submit feedback</button></form>
      </div>
    </section>
  `;
  $$('[data-contact]').forEach(b => b.onclick = () => toast(`${b.dataset.contact} link has not been configured yet.`));
  wireForm('#review-form', '/api/review', () => ({ name: $('#name').value, rating: Number($('#rating').value), review: $('#review').value }));
}

function rewards() {
  root.innerHTML = pageHero('Coffee club', 'Good things come back.', 'Join our rewards interest list or request a gift card concept.') + `
    <section class="wrap section-tight grid-two">
      <div class="panel"><div class="chapter-label">Rewards</div><h3>Become a regular.</h3><p style="margin:8px 0 18px">Register interest in our upcoming loyalty programme.</p><form id="join">${field('Email address', 'email', 'email', 'required maxlength="120"')}<label class="option" style="margin:14px 0;width:100%"><input type="checkbox" required> I agree to receive café updates once launched.</label><button class="btn btn-primary" type="submit">Join the list</button></form></div>
      <div class="panel"><div class="chapter-label">Gift cards</div><h3>Share a warm moment.</h3><p style="margin:8px 0 18px">Demo request only — no payments collected.</p><form id="gift">${field('Email address', 'gift-email', 'email', 'required maxlength="120"')}<div class="field" style="margin:14px 0"><label for="amount">Gift value</label><select id="amount"><option value="500">₹500</option><option value="1000">₹1,000</option><option value="2000">₹2,000</option></select></div><button class="btn btn-outline" type="submit">Request gift card</button></form></div>
    </section>
  `;
  wireForm('#join', '/api/loyalty', () => ({ email: $('#email').value, consent: true }));
  wireForm('#gift', '/api/gift', () => ({ email: $('#gift-email').value, amount: Number($('#amount').value) }));
}

function wireForm(selector, url, data) {
  $(selector).onsubmit = async e => {
    e.preventDefault();
    const b = e.submitter;
    b.disabled = true;
    try {
      const j = await api(url, data());
      toast(`Saved successfully${j.id ? ' · ' + j.id : ''}`);
      e.target.reset();
    } catch (err) { toast(err.message); }
    finally { b.disabled = false; }
  };
}

function checkout() {
  root.innerHTML = pageHero('Takeaway', 'Your bag.', 'Review items and select a pickup slot (including Garba late-night pickup).') + `
    <section class="wrap section-tight grid-two">
      <div class="panel"><h3>Order summary</h3><div id="cart"></div><div class="total-line"><span>Subtotal</span><span id="total"></span></div><a class="btn btn-outline btn-sm" href="/menu">Continue exploring</a></div>
      <form class="panel" id="order"><h3>Pickup details</h3><div class="form-grid" style="margin-top:14px">${field('Name', 'name', 'text', 'required maxlength="80"')}${field('Phone', 'phone', 'tel', 'required pattern="[+0-9 ()-]{8,16}" maxlength="16"')}${field('Pickup date', 'pickup', 'date', `required value="${today()}" min="${today()}"`)}<div class="field"><label for="pickup-time">Pickup time</label><select id="pickup-time">${['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00', '23:30', '00:30', '01:30'].map(x => `<option>${x}</option>`).join('')}</select></div></div><fieldset style="border:0;padding:0;margin:18px 0"><legend style="font-size:0.84rem;font-weight:600;margin-bottom:8px">Payment preference</legend><div class="choice-row" style="margin:0"><label class="option"><input name="payment" type="radio" value="pickup" checked> Pay at pickup (demo)</label><label class="option"><input name="payment" type="radio" value="upi"> UPI (pending)</label><label class="option"><input name="payment" type="radio" value="card"> Card (pending)</label></div></fieldset><div class="notice">Demonstration checkout: no payment credentials collected and no food prepared.</div><button class="btn btn-primary" style="width:100%" type="submit">Place demo order</button><div id="order-result" role="status"></div></form>
    </section>
  `;
  function render() {
    const total = bag.reduce((n, x) => n + x.qty * x.price, 0);
    $('#cart').innerHTML = bag.length ? bag.map((x, i) => `<div class="cart-row"><div><h3>${esc(x.name)}</h3><p style="font-size:0.85rem">${esc(x.desc || '')}</p><small>${money(x.price)} each</small></div><div class="qty"><button type="button" data-qty="${i}" data-delta="-1" aria-label="Decrease">−</button><span>${x.qty}</span><button type="button" data-qty="${i}" data-delta="1" aria-label="Increase">+</button></div><strong>${money(x.qty * x.price)}</strong></div>`).join('') : '<div class="empty">Your bag is empty. Add something from the menu.</div>';
    $('#total').textContent = money(total);
    $('#order button').disabled = !bag.length;
    saveBag();
  }
  $('#cart').onclick = e => {
    const b = e.target.closest('[data-qty]');
    if (!b) return;
    const i = Number(b.dataset.qty);
    bag[i].qty = Math.min(20, bag[i].qty + Number(b.dataset.delta));
    if (bag[i].qty < 1) bag.splice(i, 1);
    render();
  };
  render();
  $('#order').onsubmit = async e => {
    e.preventDefault();
    if (!bag.length) return;
    const btn = e.submitter;
    btn.disabled = true;
    try {
      const j = await api('/api/order', { name: $('#name').value, phone: $('#phone').value, date: $('#pickup').value, time: $('#pickup-time').value, payment: $('[name=payment]:checked').value, items: bag.map(({ id, qty, type, choices }) => ({ id, qty, type, choices })) });
      $('#order-result').innerHTML = `<div class="notice">Demo order saved: <strong>${esc(j.id)}</strong> · Total: ${money(j.total)} (Not paid)</div>`;
      bag = []; render(); toast('Order saved');
    } catch (err) { toast(err.message); btn.disabled = false; }
  };
}

function privacy() {
  root.innerHTML = pageHero('Privacy', 'Your information.', 'This is a client-in-development concept, not an operating café.') + `<section class="wrap section-tight"><div class="panel"><h3>Demonstration data</h3><p>Please use fictional contact information. Demo orders, reservations, reviews, and loyalty or gift requests save to the configured database. Payment details are never collected.</p></div></section>`;
}

/* ==========================================================================
   3D INTERACTIVITY, SCROLL STORY, CHAPTER RAIL & AMBIENT EMBER CANVAS
   ========================================================================== */
function initTiltCards() {
  if (prefersReduced()) return;
  $$('.tilt-3d').forEach(card => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((px - 0.5) * 8).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

function initReveal() {
  const els = $$('.reveal:not(.visible)');
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || prefersReduced()) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const ob = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); ob.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  els.forEach(el => ob.observe(el));
}

function initScrollStory() {
  const beats = $$('.story-beat');
  const frames = $$('.story-frame-img');
  const frameBox = $('#story-3d-frame');
  const label = $('#story-frame-label');
  if (!beats.length || !frames.length || !('IntersectionObserver' in window)) return;
  const ob = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = entry.target.dataset.beat;
      beats.forEach(b => b.classList.toggle('active', b === entry.target));
      frames.forEach(f => f.classList.toggle('active', f.dataset.frame === idx));
      if (label) label.textContent = entry.target.dataset.label || '';
      if (frameBox && !prefersReduced()) {
        frameBox.style.setProperty('--story-ry', entry.target.dataset.ry || '0deg');
        frameBox.style.setProperty('--story-rx', entry.target.dataset.rx || '0deg');
      }
    });
  }, { rootMargin: '-32% 0px -38% 0px', threshold: 0 });
  beats.forEach(b => ob.observe(b));
}

function initChapterRail() {
  const dots = $$('.rail-dot');
  if (!dots.length || !('IntersectionObserver' in window)) return;
  const sections = dots.map(d => document.getElementById(d.dataset.scrollTo)).filter(Boolean);
  const ob = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      dots.forEach(d => d.classList.toggle('active', d.dataset.scrollTo === entry.target.id));
    });
  }, { rootMargin: '-40% 0px -45% 0px', threshold: 0 });
  sections.forEach(s => ob.observe(s));
}

// Subtle 3D Ambient Ember Canvas
(function initEmberCanvas() {
  if (prefersReduced()) return;
  const canvas = $('#ember-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, mx = 0, my = 0;
  const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', e => { mx = (e.clientX / w - 0.5) * 24; my = (e.clientY / h - 0.5) * 18; }, { passive: true });
  const particles = Array.from({ length: 34 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 0.8 + Math.random() * 1.9,
    vy: 0.00018 + Math.random() * 0.00035,
    vx: (Math.random() - 0.5) * 0.00014,
    z: 0.4 + Math.random() * 0.9,
    a: 0.14 + Math.random() * 0.34
  }));
  function tick() {
    ctx.clearRect(0, 0, w, h);
    const isNight = document.documentElement.dataset.theme === 'night';
    ctx.fillStyle = isNight ? 'rgba(216,145,70,1)' : 'rgba(179,102,36,0.5)';
    for (const p of particles) {
      p.y -= p.vy; p.x += p.vx;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      ctx.arc(p.x * w + mx * p.z, p.y * h + my * p.z, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

// Scroll-linked parallax + progress hairline
const progressEl = $('#scroll-progress');
let ticking = false;
function updateScrollFX() {
  ticking = false;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (progressEl) progressEl.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4)})`;
  if (prefersReduced()) return;

  const heroImg = $('#hero-parallax-img');
  if (heroImg && window.scrollY < window.innerHeight * 1.2) {
    heroImg.style.setProperty('--hero-y', `${(window.scrollY * 0.22).toFixed(1)}px`);
  }
  const interlude = $('#scene-garba');
  const interludeImg = $('#interlude-img');
  if (interlude && interludeImg) {
    const r = interlude.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      const p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      interludeImg.style.setProperty('--para-y', `${((p - 0.5) * 110).toFixed(1)}px`);
    }
  }
}

window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(updateScrollFX); }
}, { passive: true });

// Hero mouse parallax
window.addEventListener('pointermove', e => {
  if (prefersReduced()) return;
  const heroImg = $('#hero-parallax-img');
  if (!heroImg) return;
  heroImg.style.setProperty('--hero-mx', `${(((e.clientX / window.innerWidth) - 0.5) * -18).toFixed(1)}px`);
}, { passive: true });

// Route dispatch
({ '/': home, '/menu': menu, '/reserve': reserve, '/experiences': experiences, '/story': story, '/visit': visit, '/rewards': rewards, '/checkout': checkout, '/privacy': privacy }[path] || home)();

initReveal();
initTiltCards();
updateScrollFX();

root.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const x = items.find(i => i.id === b.dataset.add);
  if (x) add({ key: x.id, id: x.id, name: x.name, price: x.price });
});
