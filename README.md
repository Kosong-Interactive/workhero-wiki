# Comfinette site

The public site of **Comfinette** (React + Vite, hosted on Vercel). It is not a wiki any more: the repo keeps its old name, `workhero-wiki`, and the WorkHero pages are
in Git history (last at `ef33ba0`). The brief is `Docs/ComfinetteWiki.md` in the game repo.

| Route | What it shows |
| --- | --- |
| `/` | The game's Home: logo, measuring tape and store, with Play, which asks for the demo key |
| `/play` | The WebGL game filling the window, with a loading card; asks for the demo key first |
| `/play/webgl` | The game's old address, goes to `/play` |
| anything else | Goes to `/` |

- `npm run dev`: start the site.
- `npm test`: renders both pages, checks the one Play link, that every file they use exists, and that neither the site nor the copied build says WorkHero.
- `npm run build`: typecheck and build. The share picture needs an absolute address: on Vercel it uses the production domain, elsewhere pass `VITE_SITE_URL=https://your-domain.example`.

## Demo key

Everybody uses the same key for now, checked in the browser (`src/demoKey.ts`). The repo is public, so it holds only the key's SHA-256: never write the key itself in it. The key keeps
passers-by out and is no real protection, because the files under `/workhero-html/` stay reachable. To change it, run this with the new key (capitals, no dashes) and put the result in
`DEMO_KEY_HASH`; browsers that had the old key are asked again. `DEMO_KEY=... npm test` checks a key.

```sh
printf %s COMFIXXXXXXXX | shasum -a 256
```

## After a game build

Run from the game repo (the full rule is "WebGL delivery" in its `.claude/rules/tech-stack.md`):

```sh
python3 Docs/Audits/WebGlDelivery20261104/verify_html.py ../_build/workhero-html
npm --prefix ../workhero-wiki run sync:webgl -- "$PWD/../_build/workhero-html"
npm --prefix ../workhero-wiki test
npm --prefix ../workhero-wiki run build
```

- The sync replaces `public/workhero-html` with the whole build and refuses one without the loading messages, the app manifest or the iPhone keyboard guard.
- `.unityweb` files are served as binary **without** `Content-Encoding: br`; the game unpacks them itself. `/workhero-html/*` is always revalidated, and the build's `GUID.txt` is passed as `?v=`.
- The folder name `workhero-html` and the message name `workhero-load` are internal: the game template uses them too.
- The game is saved in the player's browser and belongs to this web address. A phone sees a notice that the game needs a mouse and keyboard, with "Play anyway".
- Commit, push and deploy only when asked. Never add an APK or any file over 100 MB.

Art: the logo, store picture and font come from the game repo (`Assets/Art/UI/Sticker`, `Docs/ArtSources/UI/tailor-theme/home-background`); the icons from `Docs/ArtSources/UI/app-icon`.
`docs/webgl-hosting/` holds the test records of the old site.
