# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the project

This is a client-side-only web application — no build step required. Because it fetches external GeoJSON files, it **must be served over HTTP** (file:// will be blocked by CORS). Start any static server from the repo root:

```bash
python3 -m http.server 8080
# or
npx serve .
# then open http://localhost:8080
```

## Architecture

### Data flow

```
External GeoJSON (GitHub CDN)
  └── fetched on load for years 1400, 1500, 1600, 1700
       └── app.js filters features to European bounding box
            └── D3 renders SVG paths via geoMercator projection
                 └── colormap.js maps territory names → fill colors
```

### File roles

| File | Purpose |
|---|---|
| `index.html` | App shell; layout with header, map, sidebar, and timeline footer |
| `css/style.css` | All styling; CSS custom properties in `:root` control the color theme |
| `js/colormap.js` | `POWER_COLORS` map, `getTerritoryColor()`, `LEGEND_POWERS`, and `HISTORICAL_CONTEXT` per year |
| `js/app.js` | D3 map init, GeoJSON loading, rendering, timeline, zoom, and event handlers |

### GeoJSON source

Data is fetched at runtime from the `aourednik/historical-basemaps` repository (CC BY-SA 4.0):

```
https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_{YEAR}.geojson
```

Available snapshot years used: **1400, 1500, 1600, 1700**.

Each GeoJSON feature has a `NAME` property (polity/territory name). `getTerritoryColor()` in `colormap.js` does a case-insensitive substring match against `POWER_COLORS` keys; unmatched territories get a deterministic hash-based color.

### Adding a new snapshot year

1. Verify the file exists in the upstream repo (`world_1450.geojson`, etc.).
2. Add the year to `SNAPSHOT_YEARS` in `app.js`.
3. Update the slider's `max` attribute in `index.html` (`max` = `SNAPSHOT_YEARS.length - 1`).
4. Add a `HISTORICAL_CONTEXT[year]` entry in `colormap.js`.

### Projection and zoom

The map uses `d3.geoMercator()` centered at `[18, 52]` with a scale derived from `Math.min(width, height) * 1.35`. Scroll-to-zoom and drag-to-pan are wired via `d3.zoom()`. Clicking a territory zooms into its bounding box; double-clicking the map resets zoom.

## Key design decisions

- **No framework / no build tool** — intentional; keeps the project portable and zero-config.
- **Runtime fetching** — avoids committing large GeoJSON blobs; trade-off is a network dependency on first load.
- **Centroid filtering** — instead of clipping polygons (expensive), features whose centroid falls outside the European bounding box are simply excluded. This is fast but means territories straddling the boundary may appear or disappear as you pan.
