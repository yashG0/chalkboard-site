# Chalkboard Website

Static landing page for **[Chalkboard](https://github.com/yashG0/chalkboard)** — an offline desktop whiteboard built with Python, GTK4, and Libadwaita.

**Live site:** [chalkboard.yashgaurkar.me](https://chalkboard.yashgaurkar.me/)

## What's on the page

- **Product-first layout** — Single left edge (`1080px` container), Graphite & Signal Amber palette (`light`, `dark`, and `system` themes), system UI typography plus a subsetted local `Shantell Sans Informal` WOFF2 font (`26 KB`, SIL OFL 1.1).
- **Real native recordings** — Four silent H.264 MP4 clips (`1240×760`, 30 fps) captured from Chalkboard `v2.6.4` on Linux (Wayland):
  - `hero-drag.mp4` (`5.5s`) — dragging a connected node with bound arrows (muted loop with pause control and static poster; no autoplay under `prefers-reduced-motion`).
  - `feat-arrows.mp4` (`5.1s`) — drawing and curving a bound arrow.
  - `feat-text.mp4` (`4.3s`) — inline Pango text wrapping (Latin & Devanagari).
  - `feat-export.mp4` (`3.8s`) — native Export Board dialog.
- **Honest downloads** — One recommended Linux Flatpak download (`v2.6.5`), secondary disclosure for `.deb`, `AppImage`, Source (Meson), and unsigned Windows/macOS preview builds (`v2.7.0-beta.5`), plus collapsed SHA-256 checksums.
- **Collapsed reference** — Keyboard shortcuts (with `Linux / Windows` ↔ `macOS` toggle) and FAQ tucked at the bottom.
- **Accessibility & SEO** — Skip link, semantic landmarks, keyboard-navigable theme switcher & controls, WCAG AA+ caption contrast (`>= 5.56:1`), `prefers-reduced-motion` support, Open Graph/Twitter cards, JSON-LD (`SoftwareApplication`), `robots.txt`, `sitemap.xml`, and `site.webmanifest`.
- **Zero frameworks or build step** — Pure static HTML, CSS, and vanilla JavaScript.

## Structure

```text
chalkboard-site/
├── index.html          # Landing page, SEO tags & JSON-LD
├── styles.css          # Graphite & Signal Amber theme (Light / Dark / System)
├── script.js           # Theme switcher, mobile menu, clip controls, copy & key toggle
├── robots.txt          # Crawler rules
├── sitemap.xml         # Sitemap referencing current v2.6.4 media
├── site.webmanifest    # Web app manifest
├── vercel.json         # Security & cache headers for Vercel
└── assets/
    ├── hero-drag.mp4 + hero-drag-poster.png
    ├── feat-arrows.mp4 + feat-arrows-poster.png
    ├── feat-text.mp4 + feat-text-poster.png
    ├── feat-export.mp4 + feat-export-poster.png
    ├── fonts/
    │   ├── Shantell_Sans-Informal_Regular.woff2  # Subsetted WOFF2 (26 KB)
    │   └── OFL.txt                               # SIL Open Font License 1.1
    └── logo.svg, icon-512.png, apple-touch-icon.png, og-card.png
```

## Preview Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Deployment

Deployed directly as a static site on **Vercel** with no build command or output directory override.

## License

Code and assets correspond to [Chalkboard](https://github.com/yashG0/chalkboard) (GPL-3.0-or-later). The bundled Shantell Sans font subset is licensed under the SIL Open Font License 1.1 (`assets/fonts/OFL.txt`, no Reserved Font Name declared).
