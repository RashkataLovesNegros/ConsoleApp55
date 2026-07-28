/* VW Sailing — admin panel.
   Reads and writes the same localStorage store the public site uses. The login
   is a convenience gate for a demo, not real security: everything lives in the
   browser, so put this behind a real server login before using it for real. */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = (n) => '€' + Number(n || 0).toLocaleString('en-GB');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const fmtWhen = (iso) => {
    if (!iso) return '—';
    const diff = (Date.now() - new Date(iso)) / 86400000;
    if (diff < 1) return 'Today';
    if (diff < 2) return 'Yesterday';
    if (diff < 7) return `${Math.floor(diff)} days ago`;
    return fmtDate(iso);
  };

  function toast(text) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3000);
  }

  const boatName = (id) => VW.boat(id)?.name || '—';
  const locName = (id) => { const l = VW.location(id); return l ? `${l.city}, ${l.country}` : '—'; };
  const campName = (id) => VW.camp(id)?.name || '—';
  const pkgName = (id) => ({ taster: 'Taster Day', full: 'Full Training', private: 'Private Coaching' }[id] || id || '—');

  const empty = (icon, text) => `<div class="empty"><span>${icon}</span>${esc(text)}</div>`;

  /* --------------------------------------------------------------- theme */
  const savedTheme = localStorage.getItem('vw-theme');
  document.documentElement.dataset.theme = savedTheme
    || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  /* --------------------------------------------------------------- login */

  function showApp() {
    $('#login').hidden = true;
    $('#app').hidden = false;
    render();
  }

  function initLogin() {
    const form = $('#login-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const pass = $('#login-pass').value;
      if (VW.login(pass)) { showApp(); }
      else { $('#login-error').style.display = 'block'; $('#login-pass').select(); }
    });
    if (VW.isLoggedIn()) showApp();
  }

  /* ------------------------------------------------------------ routing */

  let view = 'dashboard';

  function initNav() {
    $$('.admin-nav button').forEach((btn) => {
      btn.addEventListener('click', () => { view = btn.dataset.view; render(); });
    });
    $('#logout').addEventListener('click', () => { VW.logout(); location.reload(); });
    $('#theme-toggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('vw-theme', next);
    });
  }

  function render() {
    const s = VW.get();
    $$('.admin-nav button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.view === view)));
    const unread = s.messages.filter((m) => m.status === 'new').length;
    const badge = $('.admin-nav [data-view="messages"] .count');
    badge.textContent = unread;
    badge.classList.toggle('hidden', unread === 0);

    ({
      dashboard: viewDashboard,
      messages: viewMessages,
      bookings: viewBookings,
      camps: viewCamps,
      subscribers: viewSubscribers,
      pricing: viewPricing,
      settings: viewSettings
    })[view]();
  }

  const setHead = (title, sub, actions = '') => {
    $('#admin-head').innerHTML = `
      <div><h1>${esc(title)}</h1><p class="muted" style="margin:0">${esc(sub)}</p></div>
      <div class="row-actions">${actions}</div>`;
  };

  /* ----------------------------------------------------------- dashboard */

  function viewDashboard() {
    const s = VW.get();
    const newMsgs = s.messages.filter((m) => m.status === 'new').length;
    const pending = s.bookings.filter((b) => b.status === 'pending').length;
    const confirmedRevenue = s.bookings.filter((b) => b.status === 'confirmed').reduce((a, b) => a + (b.total || 0), 0);
    const pipeline = s.bookings.filter((b) => b.status === 'pending').reduce((a, b) => a + (b.total || 0), 0);
    const campRevenue = s.campRegistrations.filter((r) => r.status === 'confirmed')
      .reduce((a, r) => a + (VW.camp(r.campId)?.price || 0) * (VW.camp(r.campId)?.priceNote ? 1 : r.people), 0);

    // Bookings per boat, for the little bar chart.
    const perBoat = {};
    s.bookings.forEach((b) => { perBoat[b.boat] = (perBoat[b.boat] || 0) + 1; });
    const max = Math.max(1, ...Object.values(perBoat));

    const upcoming = s.bookings
      .filter((b) => b.startDate && b.status !== 'cancelled')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 5);

    setHead('Dashboard', new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      `<button class="btn btn--ghost btn--sm" id="go-site">View website ↗</button>`);

    $('#admin-body').innerHTML = `
      <div class="grid grid--4" style="margin-bottom:1.5rem">
        <div class="stat"><b>${newMsgs}</b><span>New messages</span></div>
        <div class="stat"><b>${pending}</b><span>Bookings to confirm</span></div>
        <div class="stat up"><b>${money(confirmedRevenue + campRevenue)}</b><span>Confirmed revenue</span></div>
        <div class="stat"><b>${money(pipeline)}</b><span>In the pipeline</span></div>
      </div>

      <div class="grid grid--2">
        <section class="card">
          <h3>Latest enquiries</h3>
          ${s.messages.length ? `<div class="table-wrap" style="border:0"><table style="min-width:0">
            <tbody>${s.messages.slice(0, 5).map((m) => `
              <tr><td>
                  <b>${esc(m.name)}</b> ${m.status === 'new' ? '<span class="pill pill--new">New</span>' : ''}
                  <br><span class="muted" style="font-size:.85rem">${esc(m.topic || 'General')} · ${fmtWhen(m.created)}</span>
                </td>
                <td class="num"><button class="link-btn" data-open-msg="${m.id}">Open</button></td></tr>`).join('')}
            </tbody></table></div>` : empty('📭', 'No enquiries yet.')}
        </section>

        <section class="card">
          <h3>Upcoming courses</h3>
          ${upcoming.length ? `<div class="table-wrap" style="border:0"><table style="min-width:0">
            <tbody>${upcoming.map((b) => `
              <tr><td><b>${esc(b.name)}</b><br><span class="muted" style="font-size:.85rem">${esc(pkgName(b.packageId))} · ${esc(boatName(b.boat))}</span></td>
                  <td class="num">${fmtDate(b.startDate)}<br><span class="pill pill--${b.status}">${b.status}</span></td></tr>`).join('')}
            </tbody></table></div>` : empty('🗓', 'Nothing scheduled yet.')}
        </section>

        <section class="card">
          <h3>Bookings by boat</h3>
          ${Object.keys(perBoat).length ? `<div class="bar-chart">${Object.entries(perBoat).sort((a, b) => b[1] - a[1]).map(([bid, n]) => `
            <div class="bar-chart__row">
              <span>${esc(boatName(bid))}</span>
              <div class="bar-chart__bar"><span style="width:${(n / max) * 100}%"></span></div>
              <span class="num">${n}</span>
            </div>`).join('')}</div>` : empty('⛵', 'No bookings yet.')}
        </section>

        <section class="card">
          <h3>Camp occupancy</h3>
          <div class="bar-chart">${VW.camps().map((c) => `
            <div class="bar-chart__row">
              <span>${esc(c.name)}</span>
              <div class="bar-chart__bar"><span style="width:${Math.round((c.taken / c.spots) * 100)}%"></span></div>
              <span class="num">${c.taken}/${c.spots}</span>
            </div>`).join('')}</div>
        </section>
      </div>`;

    $('#go-site').addEventListener('click', () => window.open('index.html', '_blank'));
    $$('[data-open-msg]').forEach((b) => b.addEventListener('click', () => openMessage(b.dataset.openMsg)));
  }

  /* ------------------------------------------------------------ messages */

  let msgFilter = { q: '', status: 'all' };

  function viewMessages() {
    setHead('Messages', 'Enquiries sent through the website contact form.',
      `<button class="btn btn--ghost btn--sm" id="export-msgs">Export CSV</button>
       <button class="btn btn--ghost btn--sm" id="mark-all">Mark all read</button>`);

    $('#admin-body').innerHTML = `
      <div class="toolbar">
        <input type="search" id="msg-q" placeholder="Search name, email or text…" value="${esc(msgFilter.q)}">
        <select id="msg-status">
          ${['all', 'new', 'read', 'archived'].map((v) => `<option value="${v}" ${msgFilter.status === v ? 'selected' : ''}>${v === 'all' ? 'All statuses' : v[0].toUpperCase() + v.slice(1)}</option>`).join('')}
        </select>
      </div>
      <div id="msg-list"></div>`;

    const draw = () => {
      const list = VW.get().messages.filter((m) => {
        const okStatus = msgFilter.status === 'all' || m.status === msgFilter.status;
        const hay = `${m.name} ${m.email} ${m.message} ${m.topic}`.toLowerCase();
        return okStatus && (!msgFilter.q || hay.includes(msgFilter.q.toLowerCase()));
      });
      $('#msg-list').innerHTML = list.length ? `
        <div class="table-wrap"><table>
          <thead><tr><th>From</th><th>Topic</th><th>Interested in</th><th>Received</th><th>Status</th><th></th></tr></thead>
          <tbody>${list.map((m) => `
            <tr>
              <td><b>${esc(m.name)}</b><br><span class="muted" style="font-size:.85rem">${esc(m.email)}</span></td>
              <td>${esc(m.topic || 'General')}<br><span class="muted" style="font-size:.85rem">${m.people || 1} ${m.people > 1 ? 'people' : 'person'}</span></td>
              <td style="font-size:.88rem">${m.boat ? esc(boatName(m.boat)) : '—'}${m.camp ? '<br>' + esc(campName(m.camp)) : ''}${m.location ? `<br><span class="muted">${esc(locName(m.location))}</span>` : ''}</td>
              <td>${fmtWhen(m.created)}</td>
              <td><span class="pill pill--${m.status}">${m.status}</span></td>
              <td><div class="row-actions">
                <button class="link-btn" data-open="${m.id}">Open</button>
                <button class="link-btn" data-archive="${m.id}">${m.status === 'archived' ? 'Restore' : 'Archive'}</button>
                <button class="link-btn link-btn--danger" data-del="${m.id}">Delete</button>
              </div></td>
            </tr>`).join('')}</tbody>
        </table></div>` : empty('📭', 'Nothing matches this filter.');

      $$('[data-open]').forEach((b) => b.addEventListener('click', () => openMessage(b.dataset.open)));
      $$('[data-archive]').forEach((b) => b.addEventListener('click', () => {
        const m = VW.get().messages.find((x) => x.id === b.dataset.archive);
        VW.update('messages', m.id, { status: m.status === 'archived' ? 'read' : 'archived' });
        render();
      }));
      $$('[data-del]').forEach((b) => b.addEventListener('click', () => {
        if (confirm('Delete this message permanently?')) { VW.remove('messages', b.dataset.del); render(); }
      }));
    };
    draw();

    $('#msg-q').addEventListener('input', (e) => { msgFilter.q = e.target.value; draw(); });
    $('#msg-status').addEventListener('change', (e) => { msgFilter.status = e.target.value; draw(); });
    $('#mark-all').addEventListener('click', () => {
      VW.get().messages.filter((m) => m.status === 'new').forEach((m) => VW.update('messages', m.id, { status: 'read' }));
      render(); toast('All messages marked as read.');
    });
    $('#export-msgs').addEventListener('click', () => exportCsv('vw-messages', VW.get().messages.map((m) => ({
      received: m.created, name: m.name, email: m.email, phone: m.phone, topic: m.topic,
      boat: boatName(m.boat), camp: m.camp ? campName(m.camp) : '', location: locName(m.location),
      people: m.people, start: m.startDate, status: m.status, message: m.message
    }))));
  }

  function openMessage(msgId) {
    const m = VW.get().messages.find((x) => x.id === msgId);
    if (!m) return;
    if (m.status === 'new') VW.update('messages', m.id, { status: 'read' });

    const dlg = $('#dialog');
    dlg.innerHTML = `
      <div class="dialog-head">
        <h3>${esc(m.name)}</h3>
        <button class="icon-btn" data-close aria-label="Close">✕</button>
      </div>
      <div class="dialog-body">
        <dl class="kv">
          <dt>Email</dt><dd><a href="mailto:${esc(m.email)}">${esc(m.email)}</a></dd>
          <dt>Phone</dt><dd>${m.phone ? `<a href="tel:${esc(m.phone)}">${esc(m.phone)}</a>` : '—'}</dd>
          <dt>Topic</dt><dd>${esc(m.topic || 'General')}</dd>
          <dt>Boat</dt><dd>${m.boat ? esc(boatName(m.boat)) : '—'}</dd>
          ${m.camp ? `<dt>Camp</dt><dd>${esc(campName(m.camp))}</dd>` : ''}
          <dt>Location</dt><dd>${esc(locName(m.location))}</dd>
          <dt>People</dt><dd>${m.people || 1}</dd>
          <dt>Preferred start</dt><dd>${m.startDate ? fmtDate(m.startDate) : 'Flexible'}</dd>
          <dt>Received</dt><dd>${fmtDate(m.created)}</dd>
        </dl>
        <hr style="border:0;border-top:1px solid var(--line);margin:1.1rem 0">
        <p style="white-space:pre-wrap">${esc(m.message)}</p>
        <div class="field" style="margin-top:1.2rem">
          <label for="reply">Reply (opens your email client)</label>
          <textarea id="reply" placeholder="Hi ${esc((m.name || '').split(' ')[0])},&#10;&#10;Thanks for getting in touch…"></textarea>
        </div>
      </div>
      <div class="dialog-foot">
        <button class="btn btn--ghost btn--sm" data-close>Close</button>
        <button class="btn btn--ghost btn--sm" id="to-booking">Convert to booking</button>
        <button class="btn btn--primary btn--sm" id="send-reply">Send reply</button>
      </div>`;

    $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', () => { dlg.close(); render(); }));
    $('#send-reply', dlg).addEventListener('click', () => {
      const body = encodeURIComponent($('#reply', dlg).value || '');
      const subject = encodeURIComponent(`Re: ${m.topic || 'Your enquiry'} — VW Sailing`);
      window.location.href = `mailto:${m.email}?subject=${subject}&body=${body}`;
      VW.update('messages', m.id, { status: 'read', repliedAt: new Date().toISOString() });
      dlg.close(); render(); toast('Reply opened in your email client.');
    });
    $('#to-booking', dlg).addEventListener('click', () => {
      const packageId = m.topic === 'Full Training' ? 'full' : m.topic === 'Private Coaching' ? 'private' : 'taster';
      const q = VW.quote({ packageId, boatId: m.boat || 'dinghy420', days: packageId === 'full' ? 10 : 1, people: m.people || 1 });
      VW.addBooking({
        name: m.name, email: m.email, packageId, boat: m.boat || 'dinghy420',
        location: m.location || 'varna', days: q.days, people: m.people || 1,
        startDate: m.startDate || '', total: q.total, notes: `Created from enquiry of ${fmtDate(m.created)}.`
      });
      VW.update('messages', m.id, { status: 'read' });
      dlg.close(); view = 'bookings'; render(); toast('Booking created — check the details and confirm.');
    });
    dlg.showModal();
  }

  /* ------------------------------------------------------------ bookings */

  let bookingFilter = 'all';

  function viewBookings() {
    setHead('Bookings', 'Course reservations and their status.',
      `<button class="btn btn--ghost btn--sm" id="export-bk">Export CSV</button>
       <button class="btn btn--primary btn--sm" id="add-bk">+ New booking</button>`);

    const draw = () => {
      const list = VW.get().bookings.filter((b) => bookingFilter === 'all' || b.status === bookingFilter);
      const total = list.filter((b) => b.status !== 'cancelled').reduce((a, b) => a + (b.total || 0), 0);
      $('#admin-body').innerHTML = `
        <div class="toolbar">
          ${['all', 'pending', 'confirmed', 'cancelled'].map((f) => `
            <button class="chip" data-filter="${f}" aria-pressed="${bookingFilter === f}">${f === 'all' ? 'All' : f[0].toUpperCase() + f.slice(1)}</button>`).join('')}
          <span class="muted" style="margin-left:auto">${list.length} booking${list.length === 1 ? '' : 's'} · ${money(total)}</span>
        </div>
        ${list.length ? `<div class="table-wrap"><table>
          <thead><tr><th>Student</th><th>Course</th><th>Boat / place</th><th>Start</th><th class="num">Total</th><th>Status</th><th></th></tr></thead>
          <tbody>${list.map((b) => `
            <tr>
              <td><b>${esc(b.name)}</b><br><span class="muted" style="font-size:.85rem">${esc(b.email)}</span></td>
              <td>${esc(pkgName(b.packageId))}<br><span class="muted" style="font-size:.85rem">${b.days} d · ${b.people} pax</span></td>
              <td style="font-size:.88rem">${esc(boatName(b.boat))}<br><span class="muted">${esc(locName(b.location))}</span></td>
              <td>${fmtDate(b.startDate)}</td>
              <td class="num">${money(b.total)}</td>
              <td><span class="pill pill--${b.status}">${b.status}</span></td>
              <td><div class="row-actions">
                ${b.status !== 'confirmed' ? `<button class="link-btn" data-confirm="${b.id}">Confirm</button>` : ''}
                ${b.status !== 'cancelled' ? `<button class="link-btn" data-cancel="${b.id}">Cancel</button>` : `<button class="link-btn" data-repending="${b.id}">Reopen</button>`}
                <button class="link-btn" data-edit="${b.id}">Edit</button>
                <button class="link-btn link-btn--danger" data-delbk="${b.id}">Delete</button>
              </div></td>
            </tr>`).join('')}</tbody></table></div>` : empty('🧭', 'No bookings in this view.')}`;

      $$('[data-filter]').forEach((b) => b.addEventListener('click', () => { bookingFilter = b.dataset.filter; draw(); }));
      $$('[data-confirm]').forEach((b) => b.addEventListener('click', () => { VW.update('bookings', b.dataset.confirm, { status: 'confirmed' }); draw(); toast('Booking confirmed.'); }));
      $$('[data-cancel]').forEach((b) => b.addEventListener('click', () => { VW.update('bookings', b.dataset.cancel, { status: 'cancelled' }); draw(); }));
      $$('[data-repending]').forEach((b) => b.addEventListener('click', () => { VW.update('bookings', b.dataset.repending, { status: 'pending' }); draw(); }));
      $$('[data-edit]').forEach((b) => b.addEventListener('click', () => bookingDialog(b.dataset.edit, draw)));
      $$('[data-delbk]').forEach((b) => b.addEventListener('click', () => {
        if (confirm('Delete this booking?')) { VW.remove('bookings', b.dataset.delbk); draw(); }
      }));
    };
    draw();

    $('#add-bk').addEventListener('click', () => bookingDialog(null, draw));
    $('#export-bk').addEventListener('click', () => exportCsv('vw-bookings', VW.get().bookings.map((b) => ({
      created: b.created, name: b.name, email: b.email, course: pkgName(b.packageId), boat: boatName(b.boat),
      location: locName(b.location), days: b.days, people: b.people, start: b.startDate, total: b.total, status: b.status, notes: b.notes
    }))));
  }

  function bookingDialog(bookingId, after) {
    const b = bookingId ? VW.get().bookings.find((x) => x.id === bookingId) : null;
    const dlg = $('#dialog');
    dlg.innerHTML = `
      <form method="dialog" id="bk-form">
        <div class="dialog-head">
          <h3>${b ? 'Edit booking' : 'New booking'}</h3>
          <button type="button" class="icon-btn" data-close aria-label="Close">✕</button>
        </div>
        <div class="dialog-body">
          <div class="field-row">
            <div class="field"><label for="bk-name">Student name</label><input id="bk-name" value="${esc(b?.name || '')}" required></div>
            <div class="field"><label for="bk-email">Email</label><input id="bk-email" type="email" value="${esc(b?.email || '')}" required></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="bk-package">Course</label><select id="bk-package">
              ${['taster', 'full', 'private'].map((p) => `<option value="${p}" ${b?.packageId === p ? 'selected' : ''}>${pkgName(p)}</option>`).join('')}
            </select></div>
            <div class="field"><label for="bk-boat">Boat</label><select id="bk-boat">
              ${VW.boats().map((x) => `<option value="${x.id}" ${b?.boat === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
            </select></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="bk-loc">Location</label><select id="bk-loc">
              ${VW.locations().map((l) => `<option value="${l.id}" ${b?.location === l.id ? 'selected' : ''}>${esc(l.city)}, ${esc(l.country)}</option>`).join('')}
            </select></div>
            <div class="field"><label for="bk-start">Start date</label><input id="bk-start" type="date" value="${esc(b?.startDate || '')}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="bk-days">Days</label><input id="bk-days" type="number" min="1" max="30" value="${b?.days || 1}"></div>
            <div class="field"><label for="bk-people">People</label><input id="bk-people" type="number" min="1" max="12" value="${b?.people || 1}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="bk-total">Total (€) <span class="muted" style="font-weight:400">— auto-quoted</span></label><input id="bk-total" type="number" min="0" value="${b?.total || 0}"></div>
            <div class="field"><label for="bk-status">Status</label><select id="bk-status">
              ${['pending', 'confirmed', 'cancelled'].map((s) => `<option value="${s}" ${b?.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select></div>
          </div>
          <div class="field"><label for="bk-notes">Internal notes</label><textarea id="bk-notes" style="min-height:80px">${esc(b?.notes || '')}</textarea></div>
        </div>
        <div class="dialog-foot">
          <button type="button" class="btn btn--ghost btn--sm" data-close>Cancel</button>
          <button type="button" class="btn btn--ghost btn--sm" id="bk-requote">Re-quote</button>
          <button type="submit" class="btn btn--primary btn--sm">${b ? 'Save changes' : 'Create booking'}</button>
        </div>
      </form>`;

    const requote = () => {
      const q = VW.quote({
        packageId: $('#bk-package', dlg).value, boatId: $('#bk-boat', dlg).value,
        days: Number($('#bk-days', dlg).value), people: Number($('#bk-people', dlg).value)
      });
      $('#bk-total', dlg).value = q.total;
      $('#bk-days', dlg).value = q.days;
    };
    $('#bk-requote', dlg).addEventListener('click', requote);
    if (!b) requote();

    $$('[data-close]', dlg).forEach((x) => x.addEventListener('click', () => dlg.close()));
    $('#bk-form', dlg).addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        name: $('#bk-name', dlg).value.trim(), email: $('#bk-email', dlg).value.trim(),
        packageId: $('#bk-package', dlg).value, boat: $('#bk-boat', dlg).value,
        location: $('#bk-loc', dlg).value, startDate: $('#bk-start', dlg).value,
        days: Number($('#bk-days', dlg).value), people: Number($('#bk-people', dlg).value),
        total: Number($('#bk-total', dlg).value), status: $('#bk-status', dlg).value,
        notes: $('#bk-notes', dlg).value.trim()
      };
      if (!data.name || !data.email) return;
      if (b) VW.update('bookings', b.id, data); else VW.addBooking(data);
      dlg.close(); after(); toast(b ? 'Booking updated.' : 'Booking created.');
    });
    dlg.showModal();
  }

  /* --------------------------------------------------------------- camps */

  function viewCamps() {
    setHead('Camps', 'Registrations and remaining places for each camp.',
      `<button class="btn btn--ghost btn--sm" id="export-camps">Export CSV</button>`);

    const regs = VW.get().campRegistrations;
    $('#admin-body').innerHTML = `
      <div class="grid grid--3" style="margin-bottom:1.75rem">
        ${VW.camps().map((c) => {
          const signedUp = regs.filter((r) => r.campId === c.id && r.status !== 'cancelled')
            .reduce((a, r) => a + (r.people || 1), 0);
          const pct = Math.min(100, Math.round((c.taken / c.spots) * 100));
          return `<div class="card">
            <span class="eyebrow">${esc(c.location)}</span>
            <h3 style="margin-bottom:.1rem">${esc(c.name)}</h3>
            <p class="muted" style="font-size:.85rem;margin:0">${esc(c.dates)}</p>
            <div class="meter"><span style="width:${pct}%"></span></div>
            <p class="muted" style="font-size:.85rem;margin:0">${c.taken}/${c.spots} places · ${signedUp} signed up here · ${money(c.price)} ${esc(c.priceNote || 'pp')}</p>
          </div>`;
        }).join('')}
      </div>

      <h3>Registrations</h3>
      ${regs.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Camp</th><th class="num">People</th><th>Registered</th><th>Status</th><th></th></tr></thead>
        <tbody>${regs.map((r) => `
          <tr>
            <td><b>${esc(r.name)}</b><br><span class="muted" style="font-size:.85rem">${esc(r.email)}</span></td>
            <td>${esc(campName(r.campId))}${r.notes ? `<br><span class="muted" style="font-size:.82rem">${esc(r.notes.slice(0, 60))}${r.notes.length > 60 ? '…' : ''}</span>` : ''}</td>
            <td class="num">${r.people || 1}</td>
            <td>${fmtWhen(r.created)}</td>
            <td><span class="pill pill--${r.status}">${r.status}</span></td>
            <td><div class="row-actions">
              ${r.status !== 'confirmed' ? `<button class="link-btn" data-cconfirm="${r.id}">Confirm</button>` : ''}
              <button class="link-btn" data-cmail="${r.id}">Email</button>
              <button class="link-btn link-btn--danger" data-cdel="${r.id}">Delete</button>
            </div></td>
          </tr>`).join('')}</tbody></table></div>` : empty('🏕', 'No camp registrations yet.')}`;

    $$('[data-cconfirm]').forEach((b) => b.addEventListener('click', () => { VW.update('campRegistrations', b.dataset.cconfirm, { status: 'confirmed' }); render(); toast('Registration confirmed.'); }));
    $$('[data-cmail]').forEach((b) => b.addEventListener('click', () => {
      const r = regs.find((x) => x.id === b.dataset.cmail);
      window.location.href = `mailto:${r.email}?subject=${encodeURIComponent(campName(r.campId) + ' — VW Sailing')}`;
    }));
    $$('[data-cdel]').forEach((b) => b.addEventListener('click', () => {
      if (confirm('Delete this registration?')) { VW.remove('campRegistrations', b.dataset.cdel); render(); }
    }));
    $('#export-camps').addEventListener('click', () => exportCsv('vw-camp-registrations', regs.map((r) => ({
      registered: r.created, name: r.name, email: r.email, camp: campName(r.campId), people: r.people, status: r.status, notes: r.notes
    }))));
  }

  /* --------------------------------------------------------- subscribers */

  function viewSubscribers() {
    const subs = VW.get().subscribers;
    setHead('Mailing list', `${subs.length} ${subs.length === 1 ? 'person' : 'people'} waiting for course dates.`,
      `<button class="btn btn--ghost btn--sm" id="export-subs">Export CSV</button>
       <button class="btn btn--ghost btn--sm" id="mail-all">Email everyone</button>`);

    $('#admin-body').innerHTML = subs.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Email</th><th>Subscribed</th><th></th></tr></thead>
      <tbody>${subs.map((s) => `
        <tr><td>${esc(s.email)}</td><td>${fmtWhen(s.created)}</td>
            <td><button class="link-btn link-btn--danger" data-unsub="${s.id}">Remove</button></td></tr>`).join('')}
      </tbody></table></div>` : empty('✉️', 'Nobody has subscribed yet.');

    $$('[data-unsub]').forEach((b) => b.addEventListener('click', () => { VW.remove('subscribers', b.dataset.unsub); render(); }));
    $('#export-subs').addEventListener('click', () => exportCsv('vw-subscribers', subs));
    $('#mail-all').addEventListener('click', () => {
      if (!subs.length) return;
      window.location.href = `mailto:?bcc=${subs.map((s) => s.email).join(',')}&subject=${encodeURIComponent('News from VW Sailing')}`;
    });
  }

  /* ------------------------------------------------------------- pricing */

  function viewPricing() {
    const s = VW.settings();
    setHead('Pricing', 'These numbers drive the whole website — the pricing page, the calculator and every quote.',
      `<button class="btn btn--ghost btn--sm" id="reset-prices">Reset to defaults</button>`);

    $('#admin-body').innerHTML = `
      <div class="grid grid--2" style="margin-bottom:1.5rem">
        <div class="card">
          <h3>Headline prices</h3>
          <div class="field-row">
            <div class="field"><label for="p-day">Day rate (€ per person)</label><input id="p-day" type="number" min="0" value="${s.dayRate}"></div>
            <div class="field"><label for="p-full">Full training (€)</label><input id="p-full" type="number" min="0" value="${s.fullCourse}"></div>
          </div>
          <button class="btn btn--primary btn--sm" id="save-head">Save headline prices</button>
          <p class="muted" style="font-size:.83rem;margin:.8rem 0 0">Applied to the standard 420 / 470 double-hander and shown on the home and pricing pages.</p>
        </div>
        <div class="card">
          <h3>Site announcement</h3>
          <div class="field"><label for="p-ann">Banner text</label><input id="p-ann" value="${esc(s.announcement)}"></div>
          <label class="check"><input type="checkbox" id="p-ann-on" ${s.announcementOn ? 'checked' : ''}> Show the banner at the top of every page</label>
          <button class="btn btn--primary btn--sm" style="margin-top:1rem" id="save-ann">Save announcement</button>
        </div>
      </div>

      <div class="card">
        <h3>Per-boat pricing</h3>
        <p class="muted" style="font-size:.9rem">Edit a value and press Save. Changes appear on the boats and pricing pages immediately.</p>
        <div class="table-wrap"><table>
          <thead><tr><th>Boat</th><th>Level</th><th class="num">€ / day</th><th class="num">Full course €</th><th></th></tr></thead>
          <tbody>${VW.boats().map((b) => `
            <tr>
              <td><b>${esc(b.name)}</b><br><span class="muted" style="font-size:.85rem">${esc(b.class)}</span></td>
              <td style="font-size:.88rem">${esc(b.level)}</td>
              <td class="num"><input type="number" min="0" style="width:100px;text-align:right" data-day="${b.id}" value="${b.day}"></td>
              <td class="num"><input type="number" min="0" style="width:110px;text-align:right" data-course="${b.id}" value="${b.course}"></td>
              <td><button class="link-btn" data-saveboat="${b.id}">Save</button></td>
            </tr>`).join('')}</tbody>
        </table></div>
      </div>`;

    $('#save-head').addEventListener('click', () => {
      VW.saveSettings({ dayRate: Number($('#p-day').value), fullCourse: Number($('#p-full').value) });
      toast('Headline prices saved.');
    });
    $('#save-ann').addEventListener('click', () => {
      VW.saveSettings({ announcement: $('#p-ann').value.trim(), announcementOn: $('#p-ann-on').checked });
      toast('Announcement saved.');
    });
    $$('[data-saveboat]').forEach((btn) => btn.addEventListener('click', () => {
      const bid = btn.dataset.saveboat;
      VW.setBoatPrice(bid, $(`[data-day="${bid}"]`).value, $(`[data-course="${bid}"]`).value);
      toast(`${boatName(bid)} pricing saved.`);
    }));
    $('#reset-prices').addEventListener('click', () => {
      if (!confirm('Reset every boat price back to the published defaults?')) return;
      VW.resetBoatPrices(); render(); toast('Boat prices reset.');
    });
  }

  /* ------------------------------------------------------------ settings */

  function viewSettings() {
    const s = VW.settings();
    setHead('Settings', 'School details, admin access and your data.');

    $('#admin-body').innerHTML = `
      <div class="grid grid--2">
        <div class="card">
          <h3>School details</h3>
          <div class="field"><label for="s-name">School name</label><input id="s-name" value="${esc(s.schoolName)}"></div>
          <div class="field"><label for="s-tag">Tagline</label><input id="s-tag" value="${esc(s.tagline)}"></div>
          <div class="field-row">
            <div class="field"><label for="s-email">Contact email</label><input id="s-email" type="email" value="${esc(s.email)}"></div>
            <div class="field"><label for="s-phone">Phone</label><input id="s-phone" value="${esc(s.phone)}"></div>
          </div>
          <div class="field"><label for="s-city">Home base</label><input id="s-city" value="${esc(s.baseCity)}"></div>
          <button class="btn btn--primary btn--sm" id="save-school">Save details</button>
        </div>

        <div class="card">
          <h3>Admin password</h3>
          <div class="field"><label for="s-pass">New password</label><input id="s-pass" type="password" placeholder="At least 6 characters"></div>
          <div class="field"><label for="s-pass2">Repeat password</label><input id="s-pass2" type="password"></div>
          <button class="btn btn--primary btn--sm" id="save-pass">Change password</button>
          <div class="notice notice--warn" style="margin-top:1.2rem;font-size:.85rem">
            This panel stores everything in your browser and checks the password in JavaScript.
            It is fine for a demo, but move authentication and data to a server before using it for real customers.
          </div>
        </div>

        <div class="card">
          <h3>Backup &amp; restore</h3>
          <p class="muted" style="font-size:.9rem">Messages, bookings and registrations live in this browser only. Export regularly, or you will lose them when the browser data is cleared.</p>
          <div class="row-actions">
            <button class="btn btn--ghost btn--sm" id="export-json">Download backup (JSON)</button>
            <button class="btn btn--ghost btn--sm" id="import-json">Restore from backup</button>
            <input type="file" id="import-file" accept="application/json" class="hidden">
          </div>
        </div>

        <div class="card">
          <h3>Danger zone</h3>
          <p class="muted" style="font-size:.9rem">Wipes every message, booking, registration and price override, and puts the demo content back.</p>
          <button class="btn btn--danger btn--sm" id="reset-all">Reset all data</button>
        </div>
      </div>`;

    $('#save-school').addEventListener('click', () => {
      VW.saveSettings({
        schoolName: $('#s-name').value.trim(), tagline: $('#s-tag').value.trim(),
        email: $('#s-email').value.trim(), phone: $('#s-phone').value.trim(), baseCity: $('#s-city').value.trim()
      });
      toast('School details saved.');
    });
    $('#save-pass').addEventListener('click', () => {
      const a = $('#s-pass').value, b = $('#s-pass2').value;
      if (a.length < 6) return toast('Use at least 6 characters.');
      if (a !== b) return toast('The two passwords do not match.');
      VW.saveSettings({ adminPassword: a });
      $('#s-pass').value = $('#s-pass2').value = '';
      toast('Password changed.');
    });
    $('#export-json').addEventListener('click', () => {
      download(`vw-sailing-backup-${new Date().toISOString().slice(0, 10)}.json`, VW.exportAll(), 'application/json');
    });
    $('#import-json').addEventListener('click', () => $('#import-file').click());
    $('#import-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { VW.importAll(reader.result); render(); toast('Backup restored.'); }
        catch (err) { toast('That file is not a valid VW backup.'); }
      };
      reader.readAsText(file);
    });
    $('#reset-all').addEventListener('click', () => {
      if (!confirm('Delete all data and restore the demo content? This cannot be undone.')) return;
      VW.resetAll(); render(); toast('All data reset.');
    });
  }

  /* --------------------------------------------------------------- utils */

  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv(name, rows) {
    if (!rows.length) return toast('Nothing to export.');
    const cols = Object.keys(rows[0]);
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
    download(`${name}-${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + csv, 'text/csv;charset=utf-8');
  }

  document.addEventListener('DOMContentLoaded', () => { initLogin(); initNav(); });
})();
