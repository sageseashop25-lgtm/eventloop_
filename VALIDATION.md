# EventLoop — current YOLO26 release validation

## Release gates

| Gate | Result | Scope |
|---|---|---|
| Production build | PASS | Vite app, additive HTML packager, checksum-verified bundled model/runtime |
| Automated rules/API/store tests | **27/27 PASS** | Inventory, transfers, crew order, bookings, QR mapping, model tensor parsing, stale-read/offline queue replay |
| Core browser journeys | **14/14 PASS** | Dispatch, second crew screen, mismatches, partner rental, booking gates, QR export, camera denial, reconnect, standalone reload |
| YOLO26 + QR browser checks | **13/13 PASS** | Real browser inference, known/unknown/rotated/multiple QR, no automatic count, blank input, scan-photo workflow, mobile, single-file QR fallback |
| Offline/responsive browser checks | **5/5 PASS** | Nine screens at 390/768/1440 px, cached offline model inference, blocked-model manual fallback |
| Dependency audit | **0 known vulnerabilities** | Full npm dependency tree as recorded in `qa/dependency-audit.json` |
| Cloudflare asset sizes | PASS | YOLO26 ONNX ~9.89 MB; CPU WASM ~14.85 MB; each below Pages' 25 MiB per-file limit |

## Actual model evidence

The bundled model is YOLO26n, not COCO-SSD. The pinned ONNX-community conversion revision and model SHA-256 are in `public/vision/model-info.json`. Its verified output is class logits `[1,300,80]` plus normalized center-format boxes `[1,300,4]`. The browser uses sigmoid scores with a 25% threshold and the conversion's resize/rescale preprocessing.

On a real COCO chair photograph with a digitally added `EVENTLOOP:C03` QR label, browser CPU/WASM inference found **3 visible chairs** and decoded the label to C03. A recorded inference run took approximately **365 ms after initialization** in sandbox Chromium. This is one test run, not a mobile or 5G performance claim. The manifest remained 20 chairs; visual observations did not overwrite it.

A blank image returned no chair observations. Unknown QR values did not select nonexistent inventory, and a photo containing C03 plus T03 required explicit choice. Rotated QR labels decoded. A human-entered count mismatch created a review without silently changing batch totals.

## Offline safety

The full web app and bundled model/runtime successfully ran after service-worker caching with browser networking disabled. Missing model files produced a real failure message while QR and manual count remained usable. A stale API read no longer erases an optimistic offline write or advertises connection before pending commands finish; the added store regression test checks this directly.

The downloaded single-file HTML decodes QR photos locally but intentionally cannot load YOLO through `file://`. Use the deployed website or complete local HTTP app for YOLO.

## Not field-validated

No user warehouse stack photo, physical camera or custom QR/stack training dataset was provided. The composite reference photo is **not a physically tagged chair stack**. COCO object classes do not include QR codes, chair stacks or linens; dedicated QR decoding is separate. Hidden/nested chairs and folded tables can be missed. Physical phone camera permissions, glare, lighting, focus and actual labels need a rehearsal.

Cloudflare Pages still provides browser-local inventory state; cross-device manager/crew updates require the separate backend. Production authentication, live carrier integrations and proprietary YOLO licensing are not added by this upgrade.

## Evidence

`qa/browser-results.json`, `qa/vision-browser-results.json`, `qa/vision-offline-results.json`, `qa/dependency-audit.json`, `qa/yolo26-desktop.png` and `qa/yolo26-mobile.png` capture this release's checks. `npm test` reruns the 27 logic/API/store tests. See `YOLO26-SETUP.md` for use, deployment and license obligations.
