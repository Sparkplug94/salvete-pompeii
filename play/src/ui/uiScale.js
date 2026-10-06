// UI size: the DOM panels over the canvas (dialogue, encounters, tablet,
// metro map, HUD, toasts) are shrunk with CSS `zoom: var(--uiz)` — layout
// stays the same, everything just gets smaller. settings.uiSize:
//   'auto'   small on phones (short touch screens), normal elsewhere
//   'large' | 'medium' | 'small'
// The title screen, the touch controls and the word popover are never zoomed.

export const UI_SIZES = [
  ['auto', 'Auto'],
  ['large', 'Large'],
  ['medium', 'Medium'],
  ['small', 'Small'],
];
const FACTOR = { large: 1, medium: 0.82, small: 0.67 };

let current = 1;

export function resolveUiScale(setting) {
  if (FACTOR[setting]) return FACTOR[setting];
  const short = Math.min(window.innerWidth, window.innerHeight);
  const touch = document.body.classList.contains('touch-mode') || matchMedia('(pointer: coarse)').matches;
  if (short < 500) return touch ? 0.67 : 0.82;
  if (short < 700 && touch) return 0.82;
  return 1;
}

export function applyUiScale(setting) {
  current = resolveUiScale(setting);
  document.documentElement.style.setProperty('--uiz', String(current));
  document.body.classList.toggle('ui-zoomed', current !== 1);
  return current;
}

export const uiScale = () => current;

// An element's rect in real viewport pixels. Chrome reports rects inside a
// zoomed subtree already scaled; WebKit (iOS Safari) reports them in the
// zoomed element's own units — detect which by comparing with offsetHeight.
export function visualRect(el) {
  const r = el.getBoundingClientRect();
  if (current === 1 || !el.offsetHeight || !el.closest('#ui')) return r;
  const ratio = r.height / el.offsetHeight;
  if (Math.abs(ratio - current) < Math.abs(ratio - 1)) return r;
  const z = current;
  return { left: r.left * z, top: r.top * z, right: r.right * z, bottom: r.bottom * z, width: r.width * z, height: r.height * z, x: r.left * z, y: r.top * z };
}
