# PinMap

Upload a JSON file of location data and visualize it on an interactive map. Available as both a **web app** (Next.js + OAuth) and a **desktop app** (Electron, no login required).

---

## Features

- Drag-and-drop JSON upload with live preview and validation
- Interactive MapLibre GL map with vector and raster basemaps via [OpenFreeMap](https://openfreemap.org)
- Basemap switcher (Streets, Bright, Light)
- Click any pin to view full contact/location details
- Search and filter pins in real time
- Open any location directly in Google Maps
- Persistent on-disk tile cache in the desktop app
- OAuth sign-in (Google, GitHub, Microsoft) in the web app

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
git clone https://github.com/Smart-Offices-Inc/pin-map.git
cd pin-map
npm install
```

### Development

**Web app** (requires OAuth credentials in `.env.local`):

```bash
npm run dev
```

**Desktop app** (no auth required):

```bash
npm run electron:dev
```

### Environment variables (web only)

Create a `.env.local` file:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>

# At least one provider:
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

AZURE_AD_CLIENT_ID=
AZURE_AD_CLIENT_SECRET=
AZURE_AD_TENANT_ID=
```

---

## JSON data format

```json
[
  {
    "name": "Jane Smith",
    "businessName": "Acme Corp",
    "address": "123 Main St, City, State 12345",
    "lat": 37.7749,
    "lng": -122.4194
  }
]
```

Accepted field aliases: `latitude`/`longitude`, `lon`/`long`, `business_name`/`company`.

---

## Building for distribution

```bash
# macOS
npm run electron:dist:mac

# Windows
npm run electron:dist:win

# Linux
npm run electron:dist:linux
```

Releases are also built automatically by the GitHub Actions workflow when a `v*.*.*` tag is pushed.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Web framework | Next.js 15 (App Router) |
| UI | React 19, Tailwind CSS, Lucide |
| Maps | MapLibre GL 4, OpenFreeMap |
| Auth | NextAuth.js v5 |
| Desktop | Electron 34 |
| Language | TypeScript 5 |

---

## License

[MIT](LICENSE) © 2026 Smart Offices Inc.
