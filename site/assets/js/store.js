/* VW Sailing — tiny localStorage-backed store shared by the public site and
   the admin panel. There is no server in this project: enquiries, bookings and
   camp registrations are saved in the visitor's browser so the whole thing can
   be demoed by opening index.html. Swap the read/write functions for fetch()
   calls when a backend exists. */

const VW = (() => {
  const KEY = 'vw-sailing-v1';

  const clone = (v) => JSON.parse(JSON.stringify(v));

  const blank = () => ({
    settings: clone(VW_DEFAULTS.settings),
    boatPrices: {},          // { boatId: { day, course } } — overrides defaults
    messages: [],
    bookings: [],
    campRegistrations: [],
    subscribers: [],
    session: null
  });

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return seed();
      const parsed = JSON.parse(raw);
      const base = blank();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
    } catch (err) {
      console.warn('VW store: could not read saved data, starting fresh.', err);
      return blank();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('VW store: could not save.', err);
    }
    return state;
  }

  /* A little demo content so the admin panel is not empty on first open. */
  function seed() {
    const s = blank();
    const day = 86400000;
    const ago = (d) => new Date(Date.now() - d * day).toISOString();
    s.messages = [
      { id: id(), name: 'Nikolay Georgiev', email: 'niki.g@example.com', phone: '+359 88 123 4567',
        topic: 'Full Training', boat: 'dinghy420', location: 'varna', people: 1, startDate: '',
        message: 'Hi! I am 34, complete beginner, and I would like to do the full 10-day course in June. Are weekends possible or is it consecutive days only?',
        created: ago(1), status: 'new', source: 'contact' },
      { id: id(), name: 'Maria Ivanova', email: 'maria.iv@example.com', phone: '',
        topic: 'Camp', boat: '', location: 'lefkada', people: 2, startDate: '',
        message: 'Asking for my two kids (9 and 12) for the junior camp in July. Do you handle the flights or just the camp?',
        created: ago(3), status: 'read', source: 'contact' },
      { id: id(), name: 'Tom Whitaker', email: 't.whitaker@example.co.uk', phone: '+44 7700 900123',
        topic: 'Corporate day', boat: 'keelboat', location: 'split', people: 8, startDate: '',
        message: 'We are a team of 8 looking for a keelboat team day in Split in September. Could you send a quote?',
        created: ago(6), status: 'read', source: 'contact' }
    ];
    s.bookings = [
      { id: id(), name: 'Elena Koleva', email: 'elena.k@example.com', packageId: 'full', boat: 'dinghy420',
        location: 'varna', days: 10, people: 1, startDate: isoIn(21), total: 500, status: 'confirmed', created: ago(9), notes: '' },
      { id: id(), name: 'Marco Bianchi', email: 'marco.b@example.com', packageId: 'taster', boat: 'catamaran',
        location: 'palma', days: 2, people: 2, startDate: isoIn(12), total: 360, status: 'pending', created: ago(2), notes: 'Asked about wetsuit sizes.' },
      { id: id(), name: 'Sofia Dimitrova', email: 'sofia.d@example.com', packageId: 'full', boat: 'keelboat',
        location: 'split', days: 10, people: 1, startDate: isoIn(45), total: 790, status: 'pending', created: ago(4), notes: '' }
    ];
    s.campRegistrations = [
      { id: id(), name: 'Maria Ivanova', email: 'maria.iv@example.com', campId: 'junior', people: 2, created: ago(3), status: 'pending', notes: 'Two children, 9 and 12.' },
      { id: id(), name: 'Alex Petrov', email: 'a.petrov@example.com', campId: 'family', people: 4, created: ago(8), status: 'confirmed', notes: '' }
    ];
    s.subscribers = [
      { id: id(), email: 'sailor.jane@example.com', created: ago(5) },
      { id: id(), email: 'kris.n@example.com', created: ago(11) }
    ];
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }

  function id() { return 'x' + Math.random().toString(36).slice(2, 10); }
  function isoIn(days) { return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10); }

  /* ------------------------------------------------------------- getters */

  const get = () => state;
  const settings = () => state.settings;

  /** Boats with any admin price overrides applied. */
  function boats() {
    return VW_DEFAULTS.boats.map((b) => ({ ...b, ...(state.boatPrices[b.id] || {}) }));
  }
  const boat = (bid) => boats().find((b) => b.id === bid);
  const locations = () => VW_DEFAULTS.locations;
  const location = (lid) => VW_DEFAULTS.locations.find((l) => l.id === lid);
  const camps = () => VW_DEFAULTS.camps;
  const camp = (cid) => VW_DEFAULTS.camps.find((c) => c.id === cid);

  /** Packages with the live day-rate / full-course price patched in. */
  function packages() {
    return VW_DEFAULTS.packages.map((p) => ({
      ...p,
      price: p.priceKey ? state.settings[p.priceKey] : p.price
    }));
  }

  /* ------------------------------------------------------------- writers */

  function addMessage(msg) {
    const rec = { id: id(), created: new Date().toISOString(), status: 'new', source: 'contact', ...msg };
    state.messages.unshift(rec);
    save();
    return rec;
  }

  function addBooking(bk) {
    const rec = { id: id(), created: new Date().toISOString(), status: 'pending', ...bk };
    state.bookings.unshift(rec);
    save();
    return rec;
  }

  function addCampRegistration(reg) {
    const rec = { id: id(), created: new Date().toISOString(), status: 'pending', ...reg };
    state.campRegistrations.unshift(rec);
    save();
    return rec;
  }

  function subscribe(email) {
    email = String(email || '').trim().toLowerCase();
    if (!email) return null;
    if (state.subscribers.some((s) => s.email === email)) return null;
    const rec = { id: id(), email, created: new Date().toISOString() };
    state.subscribers.unshift(rec);
    save();
    return rec;
  }

  function update(collection, recordId, patch) {
    const list = state[collection] || [];
    const rec = list.find((r) => r.id === recordId);
    if (!rec) return null;
    Object.assign(rec, patch);
    save();
    return rec;
  }

  function remove(collection, recordId) {
    state[collection] = (state[collection] || []).filter((r) => r.id !== recordId);
    save();
  }

  function saveSettings(patch) {
    Object.assign(state.settings, patch);
    save();
    return state.settings;
  }

  function setBoatPrice(boatId, day, course) {
    state.boatPrices[boatId] = { day: Number(day), course: Number(course) };
    save();
  }

  function resetBoatPrices() { state.boatPrices = {}; save(); }

  function exportAll() { return JSON.stringify(state, null, 2); }

  function importAll(json) {
    const parsed = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Not a VW backup file.');
    state = { ...blank(), ...parsed, settings: { ...blank().settings, ...(parsed.settings || {}) } };
    save();
  }

  function resetAll() {
    localStorage.removeItem(KEY);
    state = seed();
    return state;
  }

  /* -------------------------------------------------------------- pricing */

  /** Quote for a package + boat + days + people, with the volume discounts
      we advertise. Returns every line so the UI can explain the number. */
  function quote({ packageId = 'taster', boatId = 'dinghy420', days = 1, people = 1 }) {
    const b = boat(boatId) || boat('dinghy420');
    const st = state.settings;
    days = Math.max(1, Number(days) || 1);
    people = Math.max(1, Number(people) || 1);

    const lines = [];
    let perPerson;

    if (packageId === 'full') {
      perPerson = b.id === 'dinghy420' ? st.fullCourse : b.course;
      days = b.courseDays;
      lines.push({ label: `${b.name} — full training (${b.courseDays} days)`, amount: perPerson });
    } else if (packageId === 'private') {
      perPerson = 120 * days;
      lines.push({ label: `Private 1-to-1 coaching · ${days} day${days > 1 ? 's' : ''} × €120`, amount: perPerson });
    } else {
      const rate = b.id === 'dinghy420' ? st.dayRate : b.day;
      perPerson = rate * days;
      lines.push({ label: `${b.name} · ${days} day${days > 1 ? 's' : ''} × €${rate}`, amount: perPerson });
    }

    let subtotal = perPerson * people;
    if (people > 1) lines.push({ label: `× ${people} people`, amount: subtotal, replace: true });

    const discounts = [];
    if (people >= 6) discounts.push({ label: 'Group discount (6+ people)', rate: 0.10 });
    else if (people >= 3) discounts.push({ label: 'Small-group discount (3+ people)', rate: 0.05 });
    if (packageId === 'taster' && days >= 5) discounts.push({ label: 'Multi-day discount (5+ days)', rate: 0.10 });

    let total = subtotal;
    discounts.forEach((d) => {
      const amount = Math.round(total * d.rate);
      total -= amount;
      lines.push({ label: `${d.label} −${Math.round(d.rate * 100)}%`, amount: -amount });
    });

    return { boat: b, days, people, subtotal, total: Math.round(total), lines, discounts };
  }

  /* ------------------------------------------------------------- session */

  function login(password) {
    if (password === state.settings.adminPassword) {
      state.session = { at: Date.now() };
      save();
      return true;
    }
    return false;
  }
  function logout() { state.session = null; save(); }
  /** Sessions expire after 8 hours. */
  function isLoggedIn() { return !!(state.session && Date.now() - state.session.at < 8 * 3600 * 1000); }

  return {
    get, settings, boats, boat, locations, location, camps, camp, packages,
    addMessage, addBooking, addCampRegistration, subscribe,
    update, remove, saveSettings, setBoatPrice, resetBoatPrices,
    exportAll, importAll, resetAll, quote,
    login, logout, isLoggedIn, reload: () => { state = load(); return state; }
  };
})();

if (typeof window !== 'undefined') window.VW = VW;
