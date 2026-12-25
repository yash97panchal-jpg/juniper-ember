import { items, tables, options, customPrice } from '/data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = $('#main');
const money = n => '₹' + n.toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
const img = (name, alt, extra = 'loading="lazy" decoding="async"') => `<img src="/assets/${name}.jpg" alt="${esc(alt)}" ${extra}>`;

// Crisp Lucide-style inline SVGs (no emoji icons)
const icons = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  coffee: '<path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2"/>',
  thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
  sparkles: '<path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>'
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

// Theme state
let theme;
try { theme = localStorage.getItem('je-theme'); } catch {}
if (theme === 'night') document.documentElement.dataset.theme = 'night';

function updateTheme() {
  const isNight = document.documentElement.dataset.theme === 'night';
  $('#theme-icon').innerHTML = isNight ? icons.moon : icons.sun;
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

// Active nav highlight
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
    if (existing.qty >= 20) {
      toast('Quantity limit reached (20 max)');
      return;
    }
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
  <article class="dish-item reveal">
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
   HOME — Cinematic 5-Scene Scroll Story
   ========================================================================== */
function home() {
  root.innerHTML = `
    <!-- Scene 01: Opening Frame -->
    <section class="cine-hero" id="cine-hero">
      <div class="cine-hero-media">
        <img id="hero-parallax-img" src="/assets/hero.jpg" alt="Sunlit interior of Juniper & Ember café with plants, chalkboard menu, and timber seating" fetchpriority="high" decoding="async">
      </div>
      <div class="cine-hero-scrim" aria-hidden="true"></div>
      <div class="cine-hero-inner">
        <div class="wrap cine-hero-grid">
          <div>
            <div class="chapter-label" style="color:#e6c49b">Ahmedabad · Vegetarian Café &amp; Kitchen</div>
            <h1>Good food.<br>Better <em>moments.</em></h1>
          </div>
          <div>
            <p class="cine-hero-sub">Specialty espresso, slow-fermented sourdough, and unhurried neighbourhood tables — from bright mornings to late-evening addas.</p>
            <div class="actions">
              <a class="btn btn-primary" href="/menu">Explore the menu</a>
              <a class="btn btn-ghost-light" href="/reserve">Reserve a table</a>
            </div>
            <div class="scroll-cue" aria-hidden="true">
              <span class="scroll-cue-line"></span>
              <span>Scroll the story</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quiet Architectural Fact Strip -->
    <section class="fact-strip" aria-label="Café highlights">
      <div class="wrap fact-strip-inner">
        <div class="fact-item">
          <strong>100% Vegetarian</strong>
          <span>Purely plant- &amp; dairy-based kitchen</span>
        </div>
        <div class="fact-item">
          <strong>Jain &amp; Swaminarayan</strong>
          <span>Dedicated tagged recipes on menu</span>
        </div>
        <div class="fact-item">
          <strong>Choose your seat</strong>
          <span>Window, garden, bar &amp; adda tables</span>
        </div>
        <div class="fact-item">
          <strong>9 AM – 11 PM</strong>
          <span>Daily sample hours · Ahmedabad</span>
        </div>
      </div>
    </section>

    <!-- Scene 02: Sticky Scrollytelling Narrative -->
    <section class="section wrap" aria-label="A day at Juniper & Ember">
      <div class="scroll-story" id="scroll-story">
        <div class="story-sticky-frame" aria-hidden="true">
          <img class="story-frame-img active" data-frame="0" src="/assets/beans.jpg" alt="Freshly roasted coffee beans" loading="lazy">
          <img class="story-frame-img" data-frame="1" src="/assets/dough.jpg" alt="Hand-stretched sourdough dough" loading="lazy">
          <img class="story-frame-img" data-frame="2" src="/assets/interior.jpg" alt="Warm evening pendant lights inside the café" loading="lazy">
          <div class="story-frame-caption">
            <span id="story-frame-label">01 · Morning roast</span>
            <span>Juniper &amp; Ember</span>
          </div>
        </div>

        <div class="story-beats">
          <article class="story-beat active" data-beat="0" data-label="01 · Morning roast">
            <div class="chapter-label">Chapter 01</div>
            <h2>Slow pours, warm light.</h2>
            <p>We begin before the street wakes up — dialling in the espresso, roasting small batches, and setting the window tables for quiet mornings and focused work.</p>
            <div class="beat-meta">
              <span>Single-origin espresso</span>
              <span>Oat &amp; dairy milks</span>
            </div>
          </article>

          <article class="story-beat" data-beat="1" data-label="02 · The sourdough bench">
            <div class="chapter-label">Chapter 02</div>
            <h2>Dough given time to breathe.</h2>
            <p>Every pizza crust is slow-fermented, stretched by hand, and blistered in high heat — paired with bright tomato-basil sauces, including dedicated Jain preparations.</p>
            <div class="beat-meta">
              <span>Hand-stretched base</span>
              <span>Jain tomato-basil option</span>
            </div>
          </article>

          <article class="story-beat" data-beat="2" data-label="03 · Evening addas">
            <div class="chapter-label">Chapter 03</div>
            <h2>Tables built for long conversations.</h2>
            <p>As pendant lights come on, the room shifts. Reserve a quiet corner for two or gather eight friends around the adda table with iced brews and shared plates.</p>
            <div class="actions" style="margin-top:8px">
              <a class="text-link" href="/reserve">Pick your exact table ${svg('arrowRight', 16)}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Scene 03: Signature Plates & Coffee -->
    <section class="section surface-band">
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <div class="chapter-label">From the menu</div>
            <h2>Signature favourites.</h2>
          </div>
          <div>
            <p style="margin-bottom:14px">Handcrafted coffee, blistered sourdough, and bright seasonal plates prepared to order.</p>
            <a class="text-link" href="/menu">View full menu (9 dishes) ${svg('arrowRight', 16)}</a>
          </div>
        </div>
        <div class="dish-grid">
          ${[items[0], items[2], items[4]].map(dishCard).join('')}
        </div>
      </div>
    </section>

    <!-- Scene 04: Full-Bleed Craft Interlude -->
    <section class="parallax-interlude" id="craft-interlude">
      <img id="interlude-img" src="/assets/pizza.jpg" alt="Blistered sourdough Margherita pizza with fresh basil on marble" loading="lazy">
      <div class="parallax-scrim" aria-hidden="true"></div>
      <div class="wrap">
        <div class="parallax-content reveal">
          <div class="chapter-label" style="color:#e6c49b">Wood-fired craft</div>
          <h2>Made slowly. Shared warmly.</h2>
          <p>From the Garden Margherita to the Jain Garden Pizza — crisp charred edges, sweet tomatoes, and fresh basil with zero shortcuts.</p>
          <a class="btn btn-light" href="/story">Read the making story</a>
        </div>
      </div>
    </section>

    <!-- Interactive Experiences Ledger -->
    <section class="section wrap">
      <div class="section-head reveal">
        <div>
          <div class="chapter-label">Experiences</div>
          <h2>Tailor every visit.</h2>
        </div>
        <p>Interactive tools built right into the café — customize your drink, check the summer cold-brew calculator, or plan late-night pickup.</p>
      </div>
      <div class="feature-ledger">
        <article class="feature-cell reveal">
          <span class="feature-icon">${svg('coffee', 26)}</span>
          <h3>Your perfect brew</h3>
          <p>Pick espresso style, milk, and extras — or build a custom sourdough pizza with live pricing.</p>
          <a class="text-link" href="/experiences#builder">Open custom bar ${svg('arrowRight', 15)}</a>
        </article>
        <article class="feature-cell reveal">
          <span class="feature-icon">${svg('thermo', 26)}</span>
          <h3>The heat meter</h3>
          <p>Test how rising Ahmedabad afternoon temperatures unlock chilled-drink offers on our interactive calculator.</p>
          <a class="text-link" href="/experiences#heat">Try heat meter ${svg('arrowRight', 15)}</a>
        </article>
        <article class="feature-cell reveal">
          <span class="feature-icon">${svg('sparkles', 26)}</span>
          <h3>Garba after dark</h3>
          <p>Pre-order a Jain-friendly late-night pizza box and citrus cold brew for festival-season pickup.</p>
          <a class="text-link" href="/experiences#navratri">Explore seasonal box ${svg('arrowRight', 15)}</a>
        </article>
      </div>
    </section>

    <!-- Community Voices + FAQ (AEO) -->
    <section class="section alt-band">
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <div class="chapter-label">Voices</div>
            <h2>A place to belong.</h2>
          </div>
          <p>Sample guest notes illustrating how community feedback appears once the café opens.</p>
        </div>
        <div class="quote-grid reveal">
          <article class="quote-card">
            <div class="quote-stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“A calm corner to unwind after class with proper iced coffee.”</blockquote>
            <small>Sample guest review</small>
          </article>
          <article class="quote-card">
            <div class="quote-stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“The garden pizza and Ember Iced Latte make an easy favourite pair.”</blockquote>
            <small>Sample guest review</small>
          </article>
          <article class="quote-card">
            <div class="quote-stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>“Loved picking our exact table for an eight-person evening adda.”</blockquote>
            <small>Sample guest review</small>
          </article>
        </div>

        <div style="margin-top:64px">
          <div class="chapter-label">Good to know</div>
          <h2 style="margin-bottom:24px">Frequently asked.</h2>
          <div class="faq-list">
            <details class="faq-item">
              <summary>Do you offer Jain and Swaminarayan dishes?</summary>
              <p>Yes. Selected items including the Jain Garden Pizza, Ember Iced Latte, Juniper Flat White, Greenhouse Bowl, Citrus Cold Brew, and Garba Night Pizza Box are tagged Jain and Swaminarayan friendly. Please verify cross-contact with staff before ordering.</p>
            </details>
            <details class="faq-item">
              <summary>Can I select a specific seat when booking?</summary>
              <p>Yes. On the Reserve page you can choose your date, 90-minute slot, party size, and select directly from window tables, garden seating, bar stools, or large 6–8 seat adda tables.</p>
            </details>
            <details class="faq-item">
              <summary>Is this a live ordering venue?</summary>
              <p>No — Juniper &amp; Ember is a client-concept demonstration site. Sample menus, prices, and hours are shown, and no real payments are collected.</p>
            </details>
          </div>
        </div>
      </div>
    </section>

    <!-- Scene 05: Closing Reservation Frame -->
    <section class="section forest-band">
      <div class="wrap closing-cta reveal">
        <div>
          <div class="chapter-label" style="color:#e6c49b">Reserve</div>
          <h2>Your corner is waiting.</h2>
        </div>
        <div>
          <p style="margin-bottom:22px">Browse availability on our interactive floor plan and lock in a window, garden, or group adda table.</p>
          <div class="actions">
            <a class="btn btn-light" href="/reserve">Book a table</a>
            <a class="btn btn-ghost-light" href="/visit#reviews">Share feedback</a>
          </div>
        </div>
      </div>
    </section>
  `;

  initScrollStory();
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
            <option value="">Any</option>
            <option>Focus</option>
            <option>Refresh</option>
            <option>Comfort</option>
            <option>Indulge</option>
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
    $('#menu-grid').innerHTML = results.map(dishCard).join('') || '<div class="empty" style="grid-column:1/-1">No dishes match your filters. Try clearing a selection.</div>';
    $('#menu-count').textContent = `${results.length} ${results.length === 1 ? 'dish' : 'dishes'} shown`;
    initReveal();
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
   RESERVE
   ========================================================================== */
function reserve() {
  root.innerHTML = pageHero('Reservations', 'Your table awaits.', 'Choose your date, slot, and exact seat on the café floor plan.') + `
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
          <div class="floor">
            <div class="floor-label">Street-facing windows</div>
            ${tables.map(t => `<button type="button" class="table-btn" data-table="${t[0]}">${t[0]} · ${t[2]}<small>${t[1]} seats</small></button>`).join('')}
            <div class="floor-label">Entrance · espresso bar</div>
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

  let selected = '', occupied = [], req = 0, loaded = false;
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
  root.innerHTML = pageHero('Experiences', 'A little extra craft.', 'Customize your coffee or sourdough pizza, test the Ahmedabad heat meter, or pre-order festival boxes.') + `
    <section class="wrap section-tight" id="builder">
      <div class="section-head">
        <div>
          <div class="chapter-label">The custom bar</div>
          <h2>Your recipe, your rules.</h2>
        </div>
        <p>Price updates live as you adjust style, milk, crust, or toppings.</p>
      </div>
      <div class="filterbar" style="padding-top:0">
        <button type="button" class="filter active" data-build="coffee">Coffee</button>
        <button type="button" class="filter" data-build="pizza">Pizza</button>
      </div>
      <div class="panel builder" id="build"></div>
    </section>

    <section class="section surface-band" id="heat">
      <div class="wrap split">
        <div>
          <div class="chapter-label">Heat meter</div>
          <h2>When Ahmedabad heats up, chill out.</h2>
          <p style="margin-top:14px">Move the slider to see how cold-drink offers scale with sample outdoor temperatures.</p>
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
          <div class="chapter-label">Festival specials</div>
          <h2>Garba nights, good bites.</h2>
          <p>Plan a Jain-friendly late-night pickup box featuring pizza and citrus cold brew during festival season.</p>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-add="nav">Add Navratri box · ₹449</button>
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
          <p>Our large tables seat 6–8 guests comfortably for evening catch-ups, study breaks, or low-key celebrations.</p>
          <a class="btn" href="/reserve">Reserve an adda table</a>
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
}

/* ==========================================================================
   STORY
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
        <div class="section-head">
          <div>
            <div class="chapter-label">From bench to table</div>
            <h2>The garden pizza.</h2>
          </div>
          <p>Three deliberate stages behind our signature blistered crust.</p>
        </div>
        ${[
          ['kitchen', '01 · Prepare', 'Fresh basil, ripe tomatoes, and slow-fermented sourdough prepped every morning.'],
          ['dough', '02 · Shape', 'Stretched by hand with a bright tomato-basil base — also available Jain-style.'],
          ['pizza', '03 · Bake & share', 'High heat for charred airy edges, finished generously with fresh basil leaves.']
        ].map(x => `
          <div class="story-step reveal">
            <div class="story-step-media">${img(x[0], x[1])}</div>
            <div>
              <div class="chapter-label">${x[1]}</div>
              <h2>${x[2]}</h2>
            </div>
          </div>`).join('')}
      </div>
    </section>

    <section class="wrap section">
      <div class="section-head">
        <div>
          <div class="chapter-label">Atmosphere</div>
          <h2>Inside the room.</h2>
        </div>
      </div>
      <div class="gallery reveal">
        <div class="gallery-item">${img('hero', 'Main café seating area')}</div>
        <div class="gallery-item">${img('latte', 'Pouring latte art')}</div>
        <div class="gallery-item">${img('dessert', 'Vanilla bean sundae')}</div>
      </div>
    </section>
  `;
}

/* ==========================================================================
   VISIT
   ========================================================================== */
function visit() {
  root.innerHTML = pageHero('Come over', 'Stay a while.', 'Ahmedabad is our concept setting. Exact address and phone details will be added upon confirmation.') + `
    <section class="wrap section-tight">
      <div class="grid-two">
        <div class="panel">
          <h3>Find us</h3>
          <p style="margin:10px 0">Prahlad Nagar / Satellite area, Ahmedabad, Gujarat (illustrative location).</p>
          <p style="margin-bottom:18px">Sample hours: Daily, 9:00 AM – 11:00 PM</p>
          <a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=Prahlad+Nagar+Ahmedabad" target="_blank" rel="noopener noreferrer">Open area map</a>
          <div class="notice">Exact street address and phone number are awaiting client confirmation.</div>
        </div>
        <div class="panel" id="connect">
          <h3>Get in touch</h3>
          <p style="margin:10px 0 18px">Official WhatsApp, Instagram, and Facebook handles will link here once supplied.</p>
          <div class="actions">
            <button type="button" class="btn btn-outline" data-contact="WhatsApp">WhatsApp</button>
            <button type="button" class="btn btn-outline" data-contact="Instagram">Instagram</button>
            <button type="button" class="btn btn-outline" data-contact="Facebook">Facebook</button>
          </div>
        </div>
      </div>
    </section>

    <section id="reviews" class="section surface-band">
      <div class="wrap grid-two">
        <div>
          <div class="chapter-label">Your experience</div>
          <h2>Tell us how it felt.</h2>
          <p style="margin-top:14px">Feedback is held for moderation before public display.</p>
        </div>
        <form class="panel" id="review-form">
          <h3>Leave a review</h3>
          <div class="form-grid" style="margin-top:14px">
            ${field('Display name', 'name', 'text', 'required maxlength="70"')}
            <div class="field">
              <label for="rating">Rating</label>
              <select id="rating">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select>
            </div>
            ${referralField('review-heard')}
            <div class="field span2">
              <label for="review">Your review</label>
              <textarea id="review" required maxlength="600"></textarea>
            </div>
          </div>
          <button class="btn btn-primary" style="margin-top:16px" type="submit">Submit feedback</button>
        </form>
      </div>
    </section>
  `;
  $$('[data-contact]').forEach(b => b.onclick = () => toast(`${b.dataset.contact} link has not been configured yet.`));
  wireForm('#review-form', '/api/review', () => ({ name: $('#name').value, rating: Number($('#rating').value), review: $('#review').value }));
}

/* ==========================================================================
   REWARDS
   ========================================================================== */
function rewards() {
  root.innerHTML = pageHero('Coffee club', 'Good things come back.', 'Join our rewards interest list or request a gift card concept.') + `
    <section class="wrap section-tight grid-two">
      <div class="panel">
        <div class="chapter-label">Rewards</div>
        <h3>Become a regular.</h3>
        <p style="margin:8px 0 18px">Register interest in our upcoming loyalty programme. No points issued until launch.</p>
        <form id="join">
          ${field('Email address', 'email', 'email', 'required maxlength="120"')}
          <label class="option" style="margin:14px 0;width:100%"><input type="checkbox" required> I agree to receive café updates once launched.</label>
          <button class="btn btn-primary" type="submit">Join the list</button>
        </form>
      </div>
      <div class="panel">
        <div class="chapter-label">Gift cards</div>
        <h3>Share a warm moment.</h3>
        <p style="margin:8px 0 18px">Demo request only — no payments are collected.</p>
        <form id="gift">
          ${field('Email address', 'gift-email', 'email', 'required maxlength="120"')}
          <div class="field" style="margin:14px 0">
            <label for="amount">Gift value</label>
            <select id="amount"><option value="500">₹500</option><option value="1000">₹1,000</option><option value="2000">₹2,000</option></select>
          </div>
          <button class="btn btn-outline" type="submit">Request gift card</button>
        </form>
      </div>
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
    } catch (err) {
      toast(err.message);
    } finally {
      b.disabled = false;
    }
  };
}

/* ==========================================================================
   CHECKOUT
   ========================================================================== */
function checkout() {
  root.innerHTML = pageHero('Takeaway', 'Your bag.', 'Review items and select a pickup slot.') + `
    <section class="wrap section-tight grid-two">
      <div class="panel">
        <h3>Order summary</h3>
        <div id="cart"></div>
        <div class="total-line"><span>Subtotal</span><span id="total"></span></div>
        <a class="btn btn-outline btn-sm" href="/menu">Continue exploring</a>
      </div>
      <form class="panel" id="order">
        <h3>Pickup details</h3>
        <div class="form-grid" style="margin-top:14px">
          ${field('Name', 'name', 'text', 'required maxlength="80"')}
          ${field('Phone', 'phone', 'tel', 'required pattern="[+0-9 ()-]{8,16}" maxlength="16"')}
          ${field('Pickup date', 'pickup', 'date', `required value="${today()}" min="${today()}"`)}
          <div class="field">
            <label for="pickup-time">Pickup time</label>
            <select id="pickup-time">${['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00', '23:30', '00:30', '01:30'].map(x => `<option>${x}</option>`).join('')}</select>
          </div>
        </div>
        <fieldset style="border:0;padding:0;margin:18px 0">
          <legend style="font-size:0.84rem;font-weight:600;margin-bottom:8px">Payment preference</legend>
          <div class="choice-row" style="margin:0">
            <label class="option"><input name="payment" type="radio" value="pickup" checked> Pay at pickup (demo)</label>
            <label class="option"><input name="payment" type="radio" value="upi"> UPI (pending)</label>
            <label class="option"><input name="payment" type="radio" value="card"> Card (pending)</label>
          </div>
        </fieldset>
        <div class="notice">Demonstration checkout: no payment credentials collected and no food prepared.</div>
        <button class="btn btn-primary" style="width:100%" type="submit">Place demo order</button>
        <div id="order-result" role="status"></div>
      </form>
    </section>
  `;

  function render() {
    const total = bag.reduce((n, x) => n + x.qty * x.price, 0);
    $('#cart').innerHTML = bag.length
      ? bag.map((x, i) => `
          <div class="cart-row">
            <div><h3>${esc(x.name)}</h3><p style="font-size:0.85rem">${esc(x.desc || '')}</p><small>${money(x.price)} each</small></div>
            <div class="qty">
              <button type="button" data-qty="${i}" data-delta="-1" aria-label="Decrease quantity">−</button>
              <span>${x.qty}</span>
              <button type="button" data-qty="${i}" data-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <strong style="font-variant-numeric:tabular-nums">${money(x.qty * x.price)}</strong>
          </div>`).join('')
      : '<div class="empty">Your bag is empty. Add something from the menu.</div>';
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
      const j = await api('/api/order', {
        name: $('#name').value, phone: $('#phone').value,
        date: $('#pickup').value, time: $('#pickup-time').value,
        payment: $('[name=payment]:checked').value,
        items: bag.map(({ id, qty, type, choices }) => ({ id, qty, type, choices }))
      });
      $('#order-result').innerHTML = `<div class="notice">Demo order saved: <strong>${esc(j.id)}</strong> · Total: ${money(j.total)} (Not paid)</div>`;
      bag = [];
      render();
      toast('Order saved');
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
    }
  };
}

/* ==========================================================================
   PRIVACY
   ========================================================================== */
function privacy() {
  root.innerHTML = pageHero('Privacy', 'Your information.', 'This is a client-in-development concept, not an operating café.') + `
    <section class="wrap section-tight">
      <div class="panel">
        <h3>Demonstration data</h3>
        <p>Please use fictional contact information. Demo orders, reservations, reviews, and loyalty or gift requests save to the configured database. Payment details are never collected. Your bag and theme preference stay in local browser storage.</p>
      </div>
    </section>
  `;
}

/* ==========================================================================
   Motion: Scroll Progress, Parallax, Pinned Story & Reveal
   ========================================================================== */
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function initReveal() {
  const els = $$('.reveal:not(.visible)');
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || prefersReduced()) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const ob = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        ob.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => ob.observe(el));
}

function initScrollStory() {
  const beats = $$('.story-beat');
  const frames = $$('.story-frame-img');
  const label = $('#story-frame-label');
  if (!beats.length || !frames.length || !('IntersectionObserver' in window)) return;

  const beatObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = entry.target.dataset.beat;
      beats.forEach(b => b.classList.toggle('active', b === entry.target));
      frames.forEach(f => f.classList.toggle('active', f.dataset.frame === idx));
      if (label) label.textContent = entry.target.dataset.label || '';
    });
  }, { rootMargin: '-32% 0px -38% 0px', threshold: 0 });

  beats.forEach(b => beatObserver.observe(b));
}

// GPU-only scroll progress bar + gentle parallax on hero & interlude
const progressEl = $('#scroll-progress');
let ticking = false;
function updateScrollFX() {
  ticking = false;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, window.scrollY / max));
  if (progressEl) progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;

  if (prefersReduced()) return;

  const heroImg = $('#hero-parallax-img');
  if (heroImg && window.scrollY < window.innerHeight * 1.2) {
    heroImg.style.setProperty('--hero-y', `${(window.scrollY * 0.18).toFixed(1)}px`);
  }

  const interlude = $('#craft-interlude');
  const interludeImg = $('#interlude-img');
  if (interlude && interludeImg) {
    const r = interlude.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      const progress = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      interludeImg.style.setProperty('--para-y', `${((progress - 0.5) * 90).toFixed(1)}px`);
    }
  }
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateScrollFX);
  }
}, { passive: true });

// Route dispatch
({
  '/': home,
  '/menu': menu,
  '/reserve': reserve,
  '/experiences': experiences,
  '/story': story,
  '/visit': visit,
  '/rewards': rewards,
  '/checkout': checkout,
  '/privacy': privacy
}[path] || home)();

initReveal();
updateScrollFX();

root.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const x = items.find(i => i.id === b.dataset.add);
  if (x) add({ key: x.id, id: x.id, name: x.name, price: x.price });
});
