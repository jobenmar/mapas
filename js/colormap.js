/**
 * Color mappings and historical data for European powers, XV–XVII centuries.
 * Keys are lowercase substrings matched against GeoJSON feature NAME properties.
 */

const POWER_COLORS = {
  // Ottoman Empire
  'ottoman':              '#8B1C1C',

  // Holy Roman Empire / Habsburg
  'holy roman':           '#B8860B',
  'habsburg':             '#B8860B',
  'austria':              '#B8860B',

  // France
  'france':               '#1B4F9A',

  // Iberian
  'castile':              '#C60B1E',
  'spain':                '#C60B1E',
  'aragon':               '#D4761B',
  'navarre':              '#E8A838',
  'portugal':             '#006400',

  // British Isles
  'england':              '#CF142B',
  'britain':              '#CF142B',
  'scotland':             '#003F9E',
  'ireland':              '#169B62',

  // Italian States
  'venice':               '#007B82',
  'genoa':                '#8B2635',
  'milan':                '#4169E1',
  'naples':               '#E07B39',
  'sicily':               '#E84855',
  'papal':                '#CCAA00',
  'florence':             '#7B2D8B',
  'tuscany':              '#7B2D8B',
  'savoy':                '#5C4033',
  'ferrara':              '#6B4C11',
  'mantua':               '#5A6940',

  // Balkans / Eastern Med
  'byzantine':            '#6B2D8B',
  'eastern roman':        '#6B2D8B',
  'greek':                '#1565C0',
  'serbia':               '#1C2E6E',
  'bosnia':               '#3D5A80',
  'albania':              '#D73030',
  'wallachia':            '#8B4513',
  'moldavia':             '#A0522D',
  'bulgaria':             '#1B5E20',
  'ragusa':               '#C9AE5D',

  // Eastern Europe
  'poland':               '#DC143C',
  'lithuania':            '#228B22',
  'bohemia':              '#8A2BE2',
  'moravia':              '#7B68EE',
  'hungary':              '#00693E',
  'transylvania':         '#556B2F',
  'croatia':              '#CC3333',

  // Nordic
  'sweden':               '#006AA7',
  'denmark':              '#C60C30',
  'norway':               '#EF2B2D',
  'finland':              '#003580',

  // Baltic / German Orders
  'teutonic':             '#455A64',
  'livonia':              '#546E7A',
  'prussia':              '#607D8B',
  'riga':                 '#78909C',

  // Russia / Muscovy
  'russia':               '#1A237E',
  'muscovy':              '#283593',
  'novgorod':             '#3949AB',
  'tver':                 '#5C6BC0',

  // North Africa / Near East edges
  'mamluk':               '#795548',
  'egypt':                '#795548',
  'morocco':              '#5D4037',
  'tunisi':               '#6D4C41',
  'algier':               '#4E342E',
  'tripol':               '#3E2723',
  'safavid':              '#4A235A',
  'persia':               '#4A235A',

  // Fallback
  '_default':             '#3D4F5E',
};

/** Return a fill color for a territory name. */
function getTerritoryColor(name) {
  if (!name) return POWER_COLORS['_default'];
  const lower = name.toLowerCase();
  for (const [key, color] of Object.entries(POWER_COLORS)) {
    if (key === '_default') continue;
    if (lower.includes(key)) return color;
  }
  return hashColor(name);
}

/** Generate a consistent muted color from any string. */
function hashColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 35%, 30%)`;
}

// ─── Legend entries (shown in sidebar) ────────────────────────────────────────

const LEGEND_POWERS = [
  { name: 'Ottoman Empire',       color: POWER_COLORS['ottoman'] },
  { name: 'Holy Roman Empire',    color: POWER_COLORS['holy roman'] },
  { name: 'France',               color: POWER_COLORS['france'] },
  { name: 'Spain / Castile',      color: POWER_COLORS['castile'] },
  { name: 'Portugal',             color: POWER_COLORS['portugal'] },
  { name: 'England',              color: POWER_COLORS['england'] },
  { name: 'Poland–Lithuania',     color: POWER_COLORS['poland'] },
  { name: 'Venice',               color: POWER_COLORS['venice'] },
  { name: 'Papal States',         color: POWER_COLORS['papal'] },
  { name: 'Sweden',               color: POWER_COLORS['sweden'] },
  { name: 'Denmark',              color: POWER_COLORS['denmark'] },
  { name: 'Muscovy / Russia',     color: POWER_COLORS['muscovy'] },
  { name: 'Byzantine Empire',     color: POWER_COLORS['byzantine'] },
  { name: 'Hungary',              color: POWER_COLORS['hungary'] },
  { name: 'Teutonic / Baltic',    color: POWER_COLORS['teutonic'] },
];

// ─── Intermediate historical events (between snapshot years) ──────────────────

const TIMELINE_EVENTS = [
  {
    year: 1453,
    title: 'Fall of Constantinople',
    mapYear: 1500,
    events: [
      'Ottoman Sultan Mehmed II conquers Constantinople (29 May 1453)',
      'End of the Byzantine Empire — last Roman successor state extinguished',
      'Greek scholars flee to Italy, fueling the Italian Renaissance',
      'Ottoman control of Asian trade routes accelerates European oceanic exploration',
    ],
  },
  {
    year: 1492,
    title: 'New World & End of the Reconquista',
    mapYear: 1500,
    events: [
      'Columbus reaches the Caribbean (12 October 1492)',
      'Fall of Granada — Reconquista complete; Moors and Jews expelled from Spain',
      'Treaty of Tordesillas (1494) divides Atlantic exploration between Spain and Portugal',
      'Opening of the Columbian Exchange transforms European economies and diets',
    ],
  },
  {
    year: 1517,
    title: 'Protestant Reformation',
    mapYear: 1600,
    events: [
      'Martin Luther posts his 95 Theses in Wittenberg (31 October 1517)',
      'Western Christendom fractures — Lutheranism, Calvinism, Anglicanism emerge',
      'German princes adopt Lutheranism, fragmenting Holy Roman Empire politics',
      'Swiss Confederation and Scandinavian kingdoms turn Protestant',
    ],
  },
  {
    year: 1545,
    title: 'Counter-Reformation & Habsburg Zenith',
    mapYear: 1600,
    events: [
      'Council of Trent opens (1545–1563) — Catholic Church launches Counter-Reformation',
      'Charles V rules Spain, the HRE, Naples, Sicily, and the Americas simultaneously',
      'Habsburg–Valois Italian Wars end with Peace of Cateau-Cambrésis (1559)',
      'Potosí silver floods Europe, triggering the Price Revolution',
    ],
  },
  {
    year: 1571,
    title: 'Battle of Lepanto',
    mapYear: 1600,
    events: [
      'Holy League crushes the Ottoman fleet at Lepanto (7 October 1571)',
      'Ottoman naval supremacy in the western Mediterranean broken',
      'Dutch Revolt intensifies — northern provinces declare independence (1581)',
      'Ivan the Terrible\'s Oprichnina consolidates autocratic Muscovite rule',
    ],
  },
  {
    year: 1618,
    title: 'Thirty Years\' War Begins',
    mapYear: 1700,
    events: [
      'Defenestration of Prague sparks the Thirty Years\' War (May 1618)',
      'Religious and dynastic conflict engulfs the Holy Roman Empire',
      'Denmark, Sweden, France, and Spain drawn into pan-European devastation',
      'Central Europe loses an estimated 25–40 % of its population',
    ],
  },
  {
    year: 1648,
    title: 'Peace of Westphalia',
    mapYear: 1700,
    events: [
      'Peace of Westphalia ends the Thirty Years\' War (24 October 1648)',
      'Founding document of modern state sovereignty and international law',
      'Dutch Republic and Swiss Confederation gain formal independence',
      'France and Sweden emerge dominant; Habsburg hegemony permanently broken',
    ],
  },
];

// ─── Historical context by snapshot year ──────────────────────────────────────

const HISTORICAL_CONTEXT = {
  1400: {
    century: 'XIV–XV Century',
    headline: 'The Late Medieval World',
    events: [
      'Byzantine Empire reduced to Constantinople and a few coastal cities',
      'Ottoman Turks consolidate hold on the Balkans after Nicopolis (1396)',
      'Teutonic Order dominates the Baltic coast',
      'Hundred Years\' War (1337–1453) ravages France and England',
      'Duchy of Burgundy emerges as a major power between France and the Empire',
      'Timur (Tamerlane) briefly halts Ottoman expansion at Ankara (1402)',
    ],
  },
  1500: {
    century: 'XV–XVI Century',
    headline: 'Dawn of the Early Modern Era',
    events: [
      'Fall of Constantinople to the Ottomans (1453) — end of the Byzantine Empire',
      'Spain unified: Isabella of Castile & Ferdinand of Aragon (1469)',
      'Columbus reaches the Americas (1492); Treaty of Tordesillas (1494)',
      'Charles VIII of France invades Italy — Italian Wars begin (1494)',
      'Ottoman expansion into Anatolia and Arab lands under Selim I',
      'Teutonic Order weakened; Poland–Lithuania dominant in the East',
    ],
  },
  1600: {
    century: 'XVI–XVII Century',
    headline: 'Age of Reformation and Empire',
    events: [
      'Protestant Reformation (1517) fragments Central Europe religiously and politically',
      'Charles V (Habsburg) rules Spain, the HRE, Naples, and the Americas',
      'Battle of Lepanto (1571) halts Ottoman naval expansion in the Mediterranean',
      'Dutch Revolt — the Northern Netherlands declares independence (1581)',
      'Philip II of Spain at the height of his power; Armada defeated (1588)',
      'Ottoman Empire reaches its greatest territorial extent under Suleiman the Magnificent',
    ],
  },
  1700: {
    century: 'XVII–XVIII Century',
    headline: 'Wars, Treaties and New Powers',
    events: [
      'Thirty Years\' War (1618–1648) devastates the Holy Roman Empire',
      'Peace of Westphalia (1648) reshapes European borders and sovereignty',
      'Louis XIV of France — the "Sun King" — dominates Europe',
      'Sweden controls the Baltic Sea (Swedish Empire)',
      'Second Ottoman siege of Vienna fails (1683); Ottoman retreat begins',
      'Rise of England, the Dutch Republic, and Brandenburg-Prussia',
    ],
  },
};
