# VW Sailing — website

Marketing site and admin panel for **VW Sailing**, the sailing school of
Victoria Stanoev and Wala. Plain HTML, CSS and JavaScript — no build step, no
dependencies, no server required.

## Run it

Open `site/index.html` in a browser. That's it.

For a slightly more realistic setup (clean URLs in the address bar, no `file://`
quirks) serve the folder:

```bash
cd site
python3 -m http.server 8080   # then open http://localhost:8080
```

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home — hero, founder profiles with photos, method, prices, locations, reviews, FAQ |
| `training.html` | The four levels, the ten-day plan, what's included, what to bring |
| `boats.html` | The eight-boat fleet with filters and a full price table |
| `pricing.html` | Tabbed pricing (courses / by boat / camps / extras) plus a live quote calculator |
| `camps.html` | The five camps, a camp day, info for parents |
| `locations.html` | Twelve sailing locations with search |
| `contact.html` | Sign-up form — the main conversion point |
| `admin.html` | Team-only panel (dashboard, messages, bookings, camps, mailing list, pricing, settings) |

## Admin panel

`admin.html` — demo password **`vwsail2026`** (changeable under *Settings*).

What it does:

- **Dashboard** — new messages, bookings to confirm, confirmed revenue and
  pipeline, upcoming courses, bookings per boat, camp occupancy.
- **Messages** — search and filter enquiries, open the full message, reply
  (opens your mail client), archive, delete, export to CSV, or convert an
  enquiry straight into a booking with an auto-generated quote.
- **Bookings** — create, edit, confirm and cancel bookings; the "Re-quote"
  button prices any combination using the same engine as the public calculator.
- **Camps** — occupancy per camp and every registration, with confirm/email/export.
- **Mailing list** — subscribers, bulk email (BCC), CSV export.
- **Pricing** — edit the €70 day rate, the €500 full-training price, the site
  announcement banner and every per-boat rate. Changes show on the public
  pages immediately.
- **Settings** — school details shown across the site, admin password,
  JSON backup / restore, and a full reset.

## How the data works

There is no backend. `assets/js/store.js` keeps everything (enquiries,
bookings, camp registrations, subscribers, price overrides, settings) in
`localStorage` under the key `vw-sailing-v1`, and seeds a few demo records the
first time you open the site so the admin panel isn't empty.

Two consequences worth knowing:

1. **Data is per-browser.** An enquiry sent in Chrome will not appear in the
   admin panel opened in Firefox, or on another machine. Use *Settings →
   Download backup* to move it.
2. **The admin login is not security.** The password is compared in JavaScript
   and stored in the browser. It keeps a casual visitor out of the panel and
   nothing more.

To make this real, replace the write functions in `store.js`
(`addMessage`, `addBooking`, `addCampRegistration`, `subscribe`, `update`,
`remove`) and the read functions with `fetch()` calls to an API, and move
the login to the server. Nothing else in the site needs to change.

## Editing content

- **Boats, locations, camps, packages, reviews, FAQ** — `assets/js/data.js`.
  One array each; add an object and it appears on the site.
- **Prices** — either edit `data.js` (the published defaults) or change them in
  the admin panel (stored as overrides).
- **Colours, spacing, type** — the custom properties at the top of
  `assets/css/styles.css`. Dark mode is derived from the same variables under
  `[data-theme="dark"]`.
- **Photos** — the founder portraits are illustrations at
  `assets/img/victoria.svg` and `assets/img/wala.svg`. Drop real photographs in
  as `victoria.jpg` / `wala.jpg` and update the two `<img src>` values in
  `index.html`; the frames are 3:4 and crop with `object-fit: cover`.

## Notes

- Responsive from 320 px up; light and dark themes follow the OS and can be
  toggled in the header.
- Reduced-motion preferences are respected; nav, tabs and dialogs are
  keyboard-usable and labelled.
- All artwork is inline SVG, so the site works offline and has no external
  requests, no fonts to load and no trackers.
