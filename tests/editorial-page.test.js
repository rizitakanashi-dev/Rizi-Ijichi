import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html, css, main] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../src/style.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/main.js', import.meta.url), 'utf8'),
]);

test('editorial page contains the approved portfolio sections and usable navigation', () => {
  for (const id of ['perkenalan', 'tentang', 'proyek', 'rencana', 'kontak', 'closing-title']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing ${id} section`);
  }
  assert.match(html, /PORTOFOLIO/);
  assert.match(html, /AI Workload Manager/);
  assert.match(html, /href="#tentang"/);
  assert.match(html, /href="#proyek"/);
  assert.match(html, /href="#kontak"/);
});

test('editorial palette has dark and light theme tokens', () => {
  assert.match(css, /--bg:\s*#202226/i);
  assert.match(css, /data-theme=dark/);
  assert.match(css, /data-theme=light/);
});

test('all available characters are selectable and include the supplied eyepatch art', () => {
  for (const character of ['Peace', 'Poster', 'Autumn', 'Eyepatch']) {
    assert.match(html, new RegExp(`<option value="${character}">`));
    assert.match(main, new RegExp(`${character}:\\s*\\{`));
  }
  assert.match(main, /Golden-Eyed Eyepatch Schoolgirl Render\.png/);
});

test('hero artwork reserves its dimensions and loads with high priority', () => {
  assert.match(html, /id="character-image"[^>]*width="\d+"[^>]*height="\d+"[^>]*fetchpriority="high"/);
});
