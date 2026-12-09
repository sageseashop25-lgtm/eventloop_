# EventLoop — live AI and 5G-enabled field workflow

## What changed

- The header displays the **current device date/time**, updated every second and formatted in `Asia/Kuala_Lumpur` (MYT). It refreshes when the tab becomes visible. It is not the seeded Saturday timestamp, a GPS clock, or a server-synchronized time source.
- `#/prototype` is the **AI + 5G demonstration** screen, also linked from Overview.
- The screen displays an actual saved YOLO26 inference: batch, visible object classes, confidence, model-run time, manual review status, and the next inspection decision. Before inference, it shows an empty state instead of a canned result.
- Pending YOLO observations now become an administrator review plan. The optional Cloudflare language model receives summarized observations within those plans, not photographs.
- The Node backend pushes committed inventory/evidence state to connected sessions via **server-sent events (SSE)**. Two-second polling remains a recovery mechanism.
- The prototype measures five real HTTP requests to its backend and can send a diagnostic packet to another session, receive an automatic peer ACK, and report the actual backend-to-peer-ACK interval. A connectivity check never creates an inventory movement.

## AI is doing real work

1. A crew member captures or uploads a real photo and selects **Run detection**.
2. The pinned YOLO26n model runs on the device through ONNX Runtime Web. It recognizes visible COCO object patterns, including chairs and dining tables, and returns confidence scores and boxes.
3. The application shows the visible observations next to the selected batch manifest. This focuses human inspection; it does **not** infer hidden stack quantities, missing stock, cleanliness, or delivery.
4. The crew counts physically, selects **Confirm / Fail**, and records notes.
5. The administrator receives the observations/review, including a next-action checklist. Optional genuine Workers AI can produce a briefing with an owner, steps, checks, and stop conditions.
6. Domain rules still authorize or reject a movement. Neither model can save a movement or override a reservation.

QR decoding and transfer clearance are deterministic, not AI. The single-file HTML supports core workflows and QR photos but does not run YOLO. On the full website, no live LLM is required for genuine YOLO inference.

## The clear role of 5G

**Key function: mobile crew evidence exchange from a venue to an administrator.** A 5G-connected phone can reach the HTTPS shared backend away from warehouse/venue Wi-Fi. Counts, AI observations, and review notes are committed and pushed to other connected sessions, allowing the administrator to react before another dispatch decision.

The network carries compact evidence metadata and domain commands. Photos remain on the crew device. Local AI can still run after a completed model/runtime cache, even if coverage drops. Offline commands are queued, then revalidated on reconnect.

This is a 5G-enabled workflow, **not a claim that the app requires 5G**. Wi-Fi and 4G can carry the same application protocol. 5G may improve mobile capacity/responsiveness, but signal, congestion, device performance, and backend latency all affect the outcome. No guaranteed latency or carrier network slicing is implemented.

## Run the real shared demo

```bash
npm ci
npm run build
npm start
```

Open `http://localhost:3000/#/prototype` for the administrator. Open Camera check or Crew dispatch in a **second browser session** at the same server.

Two tabs are two sessions, not proof of two physical devices or a 5G connection. For a physical field test, securely host the Node backend with persistent storage and HTTPS; open the same URL on an actual 5G-connected phone with Wi-Fi disabled. An ordinary LAN IP is generally not reachable from a phone using only mobile data. A private, authorized HTTPS tunnel or suitable HTTPS deployment is needed. Do not publicly expose this unauthenticated demo with real customer data.

### Rehearsal

1. Open the administrator proof screen and confirm **LIVE STREAM** plus at least two sessions.
2. On the crew session, upload an actual image and run YOLO26. Watch the administrator's AI-output card update **without reloading**.
3. Count physically, choose Confirm/Fail, and save notes. Hand them into **02 / RECORD MOVEMENT**; record only the actual movement. Active transfers still require Crew dispatch.
4. On the proof screen, select the actual connection used for the rehearsal. Labels such as **5G (operator-reported)** are not automatically verified by the browser.
5. Select **Measure current link (5 requests)**. Inspect the observed median/range. These are HTTP app round trips including client/server processing, not one-way radio latency.
6. Select **Send peer handoff check**. A peer must really receive the packet and ACK it before completion is shown. The diagnostic does not alter stock, tasks, scans, or revision.
7. Disconnect a crew session; save a permitted movement offline. Reconnect and verify queued replay and the administrator update.
8. Export the measurement evidence. Measurement history is browser-local and retained separately from shared inventory.

To compare 5G/4G, repeat using the same physical phone, server, location, and application workload while changing the actual radio connection. Record signal/conditions manually. Do not relabel one Wi-Fi test as multiple network trials or assume 5G always wins.

## Deployment boundaries

- **Cloudflare Pages alone:** local inventory; no Node/SSE shared backend. The proof screen explicitly disables shared-link measurements and peer checks. It does not generate simulated metrics.
- **Cloudflare AI:** include root `functions/`, build/publish `dist`, add a Workers AI binding named `AI` to the intended Pages environment, and redeploy. Without it, the app labels its response as an offline checklist, not AI.
- The optional Pages LLM endpoint is not implemented by the Node server. Local Node mode genuinely runs YOLO and shared exchanges; its LLM button uses the labeled fallback.
- No deployment, physical 5G radio verification, live carrier telemetry, or live account LLM validation is implied by the local test results.

## Documentation addendum

The earlier six-part handbook is the pre-update baseline. These changes extend it:

| Part | New requirement / implementation |
|---|---|
| PRD | Live date/time; meaningful visual AI decision support; observable mobile evidence exchange. |
| TRD | SSE state stream plus HTTP peer ACK/probe; shared backend required; clock uses device time. |
| AFD | Crew inference/review → server commit → administrator push; disconnect → queue → revalidate. |
| DBD | Live MYT clock remains visible on phones; proof panel distinguishes model confidence, human counts, connection source, and observed timings. |
| BSD | Optional `inferenceMs` and model metadata on YOLO evidence; connectivity tests are ephemeral diagnostics, not stock records. |
| IPD | Add actual two-session exchange, offline replay, mobile clock, and physical 5G/4G rehearsal gates. |

See `tests/live.test.mjs` and `tests/initialization.test.mjs` for the automated contracts. Physical device/radio testing and live Workers AI account checks remain release gates.
