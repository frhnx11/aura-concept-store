# AURA — concept store

A non-commercial concept e-commerce site for AURA, a contemporary terrain-wear brand. It uses React, Vite, GSAP and Lenis. All data is local: there is no backend, and payments are simulated.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the build
```

The build is a single-page app, so the host must send every route to `index.html`.

## Content

| What | Where |
| --- | --- |
| Products (12), sizes, size chart | `src/data/products.js` |
| Collections, films and shoppable tags, fabric technology | `src/data/content.js` |
| Shipping, discount codes, GST | `src/lib/pricing.js` |
| Brand tokens (colours, fonts) | `src/styles/tokens.css` |

Demo discount codes are `AURA10`, `SUMMIT500` (minimum ₹5,000) and `FIRSTQUEST`. Demo card number: `4111 1111 1111 1111`.

## Media and logo

- **Photos and films:** Pexels, under the Pexels licence; credits are on `/credits`. `npm run media` downloads the picks in `scripts/media-selection.json` and needs `PEXELS_API_KEY` in `.env`, which is gitignored and never shipped to the browser. Videos are re-encoded with ffmpeg.
- **Logo:** redrawn from the brand guide. `scripts/prep-logo-masks.py` prepares the masks, then `npm run logo` traces them to SVG with potrace.
- **Fonts:** Codec Pro by Zetafonts (CC BY-NC, non-commercial only), Anton (OFL) and OpenDyslexic (OFL).

## Demo-only features

- Payments (UPI, card, Cash on Delivery) are simulated and nothing is sent anywhere.
- Virtual fitting recommends a size from your measurements and the size chart. The uploaded photo stays in the browser.
- Garments in the photos are stock imagery, not real AURA products.
