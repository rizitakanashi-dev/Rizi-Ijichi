import './style.css';
import { createCharacterRenderer } from './character.js';

const root = document.documentElement;
const $ = selector => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const renderer = createCharacterRenderer($('#character'));
function save(key, value) { try { localStorage.setItem(key, value); } catch {} }
function syncControls() {
  const dark = root.dataset.theme === 'dark';
  const ascii = root.dataset.mode === 'ascii';
  const themeLabel = dark ? 'Aktifkan tema Soft Playful' : 'Aktifkan tema Dark Retro';
  const modeLabel = ascii ? 'Tampilkan gambar asli' : 'Tampilkan versi ASCII';
  $('#theme-toggle').setAttribute('aria-label', themeLabel);
  $('#theme-toggle').title = themeLabel;
  $('#mode-toggle').setAttribute('aria-label', modeLabel);
  $('#mode-toggle').setAttribute('aria-pressed', String(ascii));
  $('#mode-toggle').title = modeLabel;
  $('#mode-label').textContent = ascii ? 'ASCII' : 'Asli';
  $('meta[name="theme-color"]').content = dark ? '#171c25' : '#f2eddf';
  renderer.draw();
}
$('#theme-toggle').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'soft' : 'dark';
  save('rizi-theme', root.dataset.theme); syncControls();
});
$('#mode-toggle').addEventListener('click', () => {
  root.dataset.mode = root.dataset.mode === 'ascii' ? 'original' : 'ascii';
  save('rizi-mode', root.dataset.mode); syncControls();
});
syncControls();

const quotes = [
  'Di localhost lancar.\nDi production istighfar.',
  'Bukan bug, cuma fitur yang belum paham tugasnya.',
  'Aku punya konsep. AI punya implementasi. Error punya kita bersama.',
  'Niatnya bikin portofolio, malah bikin design system.',
  '99% ngobrol sama AI, 1% nyari titik koma.',
  'Sedang mengubah kopi dan prompt menjadi website.',
  'Kalau belum selesai, berarti masih bisa dibilang WIP.',
  'Kodenya jalan. Kenapa? Kita jangan bahas dulu.',
];
let current = 0;
let paused = reducedMotion.matches;
let interval;
let transition;
$('#quote').style.whiteSpace = 'pre-line';
function showQuote(delta) {
  clearTimeout(transition);
  current = (current + delta + quotes.length) % quotes.length;
  const update = () => {
    $('#quote').textContent = quotes[current];
    $('#quote-number').textContent = String(current + 1).padStart(2, '0');
    $('#quote').classList.remove('changing');
  };
  if (reducedMotion.matches) update();
  else { $('#quote').classList.add('changing'); transition = setTimeout(update, 180); }
}
function schedule() {
  clearInterval(interval);
  if (!paused && !document.hidden) interval = setInterval(() => showQuote(1), 6000);
  const label = paused ? 'Lanjutkan pergantian quote' : 'Jeda pergantian quote';
  $('#quote-pause').textContent = paused ? '▷' : 'Ⅱ';
  $('#quote-pause').setAttribute('aria-label', label);
  $('#quote-pause').setAttribute('aria-pressed', String(paused));
  $('#quote-pause').title = label;
}
$('#quote-next').addEventListener('click', () => { showQuote(1); schedule(); });
$('#quote-prev').addEventListener('click', () => { showQuote(-1); schedule(); });
$('#quote-pause').addEventListener('click', () => { paused = !paused; schedule(); });
document.addEventListener('visibilitychange', schedule);
reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches; schedule(); });
schedule();

async function loadImage(url) {
  await renderer.load(url);
  $('#character').hidden = false;
  $('#image-empty').hidden = true;
  $('#image-status').textContent = 'Gambar karakter siap ditampilkan.';
  renderer.reveal();
}
const characters = [
  { name: 'Peace', file: '/Cheerful Blonde Anime Girl Peace Signs.png', alt: 'Karakter anime berambut pirang dengan pose peace' },
  { name: 'Autumn', file: '/Windblown Autumn Anime Girl (1).png', alt: 'Karakter anime dengan nuansa musim gugur dan rambut tertiup angin' },
];
let selectedCharacter = 0;
try { selectedCharacter = localStorage.getItem('rizi-character') === 'Autumn' ? 1 : 0; } catch {}
let characterRequest = 0;
function syncCharacterControl() {
  const next = characters[(selectedCharacter + 1) % characters.length];
  $('#character-label').textContent = characters[selectedCharacter].name;
  $('#character-toggle').setAttribute('aria-label', `Ganti ke karakter ${next.name}`);
  $('#character-toggle').title = `Ganti ke karakter ${next.name}`;
}
async function selectCharacter(index) {
  const request = ++characterRequest;
  const character = characters[index];
  await loadImage(character.file);
  if (request !== characterRequest) return;
  selectedCharacter = index;
  $('#character').setAttribute('aria-label', character.alt);
  syncCharacterControl();
  save('rizi-character', character.name);
}
syncCharacterControl();
selectCharacter(selectedCharacter).catch(() => {
  $('#image-status').textContent = 'Pilih gambar karakter untuk pratinjau lokal.';
});
$('#character-toggle').addEventListener('click', async () => {
  const button = $('#character-toggle');
  button.disabled = true;
  try { await selectCharacter((selectedCharacter + 1) % characters.length); }
  catch { $('#image-status').textContent = 'Karakter gagal dimuat. Coba ganti gambar lagi.'; }
  finally { button.disabled = false; }
});
$('#image-input').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    $('#image-status').textContent = 'Gunakan gambar PNG, JPEG, atau WebP.';
    return;
  }
  const url = URL.createObjectURL(file);
  try { await loadImage(url); }
  catch { $('#image-status').textContent = 'Gambar tidak dapat dibuka. Coba file PNG, JPEG, atau WebP lain.'; }
  finally { URL.revokeObjectURL(url); event.target.value = ''; }
});
// File inputs remain keyboard operable even though the custom labels are visual.
document.querySelectorAll('label[for="image-input"]').forEach(label => {
  label.tabIndex = 0;
  label.setAttribute('role', 'button');
  label.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); $('#image-input').click(); }
  });
});
