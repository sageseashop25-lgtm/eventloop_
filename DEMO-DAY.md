# EventLoop — 9 AM demo runbook

## Open this first

**Download `EventLoop-Offline-Demo.html` and open it in Chrome/Edge.** The core app works without Wi-Fi, API keys or installation. It includes a manager console and crew screen in one application. Use this as your reliable presentation fallback.

For separate manager and crew windows sharing the same live data, unzip `EventLoop-App.zip`, enter its `eventloop` folder, and run:

```bash
npm ci
npm run build
npm start
```

- Manager: `http://localhost:3000`
- Crew: `http://localhost:3000/#/crew`

Node 20.19+ is required for this server option. Keep the terminal running. The standalone file requires no Node installation.

## Rehearse before 9 AM

1. Open the offline file locally; confirm the overview appears.
2. Click **Reset demo → Saved wedding → Restore demo**.
3. Test the complete chair transfer once, then reset again.
4. If using two devices, connect both to the same running server. Test networking before the presentation.
5. Prepare a printed QR code only if you plan to show camera scanning. Manual code entry is the guaranteed fallback.
6. Do not make live vision or network speed the critical path. They are optional demonstrations.
7. Keep a downloaded copy of the offline HTML and this runbook on the presentation laptop.

## Story 1 — safe chair rescue (about 90 seconds)

| Action | What the judge sees |
|---|---|
| Open Overview | 120 chairs required; 80 reserved at warehouse + 20 already at the wedding = 100. Exactly 20 short. |
| Select Venue A on map, inspect C03 | 20 surplus chairs remain at the prior venue. Venue A’s Sunday brunch has a separate 40-chair reservation. |
| Review & lock transfer | All eight checks visible: quantity, condition, destination shortage, donor safety, batch lock, van capacity, driver, timing. |
| Lock transfer → Assign Driver 2 | 20 chairs reserved to Wedding B. Allocation is not delivery. |
| Open Crew app → Accept task | Accountable driver action, not an invented message notification. |
| Confirm pickup & count: 20 | C03 moves into Van 02. |
| Confirm delivery & count: 20 | C03 moves to Venue B; 40 chairs physically on site, 120 allocated, RM 600 emergency chair rental avoided. |
| Optional: Batch scan → C01 → Delivered to venue → Venue B → Count 80 → Save | Wedding now has all 120 chairs physically on site. |

Say: **“We don’t borrow from tomorrow’s booking to save tonight’s wedding. The donor’s reservation stays protected.”**

The brief’s original 120 − 80 = 20 arithmetic was inconsistent. The app explicitly includes the 20 already-delivered chairs rather than hiding that discrepancy.

## Story 2 — refuse the unsafe move (about 45 seconds)

Use **Demo controls** to restore **Unsafe transfer**, or open the table tab under Safe moves.

1. Inspect the 20-table route from Venue C.
2. Show **Donor-event safety: 10 remaining / 30 required**.
3. **Lock transfer** is disabled; the API also rejects that operation.
4. Request the partner rental: 20 tables, RM 900 seeded quote.
5. **Record supplier confirmation**, then **Confirm delivery**. These are separate steps.

Say: **“The system can say no. When a transfer creates a new shortage, it recommends the safer alternative.”**

## Story 3 — uncertainty is not loss (about 45 seconds)

Restore **Unconfirmed return**. Batch L03 is selected in Batch scan.

1. Show last-known location: Venue A; manifest: 50 linens.
2. Enter count **43**, save, and show **awaiting crew confirmation**.
3. Total manifest remains 50; seven items are not automatically declared lost.
4. Enter **50** after a manual check, choose **Verify clean manifest**, save.
5. Show the movement log with the discrepancy and confirmation.

Say: **“A missed scan or camera undercount is evidence to investigate, not proof of loss.”**

## Optional demonstrations

- Enter `EVENTLOOP:C03` in printed-code lookup.
- Download a real QR batch label from Asset manifest → C03.
- Create a booking for **4 canopy kits**; another booking requesting **5 more** is blocked because only 4 uncommitted kits remain.
- For actual vision, upload your own JPEG/PNG and run detection. Model loading needs internet. If unavailable, use **Record manual count**.
- In shared-server mode, disconnect network, save a scan, then reconnect. The queue revalidates and syncs.

## If something goes wrong

| Situation | Fallback |
|---|---|
| Wi-Fi/server unavailable | Open the downloaded self-contained offline HTML. |
| Camera denied / QR unsupported | Enter printed code or choose the batch from the manifest. |
| Model download fails | Keep presenting with manual crew count. No fake result is shown. |
| Task count rejected | Restore the expected manifest count, or report an issue. |
| Demo already used | Reset demo restores stock, bookings and tasks. |
| Browser cannot save locally | Keep the tab open and export a JSON backup before closing. |
| Need to reset but keep evidence | Export state backup first. Import is not implemented in this demo. |

## What not to claim

This demo does **not** claim live carrier 5G slicing, GPS/traffic integration, autonomous AI, production accounts, supplier API delivery or a YOLO warehouse audit. The rules, QR labels, state updates, offline behavior and manual counts actually work. Vision uses a real optional browser model.

A permanent public link has not been deployed. The source is ready for static or Node hosting, but cross-device server sync requires a running host, and production use requires authentication and a proper database.
