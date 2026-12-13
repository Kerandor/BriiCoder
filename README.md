# ☆ BriiCoder ☆

A custom vector cipher typeface and interactive secret-note translator web app built with **Vite + React + TypeScript**, **Skia PathKit WASM**, and **hydra-synth**.

## Features

- **Custom Vector Font (`BriiCoder`)**: Full A–Z (and matching a–z), digits `0–9`, dev punctuation, and bonus `☆ ★ ♥` glyphs — exported as `.ttf`, `.otf`, and `.woff2`.
- **Live Translator & Symbol Keyboard**: Type English to render BriiCoder live (with Hover-to-Peek), or switch to **Decode Mode** to tap symbols directly off a handwritten paper note.
- **Shareable Secret Note Links (`#note=...`)**: Zero-backend URL-hash secret notes with an animated cipher-scramble decipher reveal and "Try Decoding Myself" mode.
- **Export Styled PNG Postcards**: Render any note at 2× retina resolution onto a Golden Note Card, Dev Terminal Card, or live Hydra Snapshot.
- **Font Gift Box**: One-click downloads for `.ttf` / `.otf` / `.woff2`, live specimen playground, OS install guides, and copyable CSS `@font-face` & VS Code snippets.
- **Decode Practice Game**: Single-symbol flashcards and word-decoding streaks (including custom inside-joke words!).
- **Three Themes**:
  - **Paper Note** (warm golden-cream stationery)
  - **Dev Mode** (dark IDE/terminal)
  - **Secret Hydra Glitch Mode** (`hydra-synth` WebGL shaders — click the `☆` stars in the header 3 times, type `hydra`, or click the hidden `~` in Dev Mode's footer!)

## Development

```bash
npm install
npm run dev
```

### Customizing Welcome Messages & Practice Words
Edit [`src/lib/cipher.ts`](src/lib/cipher.ts):
- Add strings to `WELCOME_MESSAGES` to show a random greeting on each visit.
- Add entries to `PRACTICE_WORDS` to expand the decode challenge.

### Rebuilding the Font
Edit glyph geometry in [`scripts/glyphs.mjs`](scripts/glyphs.mjs) and run:

```bash
npm run build:font
```

This regenerates `public/fonts/BriiCoder-Regular.{ttf,otf,woff2,svg}` automatically.

## Deploying to Cloudflare Workers Static Assets ($0/mo)

`wrangler.jsonc` and `public/_headers` are already configured:

1. In the **Cloudflare Dashboard**, go to **Workers & Pages → Create → Import a repository**.
2. Select **`Kerandor/BriiCoder`** (`main` branch).
3. Set **Build command** to `npm run build` and **Deploy command** to `npx wrangler deploy`.
4. Click **Save and Deploy** — Cloudflare automatically builds and serves `./dist` with immutable font caching.

*(Also works out of the box on Vercel: `npm run build` → `dist`.)*
