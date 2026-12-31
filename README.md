# Comfinette site

The public site of **Comfinette** (React + Vite, hosted on Vercel). It is not a wiki any more: the repo keeps its old name, `workhero-wiki`, and the WorkHero pages are
in Git history (last at `ef33ba0`). The brief is `Docs/ComfinetteWiki.md` in the game repo.

| Route | What it shows |
| --- | --- |
| `/` | The game's Home: logo, measuring tape and store, with Play on browser and Download game (the Google Drive folder with the desktop builds, `src/pages/Home.tsx`) |
| `/play` | The WebGL game filling the window, with a loading card |
| `/play/webgl` | The game's old address, goes to `/play` |
| `/npc-creator` | The NPC Creator, a second Unity build behind one shared login; nothing links to it and search engines are told to skip it |
| anything else | Goes to `/` |

- `npm run dev`: start the site.
- `npm test`: renders both pages, checks the one Play link, that every file they use exists, and that neither the site nor the copied build says WorkHero.
- `npm run build`: typecheck and build. The share picture needs an absolute address: on Vercel it uses the production domain, elsewhere pass `VITE_SITE_URL=https://your-domain.example`.

## Demo keys

Each person gets one key, for two devices (a browser or a computer). The keys are documents in Firestore, collection `demo-keys` of the Firebase project `workhero-44df5`: the key is the document's id, with
`status` (`available`, `given`, `used`, `blocked`), `name`, `devices` and `usedAt`. The game itself asks for the
key on its Home screen, in the browser and on the desktop (`DemoKeyService` in the game repo); the site does not (user, 2026-12-28). A blocked key closes the game at the next start. The
site used to ask, and a browser that gave its key then keeps its place.

This repo is public: never write a key or the service account file in it. The script reads the file from `~/.comfinette/firebase-admin.json`, or from the path in `FIREBASE_ADMIN`.

```sh
node scripts/demo-keys.mjs generate 50
node scripts/demo-keys.mjs give "Andi" "Budi"
node scripts/demo-keys.mjs list
node scripts/demo-keys.mjs block COMFIXXXXXXXX
node scripts/demo-keys.mjs reset COMFIXXXXXXXX
node scripts/demo-keys.mjs full COMFIXXXXXXXX
node scripts/demo-keys.mjs demo COMFIXXXXXXXX
```

`full` opens the full version early for that person, in the same build and with the same save; `demo` puts the locks back. It is the key's `edition`, which a player cannot change. The game
reads it at the next start.

`docs/demo-keys.rules` is the block for this collection in the project's Firestore rules, which also hold the old game's rules: add it above the last `match`, never replace the rest.

## NPC Creator

Friends make a character at `/npc-creator` and send the file back; `Docs/NpcCreatorPlan.md` in the game repo has the whole design. Everybody uses the same username and password. Set them with

```sh
npm run npc-login
```

It asks for both and writes only a salted hash to `src/npc-login.json`; the page checks it in the browser. That keeps strangers out of the way, but it is not real security: the hash is public and the build can be
reached by its own address, so use a password that is used nowhere else. `npm run npc-login -- close` closes the page. Both work after the next deploy.

A new build goes in with `npm run sync:npc-creator -- "$PWD/../_build/npc-creator-html"` from the game repo, then the tests and the build as below.

## After a game build

Run from the game repo (the full rule is "WebGL delivery" in its `.claude/rules/tech-stack.md`):

```sh
python3 Docs/Audits/WebGlDelivery20261104/verify_html.py ../_build/comfinette-html
npm --prefix ../workhero-wiki run sync:webgl -- "$PWD/../_build/comfinette-html"
npm --prefix ../workhero-wiki test
npm --prefix ../workhero-wiki run build
```

- The sync replaces `public/workhero-html` with the whole build and refuses one without the loading messages, the app manifest or the iPhone keyboard guard.
- GitHub refuses files over 100 MB, so the sync cuts the data file into 40 MB parts named after its hash, and puts `scripts/join-data-parts.js` into the copied `index.html`: it answers the Unity loader's request for the whole file by streaming the parts. `npm test` checks that the parts join to the file Unity built and that no build file is over 100 MB.
- `.unityweb` files are served as binary **without** `Content-Encoding: br`; the game unpacks them itself. `/workhero-html/*` is always revalidated, and the build's `GUID.txt` is passed as `?v=`.
- The folder name `workhero-html` and the message name `workhero-load` are internal: the game template uses them too.
- The game is saved in the player's browser and belongs to this web address. A phone sees a notice that the game needs a mouse and keyboard, with "Play anyway".
- Commit, push and deploy only when asked. Never add an APK or any file over 100 MB.

Art: the logo, store picture and font come from the game repo (`Assets/Art/UI/Sticker`, `Docs/ArtSources/UI/tailor-theme/home-background`); the icons from `Docs/ArtSources/UI/app-icon`.
`docs/webgl-hosting/` holds the test records of the old site.
