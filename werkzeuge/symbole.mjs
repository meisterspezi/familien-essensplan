// Erzeugt die PNG-Symbole aus icons/icon.svg: node werkzeuge/symbole.mjs
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
const svg = await readFile('icons/icon.svg', 'utf8');
const b = await chromium.launch();
for (const g of [180, 192, 512]) {
  const s = await b.newPage({ viewport: { width: g, height: g } });
  await s.setContent(`<style>body{margin:0}svg{display:block;width:${g}px}</style>${svg}`);
  await s.screenshot({ path: `icons/icon-${g}.png` });
}
await b.close();
