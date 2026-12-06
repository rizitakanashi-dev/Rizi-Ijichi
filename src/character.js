export function createCharacterRenderer(canvas) {
  const context = canvas.getContext('2d');
  let source;
  let loadId = 0;
  let frame;
  function draw() {
    if (!source) return;
    cancelAnimationFrame(frame);
    canvas.width = source.width;
    canvas.height = source.height;
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (document.documentElement.dataset.mode === 'original') {
      context.drawImage(source, 0, 0);
      return;
    }
    const cell = 7;
    const columns = Math.ceil(source.width / cell);
    const rows = Math.ceil(source.height / cell);
    const sample = document.createElement('canvas');
    sample.width = columns; sample.height = rows;
    const sampleContext = sample.getContext('2d', { willReadFrequently: true });
    sampleContext.drawImage(source, 0, 0, columns, rows);
    const { data } = sampleContext.getImageData(0, 0, columns, rows);
    const tokens = getComputedStyle(document.documentElement);
    const colors = ['--art-shadow', '--art-mid', '--art-light'].map(name => tokens.getPropertyValue(name).trim());
    const characters = '.:=+*#@';
    context.font = `bold ${cell + 1}px monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const i = (y * columns + x) * 4;
        if (data[i + 3] < 100) continue;
        const light = (data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722) / 255;
        context.globalAlpha = data[i + 3] / 255;
        context.fillStyle = colors[Math.min(2, Math.floor(light * 3))];
        context.fillText(characters[Math.min(6, Math.floor(light * 7))], x * cell + cell / 2, y * cell + cell / 2);
      }
    }
    context.globalAlpha = 1;
  }
  async function load(url) {
    const id = ++loadId;
    const image = new Image();
    image.src = url;
    await image.decode();
    if (id !== loadId) return;
    source = document.createElement('canvas');
    const scale = Math.min(1, 1800 / image.naturalHeight);
    source.width = Math.round(image.naturalWidth * scale);
    source.height = Math.round(image.naturalHeight * scale);
    const sourceContext = source.getContext('2d', { willReadFrequently: true });
    sourceContext.drawImage(image, 0, 0, source.width, source.height);
    draw();
  }
  function reveal() {
    if (!source || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const snapshot = document.createElement('canvas');
    snapshot.width = canvas.width; snapshot.height = canvas.height;
    snapshot.getContext('2d').drawImage(canvas, 0, 0);
    const size = 24;
    const tiles = [];
    for (let y = 0; y < canvas.height; y += size) {
      for (let x = 0; x < canvas.width; x += size) tiles.push({ x, y, order: 1 - y / canvas.height + Math.random() * .35 });
    }
    tiles.sort((a, b) => a.order - b.order);
    context.clearRect(0, 0, canvas.width, canvas.height);
    const start = performance.now();
    let painted = 0;
    function paint(now) {
      const progress = Math.min(1, (now - start) / 1100);
      const count = Math.floor((1 - Math.pow(1 - progress, 3)) * tiles.length);
      while (painted < count) {
        const { x, y } = tiles[painted++];
        const w = Math.min(size, canvas.width - x), h = Math.min(size, canvas.height - y);
        context.drawImage(snapshot, x, y, w, h, x, y, w, h);
      }
      if (progress < 1) frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
  }
  return { load, draw, reveal };
}
