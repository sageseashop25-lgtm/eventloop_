# Live AI + connectivity validation

Validated locally on 9 December 2026 (UTC), using Node 22 and Chromium. The Malaysian live clock correctly rolls to 10 December at this UTC time.

## Completed checks

| Check | Result |
|---|---|
| Automated suite | 44 passed, 0 failed. |
| Dependency audit | 0 known vulnerabilities at validation time. |
| Production build | Passed; pinned YOLO26 model verified, runtime copied, Vite/standalone outputs built. |
| Cloudflare Function compilation | Passed. Compilation is not deployment or live account inference. |
| End-to-end browser workflow | 11 checks passed; no browser runtime errors. |
| Additional route/mobile/offline regressions | 8 checks passed; no browser runtime errors. |

### What the browser checks actually did

- Observed the live MYT header change its seconds and show the current calendar date.
- Connected two independent browser contexts to the shared server stream.
- Made five real HTTP probe requests and displayed measured app round trips.
- Sent a real diagnostic packet to a peer session; verified receipt and ACK without changing inventory revision.
- Ran genuine YOLO26 on a real photographic regression reference with a digitally added QR; the manager received saved classes and inference timing without reloading.
- Confirmed that the administrator review plan consumes the actual pending YOLO observations.
- Saved a synthetic QA discrepancy count and Fail notes; linked them into a real movement record without reducing manifest quantity.
- Disconnected a crew session, queued a permitted action, and verified server replay after reconnect.
- Tested 375, 768, 900 and 1440-pixel layouts, clock visibility, mobile navigation, and browser-local measurement history.
- Verified that a simulated absence of the shared backend disables peer tests and explicitly refuses to fabricate 5G measurements.

### Defects found and corrected

- A same-route hash URL change could retain the previously selected batch and its form context. Movement now follows the new batch/evidence query, clears old notes and selection context, and does not carry a C03 count into L03 accidentally. Camera batch links also track query changes.
- A command could start before the initial backend lookup finished. Commands now wait for initialization, preventing use of a provisional local epoch.
- The compact assistant could retain a lower-priority selected plan after new model evidence arrived. It now shows the current highest-priority plan.
- Late diagnostic results now match their handoff ID before updating the current handoff.

## Not validated or not claimed

- No physical 5G/4G radio test, carrier telemetry, network slicing, one-way network latency, or guaranteed 5G advantage.
- No live Cloudflare AI account binding or deployed LLM response. Genuine local YOLO was tested; configured AI Function responses were tested with a test double.
- No accuracy claim for the user's real warehouse or hidden/nested chair stacks. No user stack photo was provided.
- No production authentication, authorization, tenant isolation, or public shared-backend release.
- This document records local validation before the original publication. GitHub upload verification is recorded separately; no Cloudflare live deployment is validated here. See `FIX-STALE-DEPLOYMENT.md` for the subsequent confirmed stale-site diagnosis and corrective release.

The current evidence demonstrates actual model execution and actual application exchange. A second tab is a peer session, not proof of a second physical device. Use `AI-5G-DEMO.md` for the physical phone rehearsal and deployment boundaries.
