// Tiny grid-painting helper so maps are described as a few rectangles
// instead of hand-counted ASCII.

export function createGrid(w, h, fill = ' ') {
  const rows = Array.from({ length: h }, () => Array(w).fill(fill));
  const g = {
    w,
    h,
    rows,
    set(x, y, ch) {
      if (x >= 0 && y >= 0 && x < w && y < h) rows[y][x] = ch;
      return g;
    },
    get(x, y) {
      return rows[y]?.[x] ?? ' ';
    },
    fill(x, y, fw, fh, ch) {
      for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) g.set(x + i, y + j, ch);
      return g;
    },
    // Paint a row from a string starting at x (spaces are skipped).
    str(x, y, s) {
      [...s].forEach((ch, i) => {
        if (ch !== '_') g.set(x + i, y, ch);
      });
      return g;
    },
    toStrings() {
      return rows.map((r) => r.join(''));
    },
  };
  return g;
}
