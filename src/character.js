export function drawCharacterAscii(image, canvas, theme) {
  const scale = Math.min(1, 1400 / image.naturalHeight);
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const cell = 7;
  const columns = Math.ceil(canvas.width / cell);
  const rows = Math.ceil(canvas.height / cell);
  const sample = document.createElement('canvas');
  sample.width = columns;
  sample.height = rows;
  const sampleContext = sample.getContext('2d', { willReadFrequently: true });
  sampleContext.drawImage(image, 0, 0, columns, rows);
  const pixels = sampleContext.getImageData(0, 0, columns, rows).data;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = 'bold 8px monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const colors = theme === 'dark' ? ['#a88a73', '#cbb69e', '#f2d67f'] : ['#705442', '#a88a73', '#c5a553'];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 4;
      if (pixels[i + 3] < 80) continue;
      const light = (pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722) / 255;
      context.fillStyle = colors[Math.min(2, Math.floor(light * 3))];
      context.globalAlpha = pixels[i + 3] / 255;
      context.fillText('.:=+*#@'[Math.min(6, Math.floor(light * 7))], x * cell + cell / 2, y * cell + cell / 2);
    }
  }
  context.globalAlpha = 1;
}
