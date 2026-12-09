# EventLoop: fix the older live Pages deployment

## Verified diagnosis

The public site https://eventloop-2.pages.dev/ was inspected directly in a clean browser and through HTTP requests. It served `assets/index-COhneNlM.js`, displayed `Sat · 15:30 MYT` and `OPS CONSOLE v1.0`, and had no Operations assistant or AI + 5G navigation. The live JavaScript SHA-256 was `ac009d587848f942250e3fa32db5327931a1a77b3e43a9eba03abbce558578eb`, identical to the preserved earlier application build. `/release.json` returned the HTML shell rather than a release record. This is a stale deployment, not merely a stale browser tab.

The previously verified GitHub commit `8be9105` contains the live clock and requested feature source. Verifying GitHub did not verify this public Pages deployment. The corrective v1.1.1 source adds explicit release identity and update handling. Publication of the corrective patch and Cloudflare account changes must be confirmed separately; a local build alone does not update your public site.

## Corrective v1.1.1 changes

- Clearly labeled **LIVE MYT** clock with full current date and ticking seconds; time comes from the device and is formatted in `Asia/Kuala_Lumpur`.
- Direct home-screen buttons for **Administrator instructions**, **QR camera · Confirm / Fail notes**, and **AI + 5G evidence**.
- Visible application version/build fingerprint, a real deployment-version check, and an explicit latest-reload action. The action asks you to save unfinished forms and keeps localStorage/inventory; pending queued actions disable it.
- No-store deployment metadata and service-worker script, network-first document loading, and explicit service-worker updating.
- Required app-shell caching separated from optional model/runtime downloads, so a failed vision download does not prevent the app update. Offline YOLO still requires completed model/runtime caching.
- Current single-file download includes the new clock and navigation. A previously downloaded HTML file cannot update itself automatically.

## Update the same Pages project

Sign in to https://dash.cloudflare.com/ and open **Workers & Pages → eventloop-2 → Deployments**. Do not delete the project or change your custom domains.

### If the project uses Direct Upload

1. Download **EventLoop-Pages-1.1.1.zip** from this task. This is prebuilt website content, not a source ZIP.
2. Select **Create a new deployment** and choose **Production**.
3. Upload the ZIP, then deploy. `index.html`, `assets/`, `vision/`, `sw.js`, `release.json`, `_routes.json`, `_headers`, and compiled `_worker.js` are at the ZIP root.
4. Wait for deployment success, then revisit the same URL. Check for **EVENTLOOP 1.1.1** and **LIVE MYT**. The known old JS filename should no longer appear in the HTML.

The compiled `_worker.js` supports the optional assistance endpoint; it is included because dashboard upload does not compile a raw `functions/` folder. Add a Workers AI binding named **AI** in the intended Pages environment and redeploy for actual language-model instructions. Without it, the assistant is explicitly a checklist fallback. Browser YOLO still provides real AI without that binding.

A Direct Upload project cannot be converted to Git integration in place. To obtain automatic GitHub deployments, create a separate Git-connected Pages project, verify it, then plan any domain migration separately. Do not delete the working project just to switch modes.

### If the project uses Git integration

Verify that **Settings → Builds & deployments** uses repository `sageseashop25-lgtm/eventloop_`, branch `main`, build `npm run build`, output `dist`, blank root, and environment variable **name NODE_VERSION, value 22**. Deploy the latest pushed commit. The original `8be9105` already includes the requested functionality; v1.1.1 adds this corrective delivery/visibility patch and must first be pushed if still awaiting authorization.

Use the latest commit's deployment rather than retrying an old commit. Dashboard drag-and-drop is not available for Git-integrated projects. An authorized terminal can deploy the prebuilt directory to the existing project:

```bash
npx wrangler login
npx wrangler pages deploy ./dist --project-name eventloop-2 --branch main
```

Run from the source project after `npm ci && npm run build`, or point to the extracted prebuilt directory. Wrangler expects a directory, not a ZIP. Never put credentials in source or chat.

## Verify after deployment

1. Visit https://eventloop-2.pages.dev/release.json. It must return JSON with `version` equal to `1.1.1`, not an HTML page.
2. Visit the home screen. Observe the LIVE MYT seconds change without reloading.
3. Open Administrator instructions; check numbered actions, responsible owners, and stop conditions.
4. Open Camera check. Upload an actual generated QR label, choose Confirm/Fail, enter a physical count and notes, save, and hand the evidence to **02 / RECORD MOVEMENT**. No movement occurs automatically.
5. Run genuine YOLO on a real photo. Do not interpret hidden stacks as reliably counted inventory.
6. The AI + 5G screen must honestly report browser-local mode on static Pages. Shared two-device inventory and peer ACKs require the separate HTTPS shared backend. Actual physical 5G radio performance remains unverified.

If an already open browser stays old after successful deployment, save unfinished work, reload, or try a private window. Version 1.1.1 includes a **Reload latest app** action that removes only app caches and registration while preserving saved local data.

## Local validation

- Automated suite: **49 passed, 0 failed**.
- Corrective browser checks: **12 passed**, including current clock, direct feature actions, actual QR review-to-movement handoff, release detection/storage preservation, responsive layouts, old-to-new service-worker handover despite failed optional vision caching, and offline reload. No application runtime errors.
- Existing genuine YOLO/connected-workflow browser suite was re-run; see the task validation result.
- Production build and optional Pages Function compilation passed; dependency audit reported 0 known vulnerabilities.

Official references: [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Direct Upload, update flow and Functions limitations](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [AI binding](https://developers.cloudflare.com/pages/functions/bindings/).
