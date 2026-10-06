// Shared colour palette — warm, slightly desaturated "golden hour Shanghai".

export const P = {
  outline: '#2b1d2a',
  ink: '#1c1622',
  white: '#fbf5ef',
  offWhite: '#e9e1d6',
  shadow: 'rgba(28,18,34,0.28)',

  // people
  skin1: '#f7cfae', skin2: '#e9b48b', skin3: '#c98a5d',
  hairBlack: '#2c2433', hairBrown: '#5b3b2c', hairGrey: '#a8a4ae', hairAuburn: '#7c3d2a',
  blush: '#f09a8c',

  // ground
  paveA: '#b9b3aa', paveB: '#ada79d', paveLine: '#908a80', paveSpeck: '#c9c3b9',
  plazaA: '#e4c996', plazaB: '#d9bb85', plazaLine: '#b8986a',
  tactile: '#e2b53c', tactileHi: '#f3d167', tactileDk: '#b88f25',
  asphalt: '#4d4d59', asphaltB: '#575763', asphaltDk: '#3d3d48',
  curb: '#cfc9bf', curbDk: '#8e887f',
  lane: '#ebe6db', laneY: '#eac04e',
  grassA: '#72b04b', grassB: '#5f9c3e', grassC: '#8cc65c', grassDk: '#4a8434',
  hedge: '#3f7c37', hedgeHi: '#5c9c43', hedgeDk: '#2b5a2c',
  soil: '#6b4a33', soilDk: '#553826',
  water: '#3b9fd6', waterHi: '#93d7f3', waterDk: '#2b77ae', waterDeep: '#235f94',
  stone: '#d9d3c7', stoneDk: '#aaa396', stoneHi: '#efebe3',
  court: '#3f6f73', courtB: '#467a7e', courtOut: '#b0553f',

  // buildings
  brickGrey: '#7f7c89', brickGreyHi: '#9895a0', brickGreyDk: '#6a6774', brickRed: '#a4493b', brickRedDk: '#843a31',
  mortar: '#d6cec1',
  roof: '#403d4b', roofHi: '#5a5667', roofDk: '#2d2b36',
  roofRed: '#7e3a30', roofRedHi: '#9d4c3d', roofRedDk: '#5c2a24',
  concrete: '#c7c3bd', concreteDk: '#a39f98', concreteHi: '#dcd8d2',
  wood: '#a36a3b', woodHi: '#c38751', woodDk: '#7a4b29', woodDeep: '#5b3620',
  lacquer: '#2d2229', brass: '#e2b84f',
  glass: '#8fc3d9', glassDk: '#5f97b3', glassHi: '#d4eef7',
  red: '#d63c3a', redDk: '#9f2b2f', redHi: '#f06a5b',
  gold: '#f2c14e', goldDk: '#c2912e',
  teal: '#2b9a8d', tealDk: '#1d7068', orange: '#ec8b32',

  // metro
  metroRed: '#e2231a', line2: '#8cc63e', line2Dk: '#679a26', line2Hi: '#b4e070',
  steel: '#b8bec8', steelDk: '#858c98', steelHi: '#e1e5ea',
  tileFloor: '#dcdad4', tileFloorB: '#d1cfc8', tileFloorLine: '#bdbab2',
  wallPanel: '#e9e6df', wallPanelDk: '#c9c5bd',
  granite: '#9ea0a6', graniteB: '#92949b', graniteDk: '#7a7c83',

  // store
  checkA: '#e8e4dc', checkB: '#cfd6d9',
  shelf: '#c8ccd2', shelfDk: '#8f96a1',
};

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

// amt > 0 lightens toward white, amt < 0 darkens toward a cool shadow.
export function shade(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  if (amt >= 0) return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
  const k = 1 + amt;
  return rgbToHex(r * k + 18 * -amt, g * k + 8 * -amt, b * k + 30 * -amt);
}

export function mix(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
