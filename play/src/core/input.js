// Keyboard (+ virtual touch buttons) → abstract actions.
// isDown(action) = held; pressed(action) = went down since last endFrame().

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'confirm', Enter: 'confirm', KeyZ: 'confirm', KeyE: 'confirm',
  Escape: 'cancel', KeyX: 'cancel',
  ShiftLeft: 'run', ShiftRight: 'run',
  KeyB: 'bike',
  Tab: 'phone', KeyM: 'phone',
  KeyP: 'pinyin',
  KeyH: 'hint',
  KeyL: 'listen',
  Backspace: 'back',
  Minus: 'zoomOut', NumpadSubtract: 'zoomOut',
  Equal: 'zoomIn', NumpadAdd: 'zoomIn', BracketRight: 'zoomIn', Slash: 'zoomOut',
};

const DIRS = ['up', 'down', 'left', 'right'];

export class Input {
  constructor() {
    this.down = new Set();
    this.justPressed = new Set();
    this.dirStack = [];
    this.enabled = true;
    this.listeners = new Set();

    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    window.addEventListener('blur', () => this.reset());
  }

  // Raw key listeners (used by DOM overlays such as the encounter screen that
  // want digit keys etc.). Return true to swallow the key.
  onRawKey(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onKey(e, isDown) {
    const target = e.target;
    const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    if (typing && e.code !== 'Escape' && e.code !== 'Tab') return;

    if (isDown) {
      for (const fn of [...this.listeners]) {
        if (fn(e)) {
          e.preventDefault();
          return;
        }
      }
    }

    const action = KEYMAP[e.code];
    if (!action) return;
    if (action === 'phone' || action === 'confirm' || DIRS.includes(action) || action === 'back') e.preventDefault();
    if (isDown && e.repeat) return;
    this.set(action, isDown);
  }

  set(action, isDown) {
    if (isDown) {
      if (!this.down.has(action)) this.justPressed.add(action);
      this.down.add(action);
      if (DIRS.includes(action)) {
        this.dirStack = this.dirStack.filter((d) => d !== action);
        this.dirStack.push(action);
      }
    } else {
      this.down.delete(action);
      if (DIRS.includes(action)) this.dirStack = this.dirStack.filter((d) => d !== action);
    }
  }

  isDown(action) {
    return this.enabled && this.down.has(action);
  }

  pressed(action) {
    return this.enabled && this.justPressed.has(action);
  }

  consume(action) {
    this.justPressed.delete(action);
  }

  // The most recently pressed direction that is still held.
  get direction() {
    if (!this.enabled) return null;
    return this.dirStack[this.dirStack.length - 1] ?? null;
  }

  // A direction pressed since the last frame, even if already released
  // (quick taps can start and end between two frames).
  get tapDirection() {
    if (!this.enabled) return null;
    let last = null;
    for (const a of this.justPressed) if (DIRS.includes(a)) last = a;
    return last;
  }

  endFrame() {
    this.justPressed.clear();
  }

  reset() {
    this.down.clear();
    this.justPressed.clear();
    this.dirStack = [];
  }
}
