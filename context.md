# Tajnid Map — Project Context

## What it is
A React PWA for door-to-door member visits. Volunteers log in with a secret code, see member locations on a map, build optimised routes, and record visit outcomes. Everything syncs to a Google Sheet in real time.

## Stack
- **Frontend**: React 18 + Vite, deployed on Netlify
- **Map**: Leaflet / react-leaflet (switched from Google Maps — no API key needed)
- **Data**: Google Apps Script web app backed by a Google Sheet ("Members" tab)
- **Proxy**: Netlify Function at `/api/proxy` forwards all requests to Apps Script so the URL stays server-side only
- **Auth**: single shared secret code checked by the Apps Script (`p.token !== SECRET`)

## Key files
| File | Purpose |
|---|---|
| `src/App.jsx` | Root state, filter logic, block pagination |
| `src/api.js` | `fetchMembers` / `updateStatus` via `/api/proxy` |
| `src/geo.js` | Nearest-neighbour sort for route optimisation |
| `src/components/MapViewLeaflet.jsx` | Leaflet map — renders up to 10 pins (one block) |
| `src/components/Toolbar.jsx` | Majlis filter, status filter, block selector, help, refresh |
| `src/components/RoutePanel.jsx` | Slide-in panel listing route stops |
| `src/components/RouteModal.jsx` | Confirm route → open Google Maps (25 stops/tab) |
| `src/components/VisitPanel.jsx` | Bottom sheet checklist: Visited / Not Home / Will Return |
| `src/components/HelpModal.jsx` | In-app guide |
| `netlify/functions/proxy.js` | Serverless proxy to Apps Script |
| `.env.local` | `APPS_SCRIPT_URL` (server-only) |
| `../Code.gs` | Apps Script source — paste into script.google.com |

## Environment variables (`.env.local`)
```
APPS_SCRIPT_URL=https://script.google.com/macros/s/<deployment-id>/exec
```
Apps Script must be deployed as: **Execute as: Me · Who has access: Anyone**

## Secret / login
`tajnid2026mississauga` — defined as `SECRET` in `Code.gs`. If you redeploy the script, paste the new `/exec` URL into `.env.local` and restart `netlify dev`.

## Data model (Google Sheet columns)
`_row`, `name`, `member_code`, `phone`, `email`, `address`, `lat`, `lng`, `majlis`, `musi`, `tanzim`, `visit_status`, `visit_date`

## Block pagination
`BLOCK_SIZE = 10` in `App.jsx`. `visibleMembers` (filtered by Majlis + status) is sliced into blocks of 10. The Toolbar shows a Block selector when there is more than one block. Block resets to 0 on any filter change. This keeps map rendering fast — Leaflet renders ≤10 pins at a time.

## Defaults on load
- Majlis filter defaults to **Mississauga East** (`DEFAULT_MAJLIS` in `App.jsx`)
- Block 1 is always selected first
- Auto-refresh every 60 s

## Running locally
```
cd web
netlify dev        # runs on http://localhost:8888
```
Netlify dev proxies Vite (port 5173) and serves the `/api/proxy` function together.

## Deployment
Netlify — `netlify deploy --prod` or push to main branch (if CI is set up).
Build command: `npm run build` · Publish dir: `dist`

## Known issues / next steps
- "All Majlis" filter renders ALL members — intentionally left without a block guard. Advise users to always pick a Majlis first.
- FitBounds in MapViewLeaflet only fires once on mount (by design — avoids jarring re-fit on every block change). If you switch Majlis and want to re-centre, refresh the page or zoom manually.
- `@react-google-maps/api` is still in package.json but unused — can be removed with `npm uninstall @react-google-maps/api`.
