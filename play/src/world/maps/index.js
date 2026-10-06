import peoplesSquare from './peoplesSquare.js';
import convenienceStore from './convenienceStore.js';
import lujiazui from './lujiazui.js';
import frenchConcession from './frenchConcession.js';
import restaurant from './restaurant.js';
import jingan from './jingan.js';
import bund from './bund.js';
import nanjingRoad from './nanjingRoad.js';
import zhongshanPark from './zhongshanPark.js';
import xujiahui from './xujiahui.js';
import towerLobby from './towerLobby.js';
import towerDeck from './towerDeck.js';
import maglevStation from './maglevStation.js';
import maglevTrain from './maglevTrain.js';
import airport from './airport.js';
import airportGate from './airportGate.js';
import arrivals from './arrivals.js';
import xiaoliHome from './xiaoliHome.js';
import laoximenLane from './laoximenLane.js';
import grandpaHome from './grandpaHome.js';
import pharmacyShop from './pharmacyShop.js';
import clothesShop from './clothesShop.js';
import bakeryShop from './bakeryShop.js';
import maglevRoute from './maglevRoute.js';
import { metroMaps } from './metroStations.js';
import './stationExtras.js';
import './storyStreets.js'; // story hooks — must load before streetMaps() runs
import { streetMaps } from './streetGen.js';

export const MAPS = Object.fromEntries(
  [
    peoplesSquare, convenienceStore, lujiazui, frenchConcession, restaurant, jingan, bund,
    nanjingRoad, zhongshanPark, xujiahui,
    towerLobby, towerDeck, maglevStation, maglevTrain, airport, airportGate,
    arrivals, xiaoliHome, laoximenLane, grandpaHome, pharmacyShop, clothesShop, bakeryShop, maglevRoute,
    ...streetMaps(),
    ...metroMaps(),
  ].map((m) => [m.id, m]),
);

// Map ids from older saves → their replacements (the saved position is
// dropped and the new map's spawn is used).
export const MAP_ALIASES = {
  metroConcourse: 'stn_renminguangchang',
  metroPlatform: 'plt_renminguangchang_L2_1',
  metroTrain: 'train_L2',
};
