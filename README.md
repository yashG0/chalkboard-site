# Chalkboard Website

Official landing page for **[Chalkboard](https://github.com/yashG0/chalkboard)** — a fast, offline-first native infinite whiteboard for Linux built with Python, GTK4, and Libadwaita.

**Live site:** [chalkboard.yashgaurkar.me](https://chalkboard.yashgaurkar.me/)

## Features

- **Mobile-first & responsive** — Built with progressive `min-width` CSS breakpoints, an accessible collapsible mobile navigation menu, touch-friendly targets, safe-area inset support, and a viewport-aware screenshot lightbox.
- **System / Light / Dark theme** — 3-way color scheme switcher with zero-FOUC bootstrap, `localStorage` persistence, live `prefers-color-scheme` tracking, and theme-matched hero screenshots.
- **Interactive previews** — Solid / Grid / Dots hero canvas background toggle, tabbed screenshot gallery, tabbed Flatpak / AppImage / Meson install commands with clipboard copy and SHA-256 checksums, and FAQ accordion.
- **SEO & accessibility** — Semantic HTML5, Open Graph & Twitter Card tags, JSON-LD (`SoftwareApplication` and `FAQPage`), `robots.txt`, `sitemap.xml`, `site.webmanifest`, skip link, ARIA landmarks, and `prefers-reduced-motion` support.
- **Zero dependencies** — Pure static HTML, CSS, and vanilla JavaScript. No frameworks or build step required.

## Structure

```text
chalkboard-site/
├── index.html          # Main landing page, SEO metadata & JSON-LD
├── styles.css          # Mobile-first Light / Dark / System stylesheet
├── script.js           # Theme switcher, mobile menu, tabs, lightbox & copy
├── robots.txt          # Search crawler rules
├── sitemap.xml         # XML sitemap
├── site.webmanifest    # Web app manifest
├── vercel.json         # Security & caching headers for Vercel
└── assets/             # App logo, icons, and v2.0.0 screenshots
```

## Preview Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Deployment

Deployed directly as a static site on **Vercel** (`https://chalkboard.yashgaurkar.me/`) with no build command or output directory override needed.

## License

Website assets and code correspond to [Chalkboard](https://github.com/yashG0/chalkboard) (GPL-3.0-or-later).
