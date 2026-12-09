# EventLoop — demo-ready application

A working manager console and mobile crew app for Malaysian event-rental operations. Built from the supplied EventLoop brief and Industrial HUD design system.

## Fastest demo: no installation

Open **`EventLoop-Offline-Demo.html`** in Chrome or Edge. It contains the application, styling, icons and fonts. No internet, login, API key or Node installation is needed for the core workflows. Download the file first; a file-card preview may not run scripts.

The same self-contained file is also in `dist/code.html`. This mode persists in the current browser only. It is not cross-device synchronization.

## Shared manager and crew screens

Requires Node 20.19+ (Node 22 recommended).

```bash
npm ci
npm run build
npm start
```

Open `http://localhost:3000` for the manager and `http://localhost:3000/#/crew` for crew. Two browser tabs/windows share the server state. On the same network, another device can use `http://<your-computer-LAN-IP>:3000/#/crew` if the firewall permits it. Camera access on a phone generally requires HTTPS; printed-code entry and manual counts remain available over HTTP.

The server binds to `0.0.0.0` and persists to `runtime/state.json`. Keep this process running during the presentation. A sandbox preview is not a permanently published URL.

```bash
# Optional local UI development, with the API server still running
npm run dev
# UI: http://localhost:5173
```

## Implemented workflows

| Screen | Working behavior |
|---|---|
| Overview | Schematic locations, interactive map markers, shortages, batch-level chair slots, movement feed, live MYT date/time |
| AI + 5G demonstration | Three expandable before/during/after use cases; real saved YOLO output, grounded next actions, shared-session stream, actual HTTP probes and peer ACK checks when the backend is connected; no fabricated radio measurement |
| Operations assistant | Numbered actions, owners, stop conditions, actual pending YOLO-review context; optional genuine Workers AI briefing with labeled checklist fallback |
| Asset manifest | Search/filter assets, locations and conditions; inspect reservations; generate real downloadable QR labels |
| Bookings | Inspect required/allocated/on-site stock; create a one-asset booking; reserve free clean stock atomically |
| Safe moves | Eight inspectable clearance checks; block donor shortages; lock a safe route; request/confirm/receive partner rentals |
| Crew dispatch | Accept → counted pickup → counted delivery; block mismatches; report issues; update locations |
| Batch scan | Local live QR decoding and QR photo upload, printed-code lookup, explicit batch selection, count review and movement history |
| Camera check | Bundled real YOLO26n ONNX, QR batch reading from photos/captured frames, visible-object boxes, explicit crew count |
| Demo controls | Restore any of three scenarios, export JSON backup, inspect capability limits |

## Corrected demo arithmetic

The original document says 120 required minus 80 warehouse chairs equals a 20-chair shortage. That subtraction is 40. This build preserves the intended 20-chair rescue with explicit provenance:

- C01: **80 chairs** at the warehouse, already reserved for Wedding B.
- C02: **20 chairs** already delivered to Wedding B.
- C03: **20 chairs** of uncommitted surplus at Venue A, available for the rescue.
- C05: **40 separate chairs** reserved for Venue A’s Sunday brunch. Never borrowed.

Before rescue: 100 allocated / 120 required, 20 on site. After dispatch: 120 allocated, still 20 on site. After rescue delivery: 120 allocated, 40 on site. Scan C01 as delivered to Venue B to make all 120 physically on site.

Tables remain a separate risk. Moving 20 of Venue C’s 30 tables would leave 10 against a 30-table reservation, so that route is blocked. Requesting partner stock does not count as allocation until the supplier is confirmed; it does not count as delivery until received.

## Stack and validation

React 18, Vite 6, Tailwind CSS 3, React Router **7.18.7**, Lucide icons, local fonts, Express 4, atomic JSON persistence. Router 7 replaces the documented v6 because the latest v6 still reported security advisories. The declarative routing workflow is unchanged. No secrets or production credentials are included.

```bash
npm test
npm run build
npm audit
```

The build preserves Vite’s generated `dist/index.html`; the supplied `copy-html.js` remains additive. The standalone packager separately produces `dist/code.html`, the offline fallback and a service worker. Do not replace `dist/index.html` with the raw source HTML.

## Offline behavior

- The self-contained HTML works from a downloaded local file, including after reload.
- In server mode, movement commands made while disconnected are queued locally and revalidated after reconnecting. Repeated command IDs are idempotent.
- Reset creates a new demo epoch. A stale queued command cannot mutate a freshly reset run.
- The built web app caches its shell plus bundled YOLO26 model/runtime after a successful first online visit. First cache must finish; test offline before demo day. The single-file fallback reads QR photos but does not run YOLO inference.
- Export before resetting or closing an in-memory-only session if browser storage is blocked. Backup export is implemented; backup import is not.

## Honest demo boundaries

This is a demonstrator, not a production multi-tenant rental system:

- No authentication or production authorization. Anyone with the demo server link can change its sample data. Do not enter real customer data or expose an unprotected server publicly.
- No Supabase project was supplied; the runnable demo uses a local durable JSON server and a browser-only fallback instead.
- No live 5G slicing, network telemetry, GPS, traffic, weather, SMS or supplier API integration is claimed. Times, routes, driver capacity and quotes are seeded planning assumptions.
- Clearance is deterministic, not LLM-powered. YOLO26 provides genuine local visual pattern recognition; its saved output guides inspection. Optional Cloudflare Workers AI provides a text briefing using current plans and summarized vision evidence, but cannot mutate inventory. Unavailable AI produces a labeled checklist, not a fabricated AI answer.
- YOLO26n model/runtime are bundled and run locally. Stacked chairs and edge-on tables are not reliably counted; COCO has no QR, stack or linen class. QR decoding is separate. Human-confirmed counts remain authoritative.
- The pinned YOLO26n ONNX model is included with provenance/checksum. No user warehouse photos or trained stack-specific weights were provided; physical stack accuracy is not claimed.
- Live QR camera scanning needs camera permission and a secure context; it now uses bundled jsQR rather than browser BarcodeDetector. Uploaded QR photos and printed-code entry are always available.
- New demo bookings reserve one asset type at a time and conservatively use only uncommitted clean warehouse stock. There is no general date-based reuse optimizer or booking-cancellation workflow.
- Shared-server updates now use a real server-sent event stream with approximately two-second polling as recovery. The AI + 5G screen measures HTTP request round trips and actual peer receipt/acknowledgement. These are app timings, not certified 5G radio measurements. 5G is an operator-reported field connection; physical phone/radio testing is still required.
- Mobile viewport emulation was tested; physical iPhone/Android hardware and venue networking still require a rehearsal.

## Deployment options

- **Static Cloudflare Pages:** deploy `dist/`. This runs browser-local demo mode; Cloudflare Pages alone does not run the Express server.
- **Shared backend:** use a Node-capable host with persistent writable storage and HTTPS. Start `npm start` with `PORT` configured.
- Public publication requires a separate authorized deployment. No external Cloudflare or Supabase account has been modified.

See `AI-5G-DEMO.md` for the live clock, concrete AI role, shared-session/5G field rehearsal, measurement limits, and documentation addendum. See `DEMO-DAY.md` for the original presentation sequence and `VALIDATION.md` for earlier test evidence. The current automated suite has 52 passing tests, including clock rollover, stream guards, real peer ACKs, initialization/offline races, and corrective release/cache contracts. See `FIX-STALE-DEPLOYMENT.md` for the confirmed older deployment at eventloop-2.pages.dev and how to deploy the corrective v1.1.1 build.

## Three cohesive use cases

Release **1.1.2** adds three expandable examples near the top of **AI + 5G demonstration** (`/#/prototype`): recover a seminar seating shortage, catch wrong equipment during delivery, and reconcile a return discrepancy before reuse. Each separates real visual AI, human decisions, mobile/shared-backend exchange and demonstrable outcomes. The examples are illustrative; opening them does not change inventory or generate AI results. See [`COHESIVE-USE-CASES.md`](COHESIVE-USE-CASES.md).

## Product and engineering handbook

See [`docs/README.md`](docs/README.md) for the combined **PRD, TRD, AFD, DBD, BSD, and IPD**, provided as editable Word and PDF. The handbook is the pre-live-clock baseline; read the six-part addendum in [`AI-5G-DEMO.md`](AI-5G-DEMO.md) for the latest functionality and [`AI-5G-VALIDATION.md`](AI-5G-VALIDATION.md) for the earlier validation record. `FIX-STALE-DEPLOYMENT.md` describes the latest corrective release.

## YOLO26 + photo QR upgrade

See `YOLO26-SETUP.md` for stack labeling, photo input, browser model use, Cloudflare deployment and licensing. Commit `public/vision/yolo26n.onnx` and `model-info.json`; the build checks integrity and copies the matching ONNX runtime. YOLO26 is under Ultralytics AGPL-3.0 or Enterprise terms, not MIT.
