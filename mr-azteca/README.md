# MR AZTECA — cinematic restaurant site

Maximalist one-pager for a traditional Mexican cantina in Montréal.
All five videos are Seedance 2.0 (Higgsfield), 1080p 16:9, generated for this site.

## Run it

Any static server works. Quickest:

```
npx http-server -p 4173
# → http://localhost:4173
```

Or just open `index.html` directly in a browser — everything except smooth-scroll
anchor offsets works from `file://` too.

Note: python's `http.server` does NOT support HTTP Range requests, which breaks
video seeking (the hero scrub). Use `npx http-server`, `npx serve`, nginx, or any
real static host (Netlify / Vercel / Cloudflare Pages are all fine).

## The build

- `index.html` — single page, French-first copy (Bill 96 friendly)
- `assets/css/style.css` — design tokens up top (palette, type, spacing)
- `assets/js/main.js` — GSAP + ScrollTrigger + Lenis engine
- `assets/js/vendor/` — gsap 3.13, ScrollTrigger, lenis (pinned local copies)
- `assets/fonts/` — Shrikhand, Archivo (400/500/700/900), Permanent Marker (woff2)

### Signature interactions
- **Hero scrub**: the golden-hour cantina dolly is pinned for one viewport of
  scroll (≈2 scroll gestures) and its `currentTime` is mapped to scroll progress —
  you literally scroll the camera down the aisle, the title splits, and you land in
  the next section. Touch devices get an ambient autoplay loop + parallax instead.
- **Papel picado progress**: the garland across the top is the scroll progress
  bar — flags fill with color as you go, and sway with scroll velocity.
- **Le Goût**: pinned horizontal gallery (desktop), 4 dishes = 4 course beats,
  each with its own video plate. Stacks vertically on mobile.
- Velocity-skew marquees, line-mask manifesto reveals, parallax hand-drawn
  stickers, ticket-style reservation card with stamp animation.
- `prefers-reduced-motion`: all choreography off, everything visible, videos loop.

Dev tip: append `?testmedia` to the URL to point all five videos at local
placeholder files in `assets/media/test-*.webm` (handy for offline layout work).

## Videos

`assets/js/main.js` → the `MEDIA` map at the top points at the Higgsfield CDN.
For production, self-host them:

```
cd assets/media
curl -O https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163822_79d53409-18b4-40de-9682-b3d6857705d7.mp4
curl -O https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163850_b9623e0c-0a3f-4afb-b3d7-81c034227f83.mp4
curl -O https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163917_0cae2fa7-dc61-4350-87f9-69945b45eabb.mp4
curl -O https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_163944_05a75b62-2695-4439-ab0e-b52151b925bd.mp4
curl -O https://d8j0ntlcm91z4.cloudfront.net/user_3EyXMrtk5KB0eAp2roqslQ0YC7A/hf_20260710_164010_9fc9fd8a-ef92-4005-9d9d-6343dd2c9354.mp4
```

then rename and point `MEDIA` at `assets/media/<file>.mp4`.
(hero = 163822 · tacos = 163850 · mole = 163917 · margarita = 163944 · churros = 164010)

Tip for the hero: `ffmpeg -i hero.mp4 -g 8 -crf 20 hero-scrub.mp4` re-encodes with
dense keyframes → noticeably smoother scroll-seeking.

## Reservation form

Front-end demo: validates, then shows the stamped "¡Nos vemos!" ticket.
To make it real, wire the `submit` handler in `initForm()` (bottom of `main.js`)
to your backend / OpenTable / Libro / a simple `fetch()` to a serverless endpoint.
