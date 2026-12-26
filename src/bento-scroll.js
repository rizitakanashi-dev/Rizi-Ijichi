const DESKTOP_QUERY = '(min-width: 1100px) and (min-height: 650px)';
const GRID_COLUMNS = 12;
const GRID_ROWS = 12;
const HOLD = 0.04;
const ENTER_OFFSET = 0.18;
const ENTER_GAP = 0.05;
const EXIT_GAP = 0.04;
const HOME_EXIT_COMPRESS = 0.8;
const TILE_KEYS = [
  'about-intro', 'learning', 'about-story', 'portrait',
  'agri-visual', 'agri-copy',
  'rexizo', 'absensi',
  'frontend', 'planned',
  'contact-intro', 'contact-details', 'quote',
];

// Grid units: [column, row, width, height] on a 12 x 12 board. Every stage
// fills the board, but the compositions alternate so the deck never feels
// like the same full-height columns repeated. The portrait is the recurring
// anchor tile: it is present in all five layouts and morphs between them.
export const BENTO_LAYOUTS = [
  {
    'about-intro': [0, 0, 5, 5],
    'about-story': [5, 0, 7, 5],
    'learning': [0, 5, 7, 7],
    'portrait': [7, 5, 5, 7],
  },
  {
    'agri-visual': [0, 0, 7, 7],
    'portrait': [0, 7, 7, 5],
    'agri-copy': [7, 0, 5, 12],
  },
  {
    'rexizo': [0, 0, 5, 12],
    'absensi': [5, 0, 7, 7],
    'portrait': [5, 7, 7, 5],
  },
  {
    'portrait': [0, 0, 3, 12],
    'frontend': [3, 0, 9, 7],
    'planned': [3, 7, 9, 5],
  },
  {
    'contact-intro': [0, 0, 5, 7],
    'quote': [5, 0, 7, 7],
    'portrait': [0, 7, 3, 5],
    'contact-details': [3, 7, 9, 5],
  },
];

// Home exits element by element first; each bento tile then moves toward its
// own nearest edge on a staggered window so the board rearranges in place.
const HOME_STAGES = ['Beranda', 'Tentang', 'Agri-Sort AI', 'Rexizo & Absensi', 'AT Frontend & Rencana', 'Kontak'];
const ANCHOR_STATES = { '#perkenalan': 0, '#tentang': 1, '#proyek': 2, '#rencana': 4, '#kontak': 5 };

const HOME_PART_SELECTORS = [
  '.home-frame .header .identity',
  '.home-frame .header .nav > *',
  '.home-frame .poster-title',
  '.home-frame .hello',
  '.home-frame #heading',
  '.home-frame .intro-focus',
  '.home-frame .intro-copy',
  '.home-frame #hero-about-link',
  '.home-frame .art',
  '.home-frame .rail-note',
  '.home-frame .rail-facts > div',
  '.home-frame .spark-a',
  '.home-frame .spark-b',
  '.home-frame .spark-c',
  '.home-frame .hero-pulse',
  '.home-frame .hero-bottom > span',
];

function bezier(x1, y1, x2, y2) {
  const sample = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const slope = (t, a, b) => 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;
  return value => {
    const x = Math.min(1, Math.max(0, value));
    if (x === 0 || x === 1) return x;
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const dx = sample(t, x1, x2) - x;
      if (Math.abs(dx) < 1e-6) break;
      const d = slope(t, x1, x2);
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    if (t < 0 || t > 1) {
      let low = 0;
      let high = 1;
      t = x;
      for (let i = 0; i < 20 && Math.abs(sample(t, x1, x2) - x) > 1e-5; i += 1) {
        if (sample(t, x1, x2) < x) low = t;
        else high = t;
        t = (low + high) / 2;
      }
    }
    return sample(t, y1, y2);
  };
}

const easeSymmetric = bezier(.65, 0, .35, 1);
export const easeIn = bezier(.42, 0, .58, 1);
export const easeOut = bezier(.22, .61, .36, 1);

export function easeBento(value) {
  return easeSymmetric(value);
}

export function morphProgress(t) {
  if (t <= HOLD) return 0;
  if (t >= 1 - HOLD) return 1;
  return easeBento((t - HOLD) / (1 - HOLD * 2));
}

function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function hashKey(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return hash;
}

// Each transition has its own mood, and every tile carries its own motion
// variant, so entering/exiting tiles no longer share one identical slide.
export const TRANSITION_VARIANTS = [
  { name: 'bloom', travel: 0.94, cross: 0.85, rotation: 0.55, shrink: 1.08 },
  { name: 'drift', travel: 1.04, cross: 1.15, rotation: 1.05, shrink: 0.9 },
  { name: 'focus', travel: 0.82, cross: 0.6, rotation: 0.45, shrink: 1.28 },
  { name: 'tilt', travel: 0.96, cross: 1, rotation: 1.2, shrink: 0.96 },
  { name: 'settle', travel: 0.9, cross: 0.85, rotation: 0.65, shrink: 1.02 },
];

export const TILE_MOTION_VARIANTS = {
  'about-intro': 'zoom',
  'about-story': 'glide',
  'learning': 'tilt',
  'portrait': 'glide',
  'agri-visual': 'zoom',
  'agri-copy': 'glide',
  'rexizo': 'tilt',
  'absensi': 'float',
  'frontend': 'glide',
  'planned': 'zoom',
  'contact-intro': 'tilt',
  'contact-details': 'float',
  'quote': 'glide',
};

export const MOTION_VARIANTS = {
  glide: { travel: 1, cross: 4, rotation: 0, shrink: 0.07 },
  float: { travel: 0.94, cross: 26, rotation: 1.1, shrink: 0.1 },
  zoom: { travel: 0.62, cross: 2, rotation: 0, shrink: 0.19 },
  tilt: { travel: 0.86, cross: 10, rotation: 2.1, shrink: 0.13 },
};

function motionSpec(key, order, kind, side, transitionIndex = 0) {
  const hash = hashKey(key);
  const variantName = TILE_MOTION_VARIANTS[key] || 'glide';
  const variant = MOTION_VARIANTS[variantName];
  const mood = TRANSITION_VARIANTS[transitionIndex % TRANSITION_VARIANTS.length];
  const direction = kind === 'in' ? -1 : 1;
  const turn = ((hash % 3) - 1) || 1;
  return {
    side,
    variant: variantName,
    transition: mood.name,
    start: (kind === 'in' ? ENTER_OFFSET : 0.02) + order * (kind === 'in' ? ENTER_GAP : EXIT_GAP),
    duration: (kind === 'in' ? 0.54 : 0.46) + (hash % 3) * 0.02,
    cross: (variant.cross + ((hash % 5) - 2) * 3) * mood.cross * direction,
    rotation: variant.rotation * turn * direction * mood.rotation,
    shrink: variant.shrink * mood.shrink,
    travel: variant.travel * mood.travel,
  };
}

function revealShift(spec) {
  const reach = spec.variant === 'zoom' ? 8 : spec.variant === 'float' ? 12 : 14;
  let x = 0;
  let y = spec.variant === 'zoom' ? 4 : 8;
  if (spec.side === 'left') x = -reach;
  else if (spec.side === 'right') x = reach;
  else if (spec.side === 'top') y = -reach;
  else y = reach;
  return { x, y };
}

function createHomeParts(scroll) {
  const specs = [
    { selector: '.home-frame .header .identity', dx: 0, dy: -22, scale: .95, delay: 0, duration: .46 },
    { selector: '.home-frame .header .nav > *', dx: 0, dy: -20, scale: .96, delay: .02, stagger: .03, duration: .44 },
    { selector: '.home-frame .poster-title', dx: -72, dy: -18, rotate: -1.2, scale: .96, delay: .04, duration: .62 },
    { selector: '.home-frame .hello', dx: -54, dy: -4, delay: .07, duration: .44 },
    { selector: '.home-frame #heading', dx: -92, dy: 8, rotate: -1, scale: .96, delay: .09, duration: .56 },
    { selector: '.home-frame .intro-focus', dx: -72, dy: 4, delay: .12, duration: .46 },
    { selector: '.home-frame .intro-copy', dx: -72, dy: 6, delay: .15, duration: .46 },
    { selector: '.home-frame #hero-about-link', dx: -54, dy: 8, delay: .19, duration: .42 },
    { selector: '.home-frame .art', dx: -56, dy: 56, rotate: -1, scale: .93, delay: .05, duration: .66 },
    { selector: '.home-frame .rail-note', dx: 56, dy: -10, delay: .1, duration: .46 },
    { selector: '.home-frame .rail-facts > div', dx: 60, dy: 0, delay: .12, stagger: .05, duration: .46 },
    { selector: '.home-frame .spark-a', dx: -48, dy: -32, rotate: -22, scale: .5, delay: .04, duration: .54, baseTransform: 'rotate(-16deg)' },
    { selector: '.home-frame .spark-b', dx: 42, dy: -26, rotate: 20, scale: .5, delay: .07, duration: .54 },
    { selector: '.home-frame .spark-c', dx: 38, dy: 26, rotate: 18, scale: .5, delay: .1, duration: .54 },
    { selector: '.home-frame .hero-pulse', dx: 0, dy: 24, scale: .55, delay: .06, duration: .48 },
    { selector: '.home-frame .hero-bottom > span', dx: 0, dy: 16, delay: .16, stagger: .04, duration: .42 },
  ];
  const parts = [];
  for (const spec of specs) {
    [...scroll.querySelectorAll(spec.selector)].forEach((element, index) => {
      parts.push({
        element,
        baseTransform: spec.baseTransform || '',
        dx: spec.dx || 0,
        dy: spec.dy || 0,
        rotate: spec.rotate || 0,
        scale: spec.scale ?? 1,
        delay: (spec.delay || 0) + index * (spec.stagger || 0),
        duration: spec.duration || .5,
        applied: false,
      });
    });
  }
  return parts;
}

export function setupBentoScroll({
  root = document.documentElement,
  scroll = document.querySelector('.bento-scroll'),
  reducedMotion = matchMedia('(prefers-reduced-motion: reduce)'),
  desktop = matchMedia(DESKTOP_QUERY),
} = {}) {
  if (!scroll) return { refresh() {}, destroy() {} };
  const sticky = scroll.querySelector('.bento-sticky');
  const board = scroll.querySelector('.bento-board');
  const homeStage = scroll.querySelector('.home-stage');
  const chrome = scroll.querySelector('.bento-chrome');
  const progress = scroll.querySelector('.bento-progress');
  const tiles = new Map([...scroll.querySelectorAll('[data-tile]')].map(tile => [tile.dataset.tile, tile]));
  const homeParts = createHomeParts(scroll);
  const stepLabel = scroll.querySelector('.bento-step');
  const nameLabel = scroll.querySelector('.bento-step-name');
  const progressBar = scroll.querySelector('.bento-progress i');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const supported = typeof ResizeObserver === 'function' &&
    typeof CSS !== 'undefined' &&
    CSS.supports('height', '100svh') &&
    'inert' in HTMLElement.prototype;
  let active = false;
  let frame = 0;
  let measureFrame = 0;
  let boardWidth = 0;
  let boardHeight = 0;
  let stage = -1;
  let pendingHash = '';
  let resizeObserver;

  function pixelRect([column, row, width, height]) {
    const gapX = Math.max(10, Math.min(18, boardWidth * 0.012));
    const gapY = Math.max(10, Math.min(18, boardHeight * 0.014));
    const cellW = (boardWidth - gapX * (GRID_COLUMNS - 1)) / GRID_COLUMNS;
    const cellH = (boardHeight - gapY * (GRID_ROWS - 1)) / GRID_ROWS;
    return {
      x: column * (cellW + gapX),
      y: row * (cellH + gapY),
      w: width * cellW + (width - 1) * gapX,
      h: height * cellH + (height - 1) * gapY,
    };
  }

  function mix(from, to, progress) {
    return {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
      w: from.w + (to.w - from.w) * progress,
      h: from.h + (to.h - from.h) * progress,
    };
  }

  function visualRect(base, dx, dy, scale) {
    const w = base.w * scale;
    const h = base.h * scale;
    return {
      x: base.x + (base.w - w) / 2 + dx,
      y: base.y + (base.h - h) / 2 + dy,
      w,
      h,
    };
  }

  function onBoard(rect) {
    return rect && rect.w > 0 && rect.h > 0 &&
      rect.x < boardWidth && rect.x + rect.w > 0 &&
      rect.y < boardHeight && rect.y + rect.h > 0;
  }

  function paintTileHidden(tile) {
    tile.style.visibility = 'hidden';
    tile.inert = true;
  }

  function sideFor(base, key, order) {
    const hash = hashKey(`${key}:${order}`);
    const nx = (base.x + base.w / 2 - boardWidth / 2) / Math.max(1, boardWidth / 2);
    const ny = (base.y + base.h / 2 - boardHeight / 2) / Math.max(1, boardHeight / 2);
    const horizontal = Math.abs(nx) > Math.abs(ny) + 0.08
      ? true
      : Math.abs(ny) > Math.abs(nx) + 0.08
        ? false
        : hash % 2 === 0;
    if (horizontal) {
      const sign = Math.abs(nx) > 0.04 ? Math.sign(nx) : (hash % 2 ? 1 : -1);
      return sign < 0 ? 'left' : 'right';
    }
    const sign = Math.abs(ny) > 0.04 ? Math.sign(ny) : (hash % 2 ? 1 : -1);
    return sign < 0 ? 'top' : 'bottom';
  }

  function travelFor(base, spec) {
    const horizontal = spec.side === 'left' || spec.side === 'right';
    const span = horizontal ? boardWidth : boardHeight;
    const tileSpan = horizontal ? base.w : base.h;
    // Keep each tile's move local to its own footprint: the board rearranges
    // in place instead of sliding one page-sized panel off screen.
    return (Math.min(span * 0.34, Math.max(120, tileSpan * 0.38)) + 56) * spec.travel;
  }

  function paintTileBase(tile, base) {
    tile.style.visibility = 'visible';
    tile.inert = false;
    tile.style.opacity = '1';
    tile.style.width = `${Math.max(0, base.w).toFixed(2)}px`;
    tile.style.height = `${Math.max(0, base.h).toFixed(2)}px`;
    tile.style.transform = `translate3d(${base.x.toFixed(2)}px, ${base.y.toFixed(2)}px, 0)`;
    tile.style.setProperty('--content-reveal', '1');
    tile.removeAttribute('data-motion');
  }

  function paintRevealVector(tile, spec) {
    const shift = revealShift(spec);
    tile.style.setProperty('--reveal-x', `${shift.x.toFixed(2)}px`);
    tile.style.setProperty('--reveal-y', `${shift.y.toFixed(2)}px`);
  }

  function paintAnimatedTile(tile, base, dx, dy, scale, rotation, reveal, alpha, inert) {
    tile.style.visibility = 'visible';
    tile.inert = inert;
    tile.style.opacity = clamp(alpha).toFixed(3);
    tile.style.width = `${Math.max(0, base.w).toFixed(2)}px`;
    tile.style.height = `${Math.max(0, base.h).toFixed(2)}px`;
    tile.style.transform = `translate3d(${(base.x + dx).toFixed(2)}px, ${(base.y + dy).toFixed(2)}px, 0) rotate(${rotation.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
    tile.style.setProperty('--content-reveal', clamp(reveal).toFixed(3));
  }

  function paintMorph(tile, from, to, eased) {
    const rect = mix(from, to, eased);
    // A small upward arc makes the shared portrait glide instead of reading
    // like a linear box resize between stages.
    const arc = -Math.sin(Math.PI * eased) * 10;
    tile.style.visibility = 'visible';
    tile.inert = false;
    tile.style.opacity = '1';
    tile.dataset.motion = 'morph';
    tile.style.width = `${Math.max(0, rect.w).toFixed(2)}px`;
    tile.style.height = `${Math.max(0, rect.h).toFixed(2)}px`;
    tile.style.transform = `translate3d(${rect.x.toFixed(2)}px, ${(rect.y + arc).toFixed(2)}px, 0)`;
    tile.style.setProperty('--content-reveal', '1');
  }

  function paintExit(tile, base, p, spec) {
    const travel = travelFor(base, spec);
    let dx = 0;
    let dy = 0;
    if (spec.side === 'left') dx = -travel * p;
    else if (spec.side === 'right') dx = travel * p;
    else if (spec.side === 'top') dy = -travel * p;
    else dy = travel * p;
    const horizontal = spec.side === 'left' || spec.side === 'right';
    const cross = spec.cross * p;
    if (horizontal) dy += cross;
    else dx += cross;
    const scale = 1 - spec.shrink * p;
    const rotation = spec.rotation * p;
    const reveal = clamp(1 - p * 1.35);
    const alpha = clamp(1 - p * p * p * 1.05);
    if (!onBoard(visualRect(base, dx, dy, scale))) {
      paintTileHidden(tile);
      return;
    }
    tile.dataset.motion = spec.variant;
    paintRevealVector(tile, spec);
    paintAnimatedTile(tile, base, dx, dy, scale, rotation, reveal, alpha, p > 0.82);
  }

  function paintEnter(tile, base, linear, p, spec) {
    const travel = travelFor(base, spec);
    const remain = 1 - p;
    let dx = 0;
    let dy = 0;
    if (spec.side === 'left') dx = -travel * remain;
    else if (spec.side === 'right') dx = travel * remain;
    else if (spec.side === 'top') dy = -travel * remain;
    else dy = travel * remain;
    const horizontal = spec.side === 'left' || spec.side === 'right';
    const cross = spec.cross * remain;
    if (horizontal) dy += cross;
    else dx += cross;
    const scale = (1 - spec.shrink) + spec.shrink * p;
    const rotation = spec.rotation * remain;
    const reveal = clamp((linear - 0.08) / 0.84);
    const alpha = easeOut(clamp(linear / 0.26));
    if (!onBoard(visualRect(base, dx, dy, scale))) {
      paintTileHidden(tile);
      return;
    }
    tile.dataset.motion = spec.variant;
    paintRevealVector(tile, spec);
    paintAnimatedTile(tile, base, dx, dy, scale, rotation, reveal, alpha, linear < 0.18);
  }

  function readScroll() {
    const top = scroll.getBoundingClientRect().top;
    const travel = scroll.offsetHeight - innerHeight;
    const progress = travel > 0 ? clamp(-top / travel) : 0;
    const position = progress * (HOME_STAGES.length - 1);
    let index = Math.floor(position);
    let local = position - index;
    if (index >= HOME_STAGES.length - 1) {
      index = HOME_STAGES.length - 2;
      local = 1;
    }
    return { progress, index, local };
  }

  function paintChrome(index, local) {
    const opacity = index === 0 ? easeOut(clamp((local - 0.5) / 0.35)) : 1;
    const visible = opacity > 0.001;
    for (const element of [chrome, progress]) {
      if (!element) continue;
      element.style.opacity = opacity.toFixed(3);
      element.style.visibility = visible ? 'visible' : 'hidden';
    }
  }

  function paintHomePart(part, local) {
    const linear = clamp((local / HOME_EXIT_COMPRESS - part.delay) / part.duration);
    if (linear <= 0) {
      if (part.applied) {
        part.element.style.removeProperty('transform');
        part.element.style.removeProperty('opacity');
        part.applied = false;
      }
      return;
    }
    part.applied = true;
    const p = easeIn(linear);
    const dx = part.dx * p;
    const dy = part.dy * p;
    let transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
    if (part.rotate) transform += ` rotate(${(part.rotate * p).toFixed(2)}deg)`;
    if (part.scale !== 1) transform += ` scale(${(1 + (part.scale - 1) * p).toFixed(4)})`;
    if (part.baseTransform) transform = `${part.baseTransform} ${transform}`;
    part.element.style.transform = transform;
    part.element.style.opacity = Math.max(0, 1 - p).toFixed(3);
  }

  function paintHome(index, local) {
    if (!homeStage) return;
    if (index === 0) {
      homeStage.style.visibility = 'visible';
      homeStage.style.pointerEvents = local > 0.32 ? 'none' : '';
      homeStage.inert = local > 0.32;
      for (const part of homeParts) paintHomePart(part, local);
      return;
    }
    homeStage.style.visibility = 'hidden';
    homeStage.style.pointerEvents = 'none';
    homeStage.inert = true;
  }

  function render() {
    if (!active || !boardWidth || !boardHeight) return;
    const { progress, index, local } = readScroll();
    paintHome(index, local);
    paintChrome(index, local);
    const from = index === 0 ? null : BENTO_LAYOUTS[index - 1];
    const to = BENTO_LAYOUTS[index];
    const fromOrder = from ? Object.keys(from) : [];
    const toOrder = Object.keys(to);
    for (const key of TILE_KEYS) {
      const tile = tiles.get(key);
      if (!tile) continue;
      const a = from?.[key];
      const b = to?.[key];
      if (a && b) {
        paintMorph(tile, pixelRect(a), pixelRect(b), morphProgress(local));
        continue;
      }
      if (a) {
        const base = pixelRect(a);
        const order = fromOrder.indexOf(key);
        const spec = motionSpec(key, order, 'out', sideFor(base, key, order), index);
        const linear = clamp((local - spec.start) / spec.duration);
        if (linear <= 0) paintTileBase(tile, base);
        else if (linear >= 1) paintTileHidden(tile);
        else paintExit(tile, base, easeIn(linear), spec);
        continue;
      }
      if (b) {
        const base = pixelRect(b);
        const order = toOrder.indexOf(key);
        const spec = motionSpec(key, order, 'in', sideFor(base, key, order), index);
        const linear = clamp((local - spec.start) / spec.duration);
        if (linear <= 0) paintTileHidden(tile);
        else if (linear >= 1) paintTileBase(tile, base);
        else paintEnter(tile, base, linear, easeOut(linear), spec);
        continue;
      }
      paintTileHidden(tile);
    }
    const shown = Math.min(HOME_STAGES.length - 1, Math.max(0, Math.round(progress * (HOME_STAGES.length - 1))));
    if (shown !== stage) {
      stage = shown;
      if (stepLabel) stepLabel.textContent = String(stage + 1).padStart(2, '0');
      if (nameLabel) nameLabel.textContent = HOME_STAGES[stage];
    }
    if (progressBar) progressBar.style.transform = `scaleX(${Math.max(0.02, progress).toFixed(4)})`;
  }

  function scheduleRender() {
    if (!active || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      render();
    });
  }

  function measure() {
    if (!active || !board || !sticky) return;
    const rect = board.getBoundingClientRect();
    boardWidth = rect.width;
    boardHeight = rect.height;
    stage = -1;
    render();
  }

  function scheduleMeasure() {
    if (!active || measureFrame) return;
    measureFrame = requestAnimationFrame(() => {
      measureFrame = 0;
      measure();
    });
  }

  function stageTarget(index) {
    const wrapperTop = scroll.getBoundingClientRect().top + scrollY;
    const travel = scroll.offsetHeight - innerHeight;
    return wrapperTop + travel * (index / (HOME_STAGES.length - 1));
  }

  function scrollToStage(index, smooth = true) {
    const behavior = smooth && !reducedMotion.matches ? 'smooth' : 'instant';
    scrollTo({ top: stageTarget(index), behavior });
  }

  function restoreTile(tile) {
    tile.style.removeProperty('visibility');
    tile.style.removeProperty('opacity');
    tile.style.removeProperty('transform');
    tile.style.removeProperty('width');
    tile.style.removeProperty('height');
    tile.style.removeProperty('--content-reveal');
    tile.style.removeProperty('--reveal-x');
    tile.style.removeProperty('--reveal-y');
    tile.removeAttribute('data-motion');
    tile.inert = false;
  }

  function restoreHome() {
    if (homeStage) {
      homeStage.style.removeProperty('visibility');
      homeStage.style.removeProperty('pointer-events');
      homeStage.inert = false;
    }
    for (const part of homeParts) {
      part.element.style.removeProperty('transform');
      part.element.style.removeProperty('opacity');
      part.applied = false;
    }
    for (const element of [chrome, progress]) {
      if (!element) continue;
      element.style.removeProperty('opacity');
      element.style.removeProperty('visibility');
    }
  }

  function restoreHash() {
    if (!pendingHash) return;
    const hash = pendingHash;
    pendingHash = '';
    history.replaceState(null, '', hash);
  }

  function disable() {
    if (!active) return;
    active = false;
    restoreHash();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(measureFrame);
    frame = 0;
    measureFrame = 0;
    scroll.classList.remove('bento-active');
    scroll.style.removeProperty('--bento-stages');
    root.classList.remove('bento-running');
    stage = -1;
    for (const tile of tiles.values()) restoreTile(tile);
    restoreHome();
    if (progressBar) progressBar.style.removeProperty('transform');
    resizeObserver?.disconnect();
    resizeObserver = null;
  }

  function enable({ jumpToHash = false } = {}) {
    if (!supported || active || reducedMotion.matches || !desktop.matches || !board) return;
    active = true;
    scroll.classList.add('bento-active');
    scroll.style.setProperty('--bento-stages', String(HOME_STAGES.length));
    root.classList.add('bento-running');
    measure();
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      resizeObserver.observe(board);
    }
    // A deep link would otherwise let the browser's delayed native fragment
    // scroll fight the stage target after load, so clear the hash around the
    // instant jump and restore it once load has passed (replaceState does not
    // fire hashchange).
    const hash = location.hash;
    const jump = jumpToHash ? ANCHOR_STATES[hash] : undefined;
    if (jump !== undefined) {
      history.replaceState(null, '', location.pathname + location.search);
      scrollToStage(jump, false);
      render();
      if (document.readyState === 'complete') history.replaceState(null, '', hash);
      else pendingHash = hash;
    }
  }

  function syncMode() {
    if (supported && desktop.matches && !reducedMotion.matches) enable({ jumpToHash: true });
    else disable();
  }

  addEventListener('scroll', scheduleRender, { passive: true, ...options });
  addEventListener('resize', () => {
    scheduleMeasure();
    scheduleRender();
  }, options);
  reducedMotion.addEventListener('change', syncMode, options);
  desktop.addEventListener('change', syncMode, options);
  document.addEventListener('click', event => {
    if (!active) return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;
    const index = ANCHOR_STATES[link.getAttribute('href')];
    if (index === undefined) return;
    event.preventDefault();
    scrollToStage(index, true);
    history.replaceState(null, '', link.getAttribute('href'));
  }, options);
  addEventListener('hashchange', () => {
    if (!active) return;
    const index = ANCHOR_STATES[location.hash];
    if (index !== undefined) scrollToStage(index, true);
  }, options);
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !active) return;
    measure();
  }, options);
  addEventListener('load', restoreHash, { ...options, once: true });

  syncMode();

  return {
    refresh() {
      if (active) measure();
      else syncMode();
    },
    scrollToStage,
    destroy() {
      disable();
      controller.abort();
    },
  };
}
