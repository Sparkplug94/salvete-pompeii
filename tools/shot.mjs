// Screenshot helper: node tools/shot.mjs <url> <out.png> [script.js]
// The optional script runs in the page (with `game` available) before the shot.
const pw = await import(process.env.PLAYWRIGHT_MODULE_PATH ?? '/tmp/fieldnotes-browser/node_modules/playwright/index.js');
const chromium = pw.chromium ?? pw.default.chromium;
const [url, out, scriptFile] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 720 } });
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto(url);
await page.waitForTimeout(1500);
if (scriptFile) {
  const { readFile } = await import('node:fs/promises');
  const steps = (await readFile(scriptFile, 'utf8')).split('\n---\n');
  for (const s of steps) { await page.evaluate(s); await page.waitForTimeout(900); }
}
await page.screenshot({ path: out });
console.log(logs.filter((l) => !l.includes('[debug]')).join('\n'));
await browser.close();
