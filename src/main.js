import './style.css';
import { drawCharacterAscii } from './character.js';
import { setupMotion } from './motion.js';

setupMotion();

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const image = $('#character-image');
const canvas = $('#character-canvas');
const settings = $('#settings');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const characters = {
  Poster: { url: '/Chitoge-Inspired Blonde Anime Character.png', alt: 'Karakter anime berambut pirang dengan tas kuning dan dasi merah' },
  Peace: { url: '/Cheerful Blonde Anime Girl Peace Signs.png', alt: 'Nijika Ijichi berambut pirang dengan pose peace' },
  Autumn: { url: '/Windblown Autumn Anime Girl (1).png', alt: 'Karakter anime bernuansa musim gugur dengan rambut tertiup angin' },
  Eyepatch: { url: '/Golden-Eyed Eyepatch Schoolgirl Render.png', alt: 'Karakter anime berambut pirang dengan penutup mata, kuncir samping, dan pita merah' },
};
function save(key, value) { try { localStorage.setItem('rizi-poster-' + key, value); } catch {} }
function saved(key, fallback, values) {
  try {
    const value = localStorage.getItem('rizi-poster-' + key);
    return values.includes(value) ? value : fallback;
  } catch { return fallback; }
}
root.dataset.theme = saved('theme', 'dark', ['light', 'dark']);
root.dataset.mode = saved('mode', 'original', ['original', 'ascii']);
$('#theme-select').value = root.dataset.theme;
$('#mode-select').value = root.dataset.mode;
const initialCharacter = saved('character-v2', 'Peace', Object.keys(characters));
$('#character-select').value = initialCharacter;
$('#art').dataset.character = initialCharacter;

function render() {
  const ascii = root.dataset.mode === 'ascii';
  image.hidden = ascii;
  canvas.hidden = !ascii;
  $('meta[name="theme-color"]').content = root.dataset.theme === 'dark' ? '#202226' : '#fffaf1';
  if (ascii && image.complete && image.naturalWidth) drawCharacterAscii(image, canvas, root.dataset.theme);
}
function ready() {
  if (!image.naturalWidth) return;
  $('#art-message').hidden = true;
  $('#image-status').textContent = 'Gambar siap ditampilkan.';
  render();
}
function imageFailed() {
  $('#art-message').hidden = false;
  $('#art-message').textContent = 'Gambar gagal dimuat. Buka Tampilan untuk mencoba gambar lain.';
  $('#image-status').textContent = 'Gambar gagal dimuat. Coba karakter atau file lain.';
}
image.addEventListener('load', ready);
image.addEventListener('error', imageFailed);
function setCharacter(name) {
  const character = characters[name];
  $('#art').dataset.character = name;
  image.alt = character.alt;
  canvas.setAttribute('aria-label', character.alt + ' dalam ASCII');
  $('#art-message').hidden = false;
  $('#art-message').textContent = 'Memuat karakter…';
  image.src = character.url;
  save('character-v2', name);
}
if (initialCharacter !== 'Poster') setCharacter(initialCharacter);
else if (image.complete) {
  if (image.naturalWidth) ready();
  else imageFailed();
}
render();

$('#open-settings').addEventListener('click', () => settings.showModal());
$('#close-settings').addEventListener('click', () => settings.close());
$('#theme-select').addEventListener('change', event => {
  root.dataset.theme = event.target.value;
  save('theme', event.target.value);
  render();
});
$('#mode-select').addEventListener('change', event => {
  root.dataset.mode = event.target.value;
  save('mode', event.target.value);
  render();
});
$('#character-select').addEventListener('change', event => setCharacter(event.target.value));
let localUrl;
$('#image-input').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    $('#image-status').textContent = 'Gunakan file PNG, JPEG, atau WebP.';
    event.target.value = '';
    return;
  }
  if (localUrl) URL.revokeObjectURL(localUrl);
  localUrl = URL.createObjectURL(file);
  image.alt = 'Pratinjau gambar lokal pilihanmu';
  canvas.setAttribute('aria-label', 'Pratinjau gambar lokal dalam ASCII');
  $('#art').dataset.character = 'Poster';
  $('#art-message').hidden = false;
  $('#art-message').textContent = 'Memuat gambar lokal…';
  image.src = localUrl;
  event.target.value = '';
});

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
let paused = motion.matches;
let interval;
function showQuote(delta) {
  current = (current + delta + quotes.length) % quotes.length;
  $('#quote').textContent = quotes[current];
  $('#quote-number').textContent = String(current + 1).padStart(2, '0');
}
function schedule() {
  clearInterval(interval);
  if (!paused && !document.hidden) interval = setInterval(() => showQuote(1), 6000);
  $('#quote-pause').textContent = paused ? '▷' : 'Ⅱ';
  $('#quote-pause').setAttribute('aria-pressed', String(paused));
  $('#quote-pause').setAttribute('aria-label', paused ? 'Lanjutkan pergantian quote' : 'Jeda pergantian quote');
}
$('#quote-prev').addEventListener('click', () => { showQuote(-1); schedule(); });
$('#quote-next').addEventListener('click', () => { showQuote(1); schedule(); });
$('#quote-pause').addEventListener('click', () => { paused = !paused; schedule(); });
motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
document.addEventListener('visibilitychange', schedule);
schedule();

$('#copy-discord').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('rizi00');
    $('#contact-status').textContent = 'Username Discord rizi00 berhasil disalin.';
  } catch {
    $('#contact-status').textContent = 'Belum bisa menyalin otomatis. Salin username Discord ini: rizi00';
  }
});
