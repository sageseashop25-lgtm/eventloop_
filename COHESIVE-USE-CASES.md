# EventLoop — Three cohesive use cases

These illustrative scenarios are available on **AI + 5G demonstration → One rental cycle. Three practical decisions** (`/#/prototype`). Expand each card to see the end-to-end workflow and open the existing camera or operations screen.

**They are not seeded inventory, canned inference, or completed field trials.** Opening a card does not create a booking, change inventory, or run AI. Scenario quantities must not be assumed to match the current manifest. Use actual photos, registered batch labels and crew-confirmed physical counts for a real rehearsal.

## 1. Before the event: recover a seating shortage

**Situation:** A corporate seminar needs 120 chairs, but only 100 are confirmed on-site. Inspect potential spare stock before transferring the remaining 20.

| Stage | Action |
|---|---|
| Capture | Photograph the potential spare chairs and scan their registered batch QR label. |
| AI | YOLO26 identifies visible chairs and class confidence. It supports inspection, not certification of the hidden stack quantity. |
| Human decision | Count physically and save Confirm notes. The administrator checks donor reservations, driver capacity and arrival constraints using deterministic clearance rules. |
| Mobile / 5G | A phone using an operator-reported 5G connection sends the count and evidence to the shared backend without venue Wi-Fi. The administrator receives the committed update through server push. |
| Outcome | Counted pickup and delivery establish arrival. Recheck the booking before declaring the shortage resolved. |

**Demonstrate:** Real photo inference, confirmed count, clearance checks, and the committed update appearing in another session. The example card itself does not resolve a real shortage.

## 2. During delivery: catch the wrong equipment

**Situation:** A venue expects chairs, but tables are unloaded.

| Stage | Action |
|---|---|
| Capture | Photograph the equipment, scan its batch QR and compare it with the expected delivery. |
| AI | YOLO26 detects a supported dining-table class rather than chairs. This prompts inspection; exact product identity comes from the QR and crew verification. |
| Human decision | Save Fail notes describing the mismatch. Do not confirm the wrong batch as the expected delivery. Coordinate the correction using the actual manifest. |
| Mobile / 5G | The field phone sends observations and Fail notes from the venue to the shared backend, allowing the administrator to respond during unloading. |
| Outcome | The expected delivery remains unconfirmed until the correct batch and physical quantity are checked. Evidence and movement records preserve the correction trail. |

**Demonstrate:** Actual table detections, the QR/expected-batch check, Fail notes and the evidence appearing in a second session. No automatic exact-product mismatch classifier is claimed.

## 3. After the event: reconcile a return discrepancy

**Situation:** The manifest expects 40 chairs, but the crew physically counts 36.

| Stage | Action |
|---|---|
| Capture | Scan the return label and photograph the equipment at the loading bay. |
| AI | YOLO26 marks visible chairs as inspection evidence. Hidden or overlapping chairs may be missed; detections do not prove that four chairs are lost. |
| Human decision | Choose Fail, enter 36, and note: Four chairs not located; check the vehicle and loading bay. Use the reviewed evidence in Record movement; do not silently reduce the owned manifest. |
| Mobile / 5G | Send the discrepancy while the crew remains at the loading bay. Through the shared backend, the administrator receives the review and can request a follow-up inspection before another allocation. |
| Outcome | Keep the batch under review until reconciled. Unverified stock is not treated as available or automatically written off. |

**Demonstrate:** Actual physical-count mismatch, saved Fail notes, evidence-to-movement handoff, and a second session receiving the review without refreshing.

## One cohesive operating cycle

**Before:** recover a shortage → **During:** verify delivery → **After:** reconcile returns before reuse.

AI supports inspection. People verify identity and reality. Deterministic inventory rules protect bookings. A mobile connection supports timely coordination.

## Rehearsal requirements and honest limits

- Host or run the shared Node backend and use the same backend URL on both sessions. Static Pages alone does not provide shared inventory or peer acknowledgements.
- For a physical 5G trial, use a 5G-connected phone with Wi-Fi disabled and a reachable HTTPS backend. Record connection context and actual app request/ACK timings; the browser cannot certify radio generation.
- Wi-Fi and 4G can also carry the same protocol. Do not claim guaranteed latency, one-way radio measurements or a universal 5G speed advantage.
- YOLO26 runs locally on supported real images. QR decoding and clearance/checklist rules are not AI. Physical counts remain authoritative.
- Optional language-model briefings require a configured Cloudflare Workers AI binding named `AI`.
- No customer data, live inference result, shared backend deployment or physical 5G measurement is fabricated by these cards.

See [AI-5G-DEMO.md](AI-5G-DEMO.md) for the broader rehearsal and [AI-5G-VALIDATION.md](AI-5G-VALIDATION.md) for the earlier technical validation.
