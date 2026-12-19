# AbfallKompass

An English/German installable web app for household waste sorting in Braunschweig. Search, guided checks, favorites, a sorting checklist, recently viewed items and personal calendar exports run in the browser. Collection dates are entered manually from the official schedule. Calendar reminders depend on your calendar app. The app includes a web manifest and service worker for offline use.

## Publish with GitHub Pages

1. Create a new GitHub repository, for example `Abfall-`.
2. Upload **all contents** of this folder to the repository root, including `.nojekyll`, `index.html`, `manifest.webmanifest`, `sw.js` and the `icons` folder. Commit to `main`.
3. Open **Settings → Pages → Build and deployment**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. Wait for the Pages deployment to finish. GitHub displays the website address under Settings → Pages.

Typical address: `https://<username>.github.io/Abfall-/`.

On Android, open the published HTTPS address in Chrome and use Install app / Add to Home screen. On iPhone, open in Safari and use Share → Add to Home Screen. Visit once online and allow the app to finish loading before testing offline.

## Updates

Edit `index.html` and update the cache version in `sw.js` whenever the app shell changes. Commit both files. Existing installations pick up the new version after the service worker updates. Favorites are stored locally per browser and website origin.

## Scope

The guide is an independent, curated household tool for the city of Braunschweig. Check official ALBA guidance for unusual waste and current acceptance conditions. External source links require internet. GitHub Pages visibility and eligibility depend on your repository and plan. A public repository and public Pages site expose the app source and content to anyone.

## Photo checking

Choose **Check a photo** to take a picture or select an image. The browser resizes the image locally and runs CLIP in a Web Worker. Images are not uploaded or saved by the app. The first analysis downloads Transformers.js from jsDelivr and model files from Hugging Face. Downloads may be large and browser storage can be evicted. Offline analysis requires the runtime and model files to remain available in browser caches.

Suggestions are ranked among a limited set of examples. They can be wrong, especially for mixed materials, contamination, batteries and chemicals. Confirm the item and use the guided check before disposal. The app does not infer a safe disposal route from the image alone.

Model: https://huggingface.co/Xenova/clip-vit-base-patch32
Runtime: https://huggingface.co/docs/transformers.js/


## Release checks

Run `node --test tests/smoke.test.cjs` with Node.js 22. GitHub Actions runs the same checks on pushes and pull requests. These checks cover script syntax, guide references, manifest assets and the offline shell. They do not download or validate the AI model.

For a real-device check, open the HTTPS Pages site, choose a photo, analyze it and open a suggested item. The initial model download can take several minutes. Cancel and retry to test recovery. Test offline only after the app shell and model have been cached. Browser storage may be evicted.

The photo feature offers visual suggestions only. Confirm the item, material and condition using the guide before disposal. The model cannot reliably identify hazardous contents from a photograph.

## Live camera and source guidance

Open the photo dialog and choose the live camera. The browser requests camera permission only on this action. Capture one frame, then analyze it. The stream is stopped on capture or close. The device camera and gallery remain available as fallbacks. The app does not record video or persist images. Browser or device camera apps may handle their own captures differently.

Item details link to ALBA Braunschweig and city guidance. The expandable Germany-wide section provides general guidance from the Umweltbundesamt and federal bio-waste guidance. Collection rules can differ outside Braunschweig.
