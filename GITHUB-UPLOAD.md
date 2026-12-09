# EventLoop: upload to GitHub and deploy

## Download and extract

Download the latest `EventLoop-AI-5G-Prototype.zip` and extract it into a new folder, or clone this repository. The source places `package.json`, `package-lock.json`, `src/`, `shared/`, `server/`, `functions/` and `public/` together at the repository root. It includes the genuine YOLO26n ONNX model and its checksum metadata. Matching browser runtime files are copied automatically during the build.

The archive excludes `node_modules`, generated `dist`, runtime state, Git history, QA screenshots and actual environment files. `.env.example` is an example only. A repository-ready `.gitignore` is included.

## Option A: GitHub website — no terminal

1. Sign in to https://github.com and choose **New repository**.
2. Name it `eventloop` (or your preferred name). Private is recommended while preparing the demo. Initialize with a README if you want the **Add file** menu to be available immediately; the supplied README will replace it on upload.
3. Open the repository, choose **Add file → Upload files**.
4. Drag the **extracted files and folders**, not the ZIP, into the upload area. `package.json` must end up at the repository root. Include `public/vision/yolo26n.onnx` and `public/vision/model-info.json`.
5. Ensure `.gitignore` is uploaded too. Hidden files may need to be enabled in your file manager and uploaded separately.
6. Commit the uploaded files to the default branch.

For example, GitHub should show `src/`, `public/`, `server/` and `package.json` immediately on the repository's main page, not nested inside another folder.

## Option B: Git terminal

Create an empty GitHub repository first, without initializing a README, license or `.gitignore`. Install Git and Node.js 22. Open a terminal in the extracted folder:

```bash
npm ci
npm run build
npm test

git init -b main
git add .
git commit -m "Add EventLoop with YOLO26 and QR scanning"
git remote add origin https://github.com/YOUR_USERNAME/eventloop.git
git push -u origin main
```

Replace the example remote with your actual repository URL. Authenticate through GitHub's supported sign-in flow. Never put credentials in source files or share your password/token in chat.

## Cloudflare Pages settings

In https://dash.cloudflare.com, open **Workers & Pages → Create application**, choose the **Pages** flow, and import the GitHub repository.

| Setting | Value |
|---|---|
| Production branch | Your default branch, usually `main` |
| Framework preset | Vite, or None if unavailable |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | Blank when `package.json` is at the repository root |
| Environment variable | `NODE_VERSION=22` |

Deploy, then visit `/#/camera`, upload a labeled photo, select the decoded batch and click **Run detection**. Confirm actual quantities manually before saving. Camera capture requires permission and HTTPS. Photo upload does not require camera permission.

### Optional Cloudflare AI instructions

Retain root `functions/api/assist.js` and `public/_routes.json`. In the Pages project's **Settings → Bindings**, add a **Workers AI** binding with variable name **`AI`**, then redeploy to the intended environment. Without the binding, the assistant uses a clearly labeled offline checklist. Genuine browser YOLO does not require this binding. Cloudflare Pages does not run the Node shared-state/SSE server; use an HTTPS Node-capable deployment for crew-to-administrator exchange. See [`AI-5G-DEMO.md`](AI-5G-DEMO.md) for the full rehearsal and limitations.

## This repository

The EventLoop source is maintained at https://github.com/sageseashop25-lgtm/eventloop_ on branch `main`. The original initialization commit is preserved in history. Connect this repository to Cloudflare Pages using the settings above; no Cloudflare deployment is performed by a GitHub upload alone.

The YOLO26 model is committed directly at `public/vision/yolo26n.onnx`. Its SHA-256 checksum is checked during every build. Browser inference runtime files are installed from the locked dependency version and copied during `npm run build`. Do not send passwords or access tokens in chat.

## Important boundaries

- Cloudflare Pages hosts the browser-local demo. Manager and crew on separate devices do not share inventory unless the backend is separately hosted or adapted.
- QR reading identifies a batch; YOLO26 detects visible objects. Neither guarantees hidden chair quantities inside a stack.
- The full website includes model/runtime caching, but offline use needs a successful initial visit and a rehearsal after cache completion. The standalone HTML supports QR reading, not YOLO inference.
- Review YOLO26's Ultralytics AGPL-3.0/Enterprise licensing before proprietary commercial deployment. License notices are included.

## Documentation

- GitHub uploading files: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- Cloudflare Pages Git integration: https://developers.cloudflare.com/pages/get-started/git-integration/
