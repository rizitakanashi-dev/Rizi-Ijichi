const DESKTOP_QUERY = '(min-width: 1100px) and (min-height: 650px)';
const GRID_COLUMNS = 12;
const GRID_ROWS = 12;
const HOLD = 0.04;
const ENTER_OFFSET = 0.22;
const HOME_EXIT_COMPRESS = 0.86;
const TILE_KEYS = [
  'about-intro', 'learning', 'about-story', 'portrait',
  'agri-visual', 'agri-copy',
  'rexizo', 'absensi',
  'frontend', 'planned',
  'contact-intro', 'contact-details', 'quote',
];

// Grid units: [column, row, width, height] on a 12 x 12 board.
export const BENTO_LAYOUTS = [
  {
    'about-intro': [0, 0, 4, 6],
    'learning': [0, 6, 4, 6],
    'about-story': [4, 0, 5, 12],
    'portrait': [9, 0, 3, 12],
  },
  {
    'agri-visual': [0, 0, 7, 12],
    'agri-copy': [7, 0, 5, 12],
  },
  {
    'rexizo': [0, 0, 5, 12],
    'absensi': [5, 0, 7, 12],
  },
  {
    'frontend': [0, 0, 6, 12],
    'planned': [6, 0, 6, 12],
  },
  {
    'contact-intro': [0, 0, 4, 12],
    'contact-details': [4, 0, 5, 12],
    'quote': [9, 0, 3, 12],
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
export const easeIn = bezier(.55, 0, .9, .5);
export const easeOut = bezier(.22, 1, .36, 1);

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

function motionSpec(key, order, kind, side) {
  const hash = hashKey(key);
  return {
    side,
    start: (kind === 'in' ? ENTER_OFFSET : 0.02) + order * (kind === 'in' ? 0.065 : 0.05),
    duration: (kind === 'in' ? 0.38 : 0.34) + (hash % 3) * 0.025,
    cross: ((hash % 7) - 3) * 9,
    rotation: ((hash % 5) - 2) * 1.4 * (kind === 'in' ? -1 : 1),
    shrink: kind === 'in' ? 0.16 + (hash % 4) * 0.025 : 0.14 + (hash % 4) * 0.028,
    travel: 0.78 + (hash % 4) * 0.08,
  };
}

function createHomeParts(scroll) {
  const specs = [
    { selector: '.home-frame .header .identity', dx: 0, dy: -26, scale: .94, delay: 0, duration: .42 },
    { selector: '.home-frame .header .nav > *', dx: 0, dy: -24, scale: .95, delay: .02, stagger: .025, duration: .42 },
    { selector: '.home-frame .poster-title', dx: -90, dy: -24, rotate: -2, scale: .94, delay: .02, duration: .56 },
    { selector: '.home-frame .hello', dx: -70, dy: -6, delay: .05, duration: .42 },
    { selector: '.home-frame #heading', dx: -120, dy: 10, rotate: -1.5, scale: .94, delay: .07, duration: .5 },
    { selector: '.home-frame .intro-focus', dx: -90, dy: 4, delay: .11, duration: .44 },
    { selector: '.home-frame .intro-copy', dx: -90, dy: 6, delay: .14, duration: .44 },
    { selector: '.home-frame #hero-about-link', dx: -64, dy: 10, delay: .18, duration: .4 },
    { selector: '.home-frame .art', dx: -80, dy: 80, rotate: -1.2, scale: .9, delay: .03, duration: .58 },
    { selector: '.home-frame .rail-note', dx: 70, dy: -12, delay: .09, duration: .44 },
    { selector: '.home-frame .rail-facts > div', dx: 76, dy: 0, delay: .11, stagger: .045, duration: .44 },
    { selector: '.home-frame .spark-a', dx: -64, dy: -42, rotate: -28, scale: .4, delay: .02, duration: .5, baseTransform: 'rotate(-16deg)' },
    { selector: '.home-frame .spark-b', dx: 54, dy: -34, rotate: 24, scale: .4, delay: .06, duration: .5 },
    { selector: '.home-frame .spark-c', dx: 48, dy: 34, rotate: 22, scale: .4, delay: .1, duration: .5 },
    { selector: '.home-frame .hero-pulse', dx: 0, dy: 30, scale: .4, delay: .04, duration: .44 },
    { selector: '.home-frame .hero-bottom > span', dx: 0, dy: 18, delay: .15, stagger: .035, duration: .38 },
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
    tile.style.visibility = 'visible';
    tile.inert = false;
    tile.style.opacity = '1';
    tile.style.width = `${Math.max(0, rect.w).toFixed(2)}px`;
    tile.style.height = `${Math.max(0, rect.h).toFixed(2)}px`;
    tile.style.transform = `translate3d(${rect.x.toFixed(2)}px, ${rect.y.toFixed(2)}px, 0)`;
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
    const reveal = clamp(1 - p * 1.45);
    const alpha = clamp(1 - p * p * 1.05);
    if (!onBoard(visualRect(base, dx, dy, scale))) {
      paintTileHidden(tile);
      return;
    }
    paintAnimatedTile(tile, base, dx, dy, scale, rotation, reveal, alpha, p > 0.86);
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
    const reveal = clamp(linear * 1.22);
    const alpha = clamp(linear / 0.22);
    if (!onBoard(visualRect(base, dx, dy, scale))) {
      paintTileHidden(tile);
      return;
    }
    paintAnimatedTile(tile, base, dx, dy, scale, rotation, reveal, alpha, linear < 0.2);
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
        const spec = motionSpec(key, order, 'out', sideFor(base, key, order));
        const linear = clamp((local - spec.start) / spec.duration);
        if (linear <= 0) paintTileBase(tile, base);
        else if (linear >= 1) paintTileHidden(tile);
        else paintExit(tile, base, easeIn(linear), spec);
        continue;
      }
      if (b) {
        const base = pixelRect(b);
        const order = toOrder.indexOf(key);
        const spec = motionSpec(key, order, 'in', sideFor(base, key, order));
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
