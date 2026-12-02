# WorkHero Wiki

React + Vite reference for **WorkHero: Idle Management** (rewritten 2026-12-02; the Idle RPG wiki is gone and its old links redirect). English and Indonesian:
how to play (the loop, Energy, Mood, Productivity, time, saves, keys, the demo), Learn, Projects, Shop & Build (every Shop item), Missions & Achievements, and
Coworkers (not built yet). Both Play buttons navigate to `/play`, where players choose Unity WebGL or Android. The WebGL card opens `/play/webgl` inside this site;
availability follows `GAME_PLAYABLE` in `src/config.ts`. The Android card opens the Google Drive folder configured in `ANDROID_APK_URL` in a new tab.

- `npm run dev` — start the wiki.
- **Data:** `src/data/idle-management.json` and the icons under `public/icons/im/` are written by the game itself: in the Unity Editor of the sibling `../Workhero`
  checkout, run **Workhero → Wiki → Export Idle Management Data** (`Assets/Scripts/Editor/WikiDataExporter.cs`). It reads the Shop as the game lists it (one entry per
  colour group), the lessons, the jobs, the missions, the achievements, the Energy and time rules and the demo locks, and fails if an icon is missing.
- `npm run build` — typecheck and build the static site.
- `npm test` — check the exported rules, the Shop count and the demo locks, every referenced icon, and every page in EN and ID without starting a listening server.

Items locked in the demo build are shown with the game's label "Not available on Demo", never hidden.

## Deploy

Open Graph images must be absolute URLs, so build with the public address of the site:

```bash
VITE_SITE_URL=https://your-domain.example npm run build
```

Routes are real paths (`/offices`), so the host must serve `index.html` for unknown paths. `vercel.json` already does that; old `/#/…` links are redirected to the path form on load.

## Hosted WebGL

`/play/webgl` is a dedicated player page without wiki navigation, a header, footer or floating Back control. Its iframe loads `public/workhero-html/index.html` on this origin. The Android download is available from the Google Drive link on `/play`.

To replace the published game after a new Unity build:

```sh
# In Workhero, first run the mandatory generated-output verification.
python3 Docs/Audits/WebGlDelivery20261104/verify_html.py ../_build/workhero-html
# Then in workhero-wiki:
npm run sync:webgl
npm test
npm run build
```

The sync script copies the entire generated folder, preserving relative Build URLs and checking the compiled iPhone keyboard guard. An explicit source is supported with `npm run sync:webgl -- /absolute/path/workhero-html`. The checked-in public copy is used during deployment; Vercel does not need the Unity project. Brotli `.unityweb` files use Unity's decompression fallback: serve as binary, **without Content-Encoding: br**. Build URLs keep their filenames, so the host revalidates `/workhero-html/*` rather than retaining stale cached versions. Keep the SPA fallback for `/play/webgl` refreshes.

Local profiles belong to this website's origin; Unity Play browser storage is separate. Existing players can use Load Profile with their Player ID to fetch their cloud profile.

Local validation: wiki checks pass for32 EN/ID route renders; TypeScript/Vite production build passes. An isolated desktop Chromium smoke test loaded the copied Unity build through `/play/webgl` to Create Profile, verified direct refresh, runtime keyboard guard, portrait/landscape iframe bounds and Back navigation, without creating a profile. Temporary preview servers and browsers were stopped. Evidence: `docs/webgl-hosting/`. Physical iPhone and production hosting have not been tested.

The player loading card listens only to its own same-origin iframe. The Responsive Unity template reports real progress, ready and failed states through `workhero-load` messages; sync rejects HTML missing this bridge. It shows download percentage, starting phase, a slow-first-load hint and a retry action. Browser regression covers controlled42%/95% previews, ignored forged parent messages, viewport fit, failed loader/retry and actual compiled Unity startup. See `docs/webgl-hosting/loader-results.json`; preview percentages are test fixtures. No loading-speed improvement or physical iPhone validation is claimed.

Player layout: no wiki header; game fills the viewport. Use the browser Back button to return to the previous page; there is no floating navigation overlay. App icons and favicon now use a newly illustrated recreation of the user-supplied wallpaper crop: rear-view red-hoodie developer typing on a laptop. Browser icon references are versioned to refresh the previous crop.

Historical full-viewport browser regression (before removing the floating Back control): iframe starts at0,0 and matches390×844/1280×720 viewport, no page header, transparent Back becomes visible on hover/keyboard focus, touch control remains discoverable, Back navigation works and real Unity initializes. See `docs/webgl-hosting/fullscreen-results.json` and adjacent captures. Existing icon PNG dimensions32/180/192/512 were verified. No profile created; temporary server stopped after checks.

## After a game build: copy it here

Every WebGL build of the game is copied into this site so `/play/webgl` serves the newest one. Run these from the Workhero repo after a successful build
(the full rule is "WebGL delivery" and "Android APK delivery" in `Workhero/.claude/rules/tech-stack.md`):

```sh
npm --prefix ../workhero-wiki run sync:webgl -- "$PWD/../_build/workhero-html"        # WebGL: replaces public/workhero-html (/play/webgl)
npm --prefix ../workhero-wiki test
npm --prefix ../workhero-wiki run build
```

The sync replaces the previous copy and keeps the original build. **The Android APK is not copied here** (user, 2026-11-06): the developer uploads it
to the Google Drive folder that `ANDROID_APK_URL` opens, replacing the old file. GitHub refuses files over 100 MB, so never add an APK to this repo.
Commit, push and deploy only when asked.
