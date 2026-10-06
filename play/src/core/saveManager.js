// Save/load to localStorage, plus JSON export/import for backups.

import { SAVE_KEY, SAVE_VERSION } from '../config.js';

export class SaveManager {
  constructor(key = SAVE_KEY) {
    this.key = key;
  }

  hasSave() {
    try {
      return Boolean(localStorage.getItem(this.key));
    } catch {
      return false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data?.version === SAVE_VERSION ? data : null;
    } catch (err) {
      console.warn('[save] could not read save', err);
      return null;
    }
  }

  save(state) {
    try {
      state.version = SAVE_VERSION;
      state.savedAt = new Date().toISOString();
      localStorage.setItem(this.key, JSON.stringify(state));
      return true;
    } catch (err) {
      console.warn('[save] could not write save', err);
      return false;
    }
  }

  clear() {
    try {
      localStorage.removeItem(this.key);
    } catch {
      /* private mode – nothing to clear */
    }
  }

  exportFile(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihao-shanghai-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async importFile(file) {
    const data = JSON.parse(await file.text());
    if (data?.version !== SAVE_VERSION || !data.lexicon || !data.mapId) {
      throw new Error('That file is not a Nǐ Hǎo, Shanghai save.');
    }
    return data;
  }
}
