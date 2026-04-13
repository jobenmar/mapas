/**
 * European Historical Map — XV to XVII centuries
 * Data: aourednik/historical-basemaps (CC BY-SA 4.0)
 */

// ─── Configuration ────────────────────────────────────────────────────────────

const SNAPSHOT_YEARS = [1400, 1500, 1600, 1700];

const RAW_BASE =
  'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/';

// European bounding box for centroid filtering
const EU_BOUNDS = { minLon: -25, maxLon: 55, minLat: 28, maxLat: 74 };

// ─── State ────────────────────────────────────────────────────────────────────

const state = {
  yearIndex: 0,
  data: {},          // { year: GeoJSON FeatureCollection }
  isPlaying: false,
  playTimer: null,
};

// ─── D3 globals ──────────────────────────────────────────────────────────────

let svg, g, projection, pathGen, zoom;

// ─── Bootstrap ────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async () => {
  initMap();
  initTimeline();
  initControls();
  await loadAllYears();
  renderYear(SNAPSHOT_YEARS[0]);
  buildLegend();
  document.getElementById('loading').style.display = 'none';
});

// ─── Map setup ────────────────────────────────────────────────────────────────

function initMap() {
  const wrapper = document.getElementById('map-wrapper');
  const W = wrapper.clientWidth;
  const H = wrapper.clientHeight;

  // Scale chosen so Europe fills the viewport comfortably
  const scale = Math.min(W, H) * 1.35;

  projection = d3.geoMercator()
    .center([18, 52])
    .scale(scale)
    .translate([W / 2, H / 2]);

  pathGen = d3.geoPath().projection(projection);

  svg = d3.select('#map')
    .attr('width', W)
    .attr('height', H);

  // Ocean
  svg.append('rect')
    .attr('id', 'ocean')
    .attr('width', W)
    .attr('height', H)
    .attr('fill', '#16384f');

  // Territory group (zoom target)
  g = svg.append('g').attr('id', 'territories');

  // Zoom & pan
  zoom = d3.zoom()
    .scaleExtent([0.4, 12])
    .on('zoom', (event) => g.attr('transform', event.transform));

  svg.call(zoom);

  // Double-click resets zoom
  svg.on('dblclick.zoom', null);
  svg.on('dblclick', () => {
    svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity);
  });
}

// ─── Data loading ─────────────────────────────────────────────────────────────

async function loadAllYears() {
  const loading = document.getElementById('loading');
  let loaded = 0;
  const total = SNAPSHOT_YEARS.length;

  const updateProgress = () => {
    loading.textContent = `Loading historical maps… ${loaded}/${total}`;
  };
  updateProgress();

  const results = await Promise.allSettled(
    SNAPSHOT_YEARS.map(async (year) => {
      const res = await fetch(`${RAW_BASE}world_${year}.geojson`);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${year}`);
      state.data[year] = await res.json();
      loaded++;
      updateProgress();
    })
  );

  const failed = results
    .map((r, i) => (r.status === 'rejected' ? SNAPSHOT_YEARS[i] : null))
    .filter(Boolean);

  if (failed.length) {
    console.warn('Failed to load years:', failed);
  }
}

// ─── Rendering ────────────────────────────────────────────────────────────────

function renderYear(year) {
  const geojson = state.data[year];
  if (!geojson) {
    showError(`No data available for ${year}.`);
    return;
  }

  // Keep only features whose centroid falls inside our European bounding box
  const features = geojson.features.filter((f) => {
    if (!f.geometry) return false;
    try {
      const [lon, lat] = d3.geoCentroid(f);
      return (
        lon >= EU_BOUNDS.minLon && lon <= EU_BOUNDS.maxLon &&
        lat >= EU_BOUNDS.minLat && lat <= EU_BOUNDS.maxLat
      );
    } catch {
      return false;
    }
  });

  // Join with fade-in transition
  const paths = g.selectAll('path.territory').data(features, (d) => featureKey(d));

  // Exit
  paths.exit()
    .transition().duration(400)
    .attr('opacity', 0)
    .remove();

  // Enter + update
  paths.enter()
    .append('path')
    .attr('class', 'territory')
    .attr('d', pathGen)
    .attr('fill', (d) => getTerritoryColor(getName(d)))
    .attr('stroke', '#09202e')
    .attr('stroke-width', 0.5)
    .attr('opacity', 0)
    .on('mouseover', onTerritorHover)
    .on('mousemove', onTerritorMove)
    .on('mouseout', onTerritoryOut)
    .on('click', onTerritoryClick)
    .transition().duration(500)
    .attr('opacity', 1)
    .merge(paths)
    .transition().duration(500)
    .attr('d', pathGen)
    .attr('fill', (d) => getTerritoryColor(getName(d)));

  updateYearUI(year);
}

// ─── Event handlers ───────────────────────────────────────────────────────────

function onTerritorHover(event, d) {
  d3.select(this)
    .raise()
    .attr('stroke', '#ffffff')
    .attr('stroke-width', 1.5);

  const name = getName(d);
  showTooltip(event, name);
  updateInfoCard(name);
}

function onTerritorMove(event) {
  moveTooltip(event);
}

function onTerritoryOut() {
  d3.select(this)
    .attr('stroke', '#09202e')
    .attr('stroke-width', 0.5);
  hideTooltip();
  resetInfoCard();
}

function onTerritoryClick(event, d) {
  // Zoom in to clicked territory
  const [[x0, y0], [x1, y1]] = pathGen.bounds(d);
  const dx = x1 - x0, dy = y1 - y0;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const wrapper = document.getElementById('map-wrapper');
  const W = wrapper.clientWidth, H = wrapper.clientHeight;
  const scale = Math.min(8, 0.8 / Math.max(dx / W, dy / H));
  svg.transition().duration(700).call(
    zoom.transform,
    d3.zoomIdentity
      .translate(W / 2, H / 2)
      .scale(scale)
      .translate(-cx, -cy)
  );
  event.stopPropagation();
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

function showTooltip(event, text) {
  const tip = document.getElementById('tooltip');
  tip.textContent = text;
  tip.classList.remove('hidden');
  moveTooltip(event);
}

function moveTooltip(event) {
  const tip = document.getElementById('tooltip');
  tip.style.left = (event.pageX + 14) + 'px';
  tip.style.top  = (event.pageY - 12) + 'px';
}

function hideTooltip() {
  document.getElementById('tooltip').classList.add('hidden');
}

// ─── Info card ────────────────────────────────────────────────────────────────

function updateInfoCard(name) {
  document.getElementById('info-name').textContent = name;
  document.getElementById('info-ruler').textContent = getRulerLabel(name);
}

function resetInfoCard() {
  document.getElementById('info-name').textContent = 'Hover over a territory';
  document.getElementById('info-ruler').textContent = '';
}

function getRulerLabel(name) {
  const lower = name.toLowerCase();
  const labels = {
    'ottoman':    'Ottoman Empire (Sultanate)',
    'holy roman': 'Holy Roman Empire',
    'habsburg':   'Habsburg Monarchy',
    'france':     'Kingdom of France',
    'castile':    'Crown of Castile',
    'aragon':     'Crown of Aragon',
    'spain':      'Kingdom of Spain',
    'portugal':   'Kingdom of Portugal',
    'england':    'Kingdom of England',
    'scotland':   'Kingdom of Scotland',
    'ireland':    'Lordship / Kingdom of Ireland',
    'poland':     'Kingdom of Poland',
    'lithuania':  'Grand Duchy of Lithuania',
    'venice':     'Republic of Venice',
    'genoa':      'Republic of Genoa',
    'papal':      'Papal States',
    'naples':     'Kingdom of Naples',
    'sicily':     'Kingdom of Sicily',
    'florence':   'Republic / Duchy of Florence',
    'hungary':    'Kingdom of Hungary',
    'bohemia':    'Kingdom of Bohemia',
    'byzantine':  'Byzantine (Eastern Roman) Empire',
    'sweden':     'Kingdom of Sweden',
    'denmark':    'Kingdom of Denmark',
    'norway':     'Kingdom of Norway',
    'muscovy':    'Grand Duchy of Muscovy',
    'russia':     'Tsardom of Russia',
    'novgorod':   'Republic of Novgorod',
    'teutonic':   'Teutonic Order',
    'wallachia':  'Principality of Wallachia',
    'moldavia':   'Principality of Moldavia',
    'serbia':     'Despotate of Serbia',
    'savoy':      'Duchy of Savoy',
    'milan':      'Duchy of Milan',
    'burgundy':   'Duchy of Burgundy',
    'prussia':    'Duchy / Kingdom of Prussia',
    'transylvania': 'Principality of Transylvania',
  };
  for (const [key, label] of Object.entries(labels)) {
    if (lower.includes(key)) return label;
  }
  return '';
}

// ─── Timeline ─────────────────────────────────────────────────────────────────

function initTimeline() {
  const slider = document.getElementById('year-slider');
  const markers = document.getElementById('year-markers');
  const eventMarkers = document.getElementById('event-markers');

  const minYear = SNAPSHOT_YEARS[0];
  const maxYear = SNAPSHOT_YEARS[SNAPSHOT_YEARS.length - 1];
  const yearSpan = maxYear - minYear;

  SNAPSHOT_YEARS.forEach((year, i) => {
    const pct = (i / (SNAPSHOT_YEARS.length - 1)) * 100;
    const m = document.createElement('div');
    m.className = 'year-marker';
    m.textContent = year;
    m.style.left = pct + '%';
    markers.appendChild(m);
  });

  TIMELINE_EVENTS.forEach((evt) => {
    const pct = ((evt.year - minYear) / yearSpan) * 100;
    const m = document.createElement('div');
    m.className = 'event-marker';
    m.style.left = pct + '%';
    m.title = `${evt.year}: ${evt.title}`;

    const dot = document.createElement('div');
    dot.className = 'event-marker-dot';

    const label = document.createElement('div');
    label.className = 'event-marker-year';
    label.textContent = evt.year;

    m.appendChild(dot);
    m.appendChild(label);
    m.addEventListener('click', () => showEventContext(evt));
    eventMarkers.appendChild(m);
  });

  slider.addEventListener('input', (e) => {
    state.yearIndex = parseInt(e.target.value, 10);
    renderYear(SNAPSHOT_YEARS[state.yearIndex]);
  });
}

function initControls() {
  document.getElementById('btn-prev').addEventListener('click', stepYear(-1));
  document.getElementById('btn-next').addEventListener('click', stepYear(+1));
  document.getElementById('btn-play').addEventListener('click', togglePlay);
  document.getElementById('btn-reset-zoom').addEventListener('click', resetZoom);
}

function stepYear(delta) {
  return () => {
    const next = state.yearIndex + delta;
    if (next < 0 || next >= SNAPSHOT_YEARS.length) return;
    state.yearIndex = next;
    document.getElementById('year-slider').value = state.yearIndex;
    renderYear(SNAPSHOT_YEARS[state.yearIndex]);
  };
}

function togglePlay() {
  state.isPlaying = !state.isPlaying;
  const btn = document.getElementById('btn-play');
  btn.textContent = state.isPlaying ? '⏸' : '▶';
  btn.title = state.isPlaying ? 'Pause' : 'Play';

  if (state.isPlaying) {
    state.playTimer = setInterval(() => {
      const next = state.yearIndex + 1;
      if (next >= SNAPSHOT_YEARS.length) {
        // Loop back
        state.yearIndex = 0;
      } else {
        state.yearIndex = next;
      }
      document.getElementById('year-slider').value = state.yearIndex;
      renderYear(SNAPSHOT_YEARS[state.yearIndex]);
    }, 2500);
  } else {
    clearInterval(state.playTimer);
  }
}

function resetZoom() {
  svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity);
}

// ─── Year UI updates ──────────────────────────────────────────────────────────

function updateYearUI(year) {
  const ctx = HISTORICAL_CONTEXT[year];
  document.getElementById('current-year').textContent   = year;
  document.getElementById('century-label').textContent  = ctx ? ctx.century : '';
  document.getElementById('headline-text').textContent  = ctx ? ctx.headline : '';

  // Events list
  const el = document.getElementById('events-list');
  if (ctx && ctx.events.length) {
    el.innerHTML = ctx.events
      .map((e) => `<li>${e}</li>`)
      .join('');
  } else {
    el.innerHTML = '';
  }
}

function showEventContext(evt) {
  // Show nearest snapshot on the map
  const mapYearIdx = SNAPSHOT_YEARS.indexOf(evt.mapYear);
  if (mapYearIdx !== -1 && mapYearIdx !== state.yearIndex) {
    state.yearIndex = mapYearIdx;
    document.getElementById('year-slider').value = state.yearIndex;
    renderYear(SNAPSHOT_YEARS[state.yearIndex]);
  }

  // Override the year/headline/events display with this event's data
  document.getElementById('current-year').textContent = evt.year;
  document.getElementById('century-label').textContent = '';
  document.getElementById('headline-text').textContent = evt.title;
  const el = document.getElementById('events-list');
  el.innerHTML = evt.events.map((e) => `<li>${e}</li>`).join('');
}

// ─── Legend ───────────────────────────────────────────────────────────────────

function buildLegend() {
  const container = document.getElementById('legend-items');
  container.innerHTML = LEGEND_POWERS.map(({ name, color }) => `
    <div class="legend-item">
      <span class="legend-swatch" style="background:${color}"></span>
      <span class="legend-label">${name}</span>
    </div>
  `).join('');
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getName(feature) {
  const p = feature.properties;
  return p.NAME || p.name || p.ADMIN || p.admin || p.CNTRY_NAME || 'Unknown';
}

function featureKey(feature) {
  // Stable key per feature for D3 data join
  return getName(feature) + (feature.id || '');
}

function showError(msg) {
  const loading = document.getElementById('loading');
  loading.style.display = 'block';
  loading.textContent = msg;
}

// ─── Resize ───────────────────────────────────────────────────────────────────

window.addEventListener('resize', () => {
  const wrapper = document.getElementById('map-wrapper');
  const W = wrapper.clientWidth;
  const H = wrapper.clientHeight;
  const scale = Math.min(W, H) * 1.35;

  projection.scale(scale).translate([W / 2, H / 2]);
  pathGen = d3.geoPath().projection(projection);

  svg.attr('width', W).attr('height', H);
  svg.select('#ocean').attr('width', W).attr('height', H);
  g.selectAll('path.territory').attr('d', pathGen);
});
