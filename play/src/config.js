// Global tuning knobs. Everything visual is measured in "world pixels"
// (the low-res buffer); the renderer scales it up by an integer factor.

export const TILE = 16;
export const SPRITE_W = 16;
export const SPRITE_H = 32;

// UI scenes (encounters, title): target height of the view in world pixels.
// The actual view fills the window at an integer scale close to this.
export const TARGET_VIEW_H = 216;
export const TARGET_VIEW_W_MIN = 240;

// Overworld zoom = CSS px per world px. At 2 a 16px tile is 32 CSS px on
// screen — small, Pokémon-style characters in a big world. − / + cycle it.
export const WORLD_ZOOMS = [1.5, 2, 2.5, 3, 4];
export const DEFAULT_WORLD_ZOOM = 2;
// Never show more than this many tiles across the longer screen side.
export const MAX_VIEW_TILES = 64;
// Rooms floating in the dark zoom in this fraction of the way to filling the screen.
export const ROOM_FILL = 0.5;

export const WALK_SPEED = 4.6; // tiles per second
export const RUN_SPEED = 8.2;
export const BIKE_SPEED = 11; // a shared bike (共享单车)
export const TURN_DELAY = 0.085; // seconds a new direction must be held before walking

// Lexicon mastery: a word becomes "Mastered" after being used correctly in
// this many tasks that were completed without hints.
export const MASTERY_CLEAN_RUNS = 2;

export const PATIENCE_MAX = 100;
export const PATIENCE_PENALTY = 20;
export const CONFIDENCE_GAIN = 16;

export const SAVE_KEY = 'nihao-shanghai.save.v1';
export const SAVE_VERSION = 1;

export const START_MONEY = 20;
