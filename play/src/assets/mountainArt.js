// Stage II tiles: the slopes of Vesuvius (in 79 a green mountain covered in
// vineyards), dirt paths, rock faces with caves, and the robbers' cave inside.
// Registers into the shared tile table, like romanArt.js.
//
// Tile chars: η path · ζ vines · θ rock · ϑ cave mouth · ϰ cave floor · ϖ fire · ϡ hay

import { TILE_DEFS } from './tileArt.js';

const M = {
  grass: '#7a9a4f', grassB: '#6c8c45', grassHi: '#93b062',
  dirt: '#b48a5a', dirtB: '#a37a4c', dirtDk: '#8a6540',
  rock: '#6e655c', rockB: '#7d7369', rockDk: '#4e4740', rockHi: '#9a8f82',
  cave: '#2a2320', caveB: '#352c28',
  vine: '#3f7c37', vineDk: '#2b5a2c', grape: '#5a2f6a', stake: '#7a5332',
  fire: '#e07a30', fireHi: '#f2c14e', ash: '#5a5452',
  hay: '#d6b86a', hayDk: '#b8964a',
};

const ROCK = 'θϑ';

function grass(p, c) {
  p.rect(0, 0, 16, 16, M.grass);
  p.speckle(0, 0, 16, 16, [M.grassB, M.grassHi], 0.1, c.rand);
}

Object.assign(TILE_DEFS, {
  'η': {
    name: 'dirt-path', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, M.dirt);
      p.speckle(0, 0, 16, 16, [M.dirtB, M.dirtDk], 0.1, c.rand);
      // grassy edges where the path meets the slope
      const edge = (ch) => !'ηϑ'.includes(ch);
      if (edge(c.n(0, -1))) p.hline(0, 15, 0, M.grassB);
      if (edge(c.n(0, 1))) p.hline(0, 15, 15, M.grassB);
      if (edge(c.n(-1, 0))) p.vline(0, 0, 15, M.grassB);
      if (edge(c.n(1, 0))) p.vline(15, 0, 15, M.grassB);
    },
  },
  'ζ': {
    name: 'vines', solid: true,
    draw(p, c) {
      grass(p, c);
      p.vline(3, 2, 15, M.stake);
      p.vline(12, 2, 15, M.stake);
      p.hline(1, 14, 4, M.stake); // the trellis wire
      p.rect(1, 3, 14, 6, M.vine);
      p.speckle(1, 3, 14, 6, [M.vineDk], 0.25, c.rand);
      if ((c.tx + c.ty) % 2 === 0) { p.rect(5, 8, 2, 3, M.grape); p.rect(10, 9, 2, 3, M.grape); }
    },
  },
  'θ': {
    name: 'rock', solid: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, M.rock);
      p.speckle(0, 0, 16, 16, [M.rockB, M.rockDk], 0.12, c.rand);
      if (c.rand() < 0.5) p.hline(2, 9, 5 + Math.floor(c.rand() * 6), M.rockDk);
      if (!ROCK.includes(c.n(0, -1))) p.hline(0, 15, 0, M.rockHi);
      if (!ROCK.includes(c.n(0, 1))) { p.rect(0, 13, 16, 3, M.rockDk); }
    },
  },
  'ϑ': {
    name: 'cave-mouth', surface: 'stone',
    draw(p) {
      p.rect(0, 0, 16, 16, M.rock);
      p.ellipse(8, 11, 7, 9, M.cave);
      p.rect(1, 11, 14, 5, M.cave);
      p.hline(2, 13, 15, M.dirtDk);
    },
  },
  'ϰ': {
    name: 'cave-floor', surface: 'stone',
    draw(p, c) {
      p.rect(0, 0, 16, 16, M.caveB);
      p.speckle(0, 0, 16, 16, [M.cave, M.rockDk], 0.12, c.rand);
    },
  },
  'ϖ': {
    name: 'campfire', solid: true, animated: true,
    draw(p, c) {
      p.rect(0, 0, 16, 16, M.caveB);
      p.ellipse(8, 12, 6, 3, M.ash);
      p.rect(3, 11, 10, 2, '#5a3b22'); // logs
      const k = c.frame ?? 0;
      p.ellipse(8, 8 - (k % 2), 4, 5, M.fire);
      p.ellipse(8, 9, 2, 3, M.fireHi);
    },
  },
  'ϡ': {
    name: 'hay', surface: 'grass',
    draw(p, c) {
      p.rect(0, 0, 16, 16, M.hay);
      for (let i = 0; i < 10; i++) {
        const x = Math.floor(c.rand() * 15), y = Math.floor(c.rand() * 15);
        p.hline(x, Math.min(15, x + 2), y, M.hayDk);
      }
    },
  },
  'γ': { name: 'hillside', surface: 'grass', draw: grass },
});
