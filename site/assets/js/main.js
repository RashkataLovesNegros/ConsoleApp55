/* VW Sailing — public site behaviour. Each block is a no-op unless the page
   contains the element it renders into, so one file serves every page. */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = (n) => '€' + Number(n).toLocaleString('en-GB');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Render targets are marked with data-render rather than an id so the same
     block (prices, FAQ, the boat table) can appear on more than one page. */
  const hosts = (name) => $$(`[data-render="${name}"]`);
  const paint = (name, html) => { hosts(name).forEach((h) => { h.innerHTML = html; }); };

  /* Images resolve through a map when the site is bundled into a single file
     (data URIs), and straight through otherwise. */
  const img = (path) => (window.VW_IMG && window.VW_IMG[path]) || path;

  /* Link parameters come from the query string, or from the hash when the
     bundled build is routing (#/contact?boat=catamaran). */
  const params = () => new URLSearchParams(
    location.hash.includes('?') ? location.hash.split('?')[1] : location.search.slice(1));

  /* ------------------------------------------------------------ chrome -- */

  function theme() {
    const saved = localStorage.getItem('vw-theme');
    const preset = document.documentElement.dataset.theme;   // set by a host page
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = saved || preset || (prefersDark ? 'dark' : 'light');
    $$('[data-theme-toggle]').forEach((btn) => {
      const paint = () => { btn.textContent = document.documentElement.dataset.theme === 'dark' ? '☀' : '☾'; };
      paint();
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('vw-theme', next);
        paint();
      });
    });
  }

  function nav() {
    const toggle = $('[data-nav-toggle]');
    const menu = $('#primary-nav');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
    // Mark the current page in the nav.
    const here = location.pathname.split('/').pop() || 'index.html';
    $$('#primary-nav a').forEach((a) => {
      if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    });
  }

  function announcement() {
    const host = $('#announce');
    if (!host) return;
    const s = VW.settings();
    if (!s.announcementOn || !s.announcement) return;
    host.innerHTML = `<div class="wrap"><span>📣 ${esc(s.announcement)}</span></div>`;
    host.classList.add('announce');
  }

  function contactDetails() {
    const s = VW.settings();
    $$('[data-setting]').forEach((el) => {
      const key = el.dataset.setting;
      if (s[key] === undefined) return;
      if (el.tagName === 'A') {
        el.textContent = s[key];
        if (key === 'email') el.href = 'mailto:' + s[key];
        if (key === 'phone') el.href = 'tel:' + String(s[key]).replace(/\s/g, '');
      } else {
        el.textContent = s[key];
      }
    });
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  function reveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach((i) => i.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach((i) => io.observe(i));
  }

  function toast(text) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function tabs() {
    $$('[data-tabs]').forEach((group) => {
      const buttons = $$('button', group);
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          buttons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
          $$(`[data-tabpanel][data-group="${group.dataset.tabs}"]`).forEach((p) => {
            p.hidden = p.dataset.tabpanel !== btn.dataset.tab;
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------ renders -- */

  function renderPackages() {
    if (!hosts('packages').length) return;
    paint('packages', VW.packages().map((p) => `
      <article class="card price-card reveal ${p.featured ? 'price-card--featured' : ''}">
        ${p.featured ? '<span class="price-card__tag">Most popular</span>' : ''}
        <h3>${esc(p.name)}</h3>
        <p class="muted" style="font-size:.93rem">${esc(p.summary)}</p>
        <div class="price">${money(p.price)} <small>${esc(p.unit)}</small></div>
        <ul class="checklist">${p.includes.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
        <a class="btn ${p.featured ? 'btn--primary' : 'btn--ghost'}" href="contact.html?package=${p.id}">Book ${esc(p.name)}</a>
      </article>`).join(''));
    reveal();
  }

  function renderBoats() {
    if (!hosts('boats').length) return;
    const draw = (filter) => {
      const list = VW.boats().filter((b) => filter === 'all' || b.level.toLowerCase().includes(filter));
      paint('boats', list.map((b) => `
        <article class="card reveal ${b.featured ? 'price-card--featured' : ''}" id="boat-${b.id}">
          ${b.featured ? '<span class="price-card__tag">Our standard</span>' : ''}
          <div class="boat-card__art"><img src="${img('assets/img/' + b.art)}" alt="${esc(b.name)} illustration" width="320" height="160" loading="lazy"></div>
          <span class="eyebrow">${esc(b.class)}</span>
          <h3>${esc(b.name)}</h3>
          <p class="muted" style="font-size:.93rem">${esc(b.blurb)}</p>
          <div class="boat-meta">
            <div>Crew<br><b>${esc(b.crew)}</b></div>
            <div>Length<br><b>${esc(b.length)}</b></div>
            <div>Level<br><b>${esc(b.level)}</b></div>
            <div>Best for<br><b>${esc(b.best)}</b></div>
          </div>
          <div class="price-row">
            <strong>${money(b.day)}</strong><span class="muted">/ day</span>
            <span style="margin-left:auto" class="muted">Full course (${b.courseDays} d) <strong style="font-size:1.05rem;color:var(--text)">${money(b.course)}</strong></span>
          </div>
          <a class="btn btn--ghost btn--sm" style="margin-top:1rem" href="contact.html?boat=${b.id}">Enquire about this boat</a>
        </article>`).join(''));
      reveal();
    };
    draw('all');
    $$('[data-boat-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        $$('[data-boat-filter]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        draw(chip.dataset.boatFilter);
      });
    });
  }

  function renderBoatTable() {
    if (!hosts('boat-table').length) return;
    paint('boat-table', VW.boats().map((b) => `
      <tr>
        <td><b>${esc(b.name)}</b><br><span class="muted" style="font-size:.85rem">${esc(b.class)}</span></td>
        <td>${esc(b.level)}</td>
        <td>${esc(b.crew)}</td>
        <td class="num">${money(b.day)}</td>
        <td class="num">${money(b.course)}<br><span class="muted" style="font-size:.8rem">${b.courseDays} days</span></td>
      </tr>`).join(''));
  }

  function renderLocations() {
    if (!hosts('locations').length) return;
    const search = $('#loc-search');
    const draw = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const list = VW.locations().filter((l) =>
        !q || `${l.city} ${l.country} ${l.region}`.toLowerCase().includes(q));
      paint('locations', list.length ? list.map((l) => `
        <article class="card reveal" id="${l.id}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem">
            <div>
              <span class="eyebrow">${esc(l.region)}</span>
              <h3 style="margin-bottom:.1rem">${esc(l.city)}</h3>
              <p class="muted" style="margin:0;font-size:.9rem">${esc(l.country)}</p>
            </div>
            <span class="loc-card__flag" aria-hidden="true">${l.flag}</span>
          </div>
          ${l.home ? '<span class="badge" style="margin-top:.6rem;border-color:var(--accent);color:var(--accent)">Home base</span>' : ''}
          <p style="margin-top:.8rem;font-size:.94rem">${esc(l.about)}</p>
          <div class="boat-meta">
            <div>Season<br><b>${esc(l.season)}</b></div>
            <div>Typical wind<br><b>${esc(l.wind)}</b></div>
          </div>
          <ul>${l.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          <a class="btn btn--ghost btn--sm" style="margin-top:1rem" href="contact.html?location=${l.id}">Sail here</a>
        </article>`).join('') : '<p class="muted">No location matches that search.</p>');
      reveal();
    };
    draw();
    search?.addEventListener('input', draw);
  }

  function renderCamps() {
    if (!hosts('camps').length) return;
    paint('camps', VW.camps().map((c) => {
      const left = c.spots - c.taken;
      const pct = Math.round((c.taken / c.spots) * 100);
      return `
      <article class="card reveal" id="camp-${c.id}">
        <div class="camp-card__head">
          <div>
            <span class="eyebrow">${esc(c.location)}</span>
            <h3 style="margin-bottom:.15rem">${esc(c.name)}</h3>
            <p class="muted" style="margin:0;font-size:.9rem">${esc(c.dates)} · ${c.nights} nights · ages ${esc(c.ages)}</p>
          </div>
          <div style="text-align:right;white-space:nowrap">
            <div class="camp-card__price">${money(c.price)}</div>
            <span class="muted" style="font-size:.8rem">${esc(c.priceNote || 'per person')}</span>
          </div>
        </div>
        <p style="margin-top:.9rem;font-size:.95rem">${esc(c.summary)}</p>
        <p class="muted" style="font-size:.88rem;margin:0">Boats: <b>${esc(c.boats)}</b></p>
        <ul class="checklist" style="margin-top:.9rem">${c.includes.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
        <div class="meter" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <p class="muted" style="font-size:.83rem">${left > 0 ? `${left} of ${c.spots} places left` : 'Fully booked — join the waiting list'}</p>
        <a class="btn ${left > 0 ? 'btn--primary' : 'btn--ghost'} btn--block" style="margin-top:.6rem" href="contact.html?camp=${c.id}">
          ${left > 0 ? 'Reserve a place' : 'Join waiting list'}</a>
      </article>`;
    }).join(''));
    reveal();
  }

  function renderReviews() {
    if (!hosts('reviews').length) return;
    paint('reviews', VW_DEFAULTS.reviews.map((r) => `
      <figure class="quote reveal" style="margin:0">
        <div class="stars" aria-label="${r.stars} out of 5">${'★'.repeat(r.stars)}</div>
        <p>“${esc(r.text)}”</p>
        <footer>— ${esc(r.name)} · ${esc(r.course)}</footer>
      </figure>`).join(''));
    reveal();
  }

  function renderFaq() {
    if (!hosts('faq').length) return;
    paint('faq', VW_DEFAULTS.faq.map((f) => `
      <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join(''));
  }

  /* --------------------------------------------------------- calculator -- */

  function calculator() {
    const form = $('#calc');
    if (!form) return;
    const boatSel = $('#calc-boat', form);
    boatSel.innerHTML = VW.boats().map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('');
    boatSel.value = 'dinghy420';

    const out = $('#calc-out');
    const daysField = $('#calc-days', form).closest('.field');

    const run = () => {
      const packageId = $('#calc-package', form).value;
      const isCourse = packageId === 'full';
      daysField.style.opacity = isCourse ? '.45' : '1';
      $('#calc-days', form).disabled = isCourse;

      const q = VW.quote({
        packageId,
        boatId: boatSel.value,
        days: Number($('#calc-days', form).value),
        people: Number($('#calc-people', form).value)
      });
      // Full courses have a fixed length — show it rather than the stale value.
      if (isCourse) $('#calc-days', form).value = q.days;

      out.innerHTML = `
        <div class="card card--flat" style="background:var(--surface-2)">
          <span class="eyebrow">Your estimate</span>
          <div class="price" style="margin-top:.2rem">${money(q.total)}</div>
          <p class="muted" style="font-size:.86rem">${q.people} ${q.people > 1 ? 'people' : 'person'} · ${q.days} day${q.days > 1 ? 's' : ''} · ${esc(q.boat.name)}</p>
          <table style="min-width:0;margin-top:.5rem">
            <tbody>${q.lines.filter((l) => !l.replace).map((l) => `
              <tr><td style="padding:.4rem 0;border:0">${esc(l.label)}</td>
                  <td class="num" style="padding:.4rem 0;border:0">${l.amount < 0 ? '−' : ''}${money(Math.abs(l.amount))}</td></tr>`).join('')}
              <tr><td style="padding:.5rem 0;border-top:1px solid var(--line)"><b>Total</b></td>
                  <td class="num" style="padding:.5rem 0;border-top:1px solid var(--line)"><b>${money(q.total)}</b></td></tr>
            </tbody>
          </table>
          <a class="btn btn--primary btn--block" style="margin-top:1rem"
             href="contact.html?package=${packageId}&boat=${q.boat.id}&days=${q.days}&people=${q.people}">Request these dates</a>
          <p class="muted" style="font-size:.78rem;margin:.7rem 0 0">Estimate only — accommodation, travel and insurance are not included. We confirm the final price by email before you pay anything.</p>
        </div>`;
    };

    form.addEventListener('input', run);
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    run();
  }

  /* --------------------------------------------------------- contact ----- */

  function contactForm() {
    const form = $('#contact-form');
    if (!form) return;

    // Fill the selects from the catalogue.
    const boatSel = $('#f-boat', form);
    if (boatSel) boatSel.insertAdjacentHTML('beforeend',
      VW.boats().map((b) => `<option value="${b.id}">${esc(b.name)} — ${money(b.day)}/day</option>`).join(''));
    const locSel = $('#f-location', form);
    if (locSel) locSel.insertAdjacentHTML('beforeend',
      VW.locations().map((l) => `<option value="${l.id}">${l.flag} ${esc(l.city)}, ${esc(l.country)}</option>`).join(''));
    const campSel = $('#f-camp', form);
    if (campSel) campSel.insertAdjacentHTML('beforeend',
      VW.camps().map((c) => `<option value="${c.id}">${esc(c.name)} — ${esc(c.dates)}</option>`).join(''));

    // Prefill from the link that brought them here
    // (?package=full&boat=…&camp=…&location=…).
    const setIf = (sel, val) => { const el = $(sel, form); if (el && val && [...el.options].some((o) => o.value === val)) el.value = val; };
    const applyParams = () => {
      const q = params();
      if (q.get('camp')) { setIf('#f-topic', 'Camp'); setIf('#f-camp', q.get('camp')); }
      if (q.get('package')) setIf('#f-topic', { taster: 'Taster Day', full: 'Full Training', private: 'Private Coaching' }[q.get('package')] || 'Full Training');
      setIf('#f-boat', q.get('boat'));
      setIf('#f-location', q.get('location'));
      if (q.get('people')) $('#f-people', form).value = q.get('people');
      if (q.get('days')) { const d = $('#f-days', form); if (d) d.value = q.get('days'); }
      showCamp();
    };
    window.VW_applyContactParams = applyParams;

    const showCamp = () => {
      const isCamp = $('#f-topic', form).value === 'Camp';
      $('#camp-field', form).classList.toggle('hidden', !isCamp);
    };
    $('#f-topic', form).addEventListener('change', showCamp);
    applyParams();

    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let ok = true;
      const check = (name, valid) => {
        const field = $(`[name="${name}"]`, form)?.closest('.field');
        field?.classList.toggle('invalid', !valid);
        if (!valid) ok = false;
      };
      const val = (name) => $(`[name="${name}"]`, form)?.value.trim() || '';
      check('name', val('name').length >= 2);
      check('email', emailOk(val('email')));
      check('message', val('message').length >= 10);
      check('consent', $('#f-consent', form).checked);
      if (!ok) { $('.invalid input, .invalid textarea', form)?.focus(); return; }

      const payload = {
        name: val('name'),
        email: val('email'),
        phone: val('phone'),
        topic: val('topic'),
        boat: val('boat'),
        location: val('location'),
        camp: val('camp'),
        people: Number(val('people')) || 1,
        startDate: val('startDate'),
        message: val('message'),
        newsletter: $('#f-news', form).checked
      };

      VW.addMessage(payload);
      if (payload.camp) {
        VW.addCampRegistration({
          name: payload.name, email: payload.email, campId: payload.camp,
          people: payload.people, notes: payload.message
        });
      }
      if (payload.newsletter) VW.subscribe(payload.email);

      form.hidden = true;
      const done = $('#contact-done');
      done.hidden = false;
      done.querySelector('[data-name]').textContent = payload.name.split(' ')[0];
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('#contact-again')?.addEventListener('click', () => {
      form.reset(); form.hidden = false; $('#contact-done').hidden = true;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function newsletter() {
    $$('[data-newsletter]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = $('input[type="email"]', form);
        if (!input.value.trim()) return;
        VW.subscribe(input.value);
        input.value = '';
        toast('Thanks — you are on the list. Watch out for course dates.');
      });
    });
  }

  /* ------------------------------------------------------------- init ---- */

  document.addEventListener('DOMContentLoaded', () => {
    theme(); nav(); announcement(); contactDetails(); tabs();
    renderPackages(); renderBoats(); renderBoatTable(); renderLocations();
    renderCamps(); renderReviews(); renderFaq();
    calculator(); contactForm(); newsletter(); reveal();
  });
})();
