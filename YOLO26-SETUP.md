# EventLoop — YOLO26 + QR photo upgrade

## What is included

- **Real YOLO26n ONNX inference in the browser**, not COCO-SSD relabeled as YOLO. The 9.89 MB model and local ONNX Runtime WebAssembly files are bundled in `public/vision` and copied to `dist/vision`.
- **QR reading from uploaded stack photographs** on Camera check and Batch scan. Uses local jsQR decoding, including rotated codes and several distinct labels.
- Live QR camera scanning no longer depends on the optional browser BarcodeDetector API.
- Known QR → registered batch → manifest quantity; multiple labels require explicit selection. Unknown codes cannot select nonexistent batches.
- YOLO boxes and visible object counts, with no automatic inventory mutation. **Crew must enter the actual count before saving.** Mismatches create a review, not a fabricated loss.
- No vision API keys. Photos are processed on the user's device and are not uploaded.

## Use it

1. In **Asset manifest**, inspect a batch such as **C03** and download its QR label.
2. Open the downloaded label, print it and attach it visibly to the stack. Preserve its white border. The encoded text is `EVENTLOOP:C03`.
3. Photograph the stack with the entire label sharp and unobstructed. Use JPEG, PNG or WebP, up to 12 MB. Convert HEIC if your browser cannot decode it.
4. Open **Camera check → Upload photo**. A single known code selects its registered batch; if there are several codes, choose **Use C03** (or the intended batch).
5. Select **Run detection**. The model displays real visible-object boxes and observations.
6. **Enter Manual crew count**. Verify the physical quantity yourself; then choose **Record manual count**.
7. To record delivery/return/location changes, use **Batch scan → Read QR from stack photo**, select the correct batch, confirm location/count and save the movement.

## What the model does not know

The pretrained YOLO26n model has COCO's 80 object classes, including `chair` and `dining table`. **There is no QR-code, chair-stack, folded-table or linen class.** The dedicated QR reader decodes labels; YOLO identifies visible objects.

A label identifies a batch, not an independently measured quantity. For example, C03's registered 20 chairs come from the manifest, not from detecting 20 hidden chairs. Occlusion, nested stacks, glare and tiny QR labels can prevent accurate detection or reading. No custom stacked-chair training or warehouse accuracy claim is included.

**Before demo day:** take an actual photo of your stack and test it on the physical presentation phone/laptop. If QR reading fails, move closer, reduce glare and keep the code's white border; printed-code entry remains available.

## Deploy to Cloudflare Pages from GitHub

Use the **new YOLO26 app archive**, not the earlier ZIP. Extract it and work inside `eventloop`, where `package.json` lives.

```bash
npm ci
npm run build
npm test
```

Upload the extracted source to GitHub, including **`public/vision/yolo26n.onnx`**, **`public/vision/model-info.json`**, `src/VisionPage.jsx`, `src/vision.js`, `shared/yolo-converted.mjs`, `scripts/vision-assets.mjs`, and `package-lock.json`. Do not upload only the ZIP. Never upload `.env`, runtime customer data or credentials.

Cloudflare dashboard → **Workers & Pages → Create application → Continue to Pages → Import an existing Git repository**. Choose your repository.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npm run build` |
| Build output | `dist` |
| Root directory | Blank if `package.json` is at repository root; otherwise `eventloop` |
| Build environment | `NODE_VERSION=22` |

The build verifies the pinned model checksum and copies the exact installed runtime version. Each bundled asset is below Cloudflare Pages' 25 MiB per-file limit. Do not remove `vision/` from the deployment. No external model CDN or Python inference server is required.

**Pages still has browser-local inventory state.** YOLO and QR work on each device, but manager-to-crew synchronization across devices requires the separate shared-state backend. This upgrade does not silently add that backend.

## Local shared demo

```bash
npm ci
npm run build
npm start
```

Visit `http://localhost:3000/#/camera`. The included Express server shares inventory updates with manager/crew clients. Camera permission on physical phones normally needs HTTPS; photo upload and typed codes are fallback options.

## Offline behavior

- First load must finish downloading/caching the website, model and runtime. Give it time and rehearse offline once. The complete vision assets total approximately 25 MB before compression.
- After successful service-worker caching, the deployed/local HTTP app can load and run YOLO26 and QR with the network disconnected on a tested browser.
- **The downloaded single-file HTML supports QR photo reading but not YOLO inference.** For offline YOLO, use the full built website, not a `file://` HTML page.
- If the model is unavailable or WebAssembly cannot run, QR and manual counts stay available. No fabricated detector results are shown.

## Provenance and licensing

Model: Ultralytics YOLO26n, ONNX conversion from [`onnx-community/yolo26n-ONNX`](https://huggingface.co/onnx-community/yolo26n-ONNX), pinned revision `a8dc7e14743e1cea8ccd493bd99b4c2827de1acf`. SHA-256 and exact tensor layout are in `public/vision/model-info.json`.

The conversion outputs raw class logits `[1,300,80]` and normalized center-format boxes `[1,300,4]`. The app uses sigmoid scores and the conversion's 640×640 resize/rescale preprocessing; it does not incorrectly parse it as the native `[1,300,6]` export.

YOLO26 is under **Ultralytics AGPL-3.0 or Enterprise terms**, not MIT. Review the obligations or obtain the appropriate Enterprise license before proprietary commercial deployment. No Enterprise license is included. Runtime and QR license texts are in `licenses/`.

## Validation boundaries

Automated model checks use a real COCO chair photograph with a digitally added EventLoop QR label, plus generated rotation/multi-code/unknown/blank fixtures. These check actual inference and QR logic; **they are not measurements of your physical warehouse stacks**. No user stack photographs were provided for field validation.
