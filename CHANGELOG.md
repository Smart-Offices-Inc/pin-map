# Changelog

All notable changes to PinMap are documented here.  
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [Semantic Versioning](https://semver.org/).

---

## [0.1.0] — 2026-02-19

### Added

- Drag-and-drop JSON upload with live parse preview and row-level validation
- Interactive MapLibre GL map with click-to-view pin detail panel
- Basemap switcher (Streets, Bright, Light) powered by OpenFreeMap
- Real-time search/filter across pin name, business, and address fields
- "Open in Google Maps" deep-link from the pin detail panel
- Tile proxy (`/api/tiles/[...path]`) with SSRF validation, auth guard, and HTTP caching
- Persistent on-disk tile cache in the Electron desktop app
- OAuth sign-in via Google, GitHub, and Microsoft Azure AD (web app)
- Electron desktop build with sandboxed renderer, hidden macOS title bar, and macOS traffic-light padding in the navbar
- GitHub Actions release workflow — builds macOS (DMG + ZIP), Windows (NSIS installer), and Linux (AppImage) on tag push
- Content Security Policy, HSTS, and OWASP-aligned security headers

[0.1.0]: https://github.com/Smart-Offices-Inc/pin-map/releases/tag/v0.1.0
