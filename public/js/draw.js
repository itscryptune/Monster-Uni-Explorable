function startCanvas(id, width, height) {
  const canvas = el(id);
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.style.aspectRatio = width + "/" + height;

  const g = canvas.getContext("2d");
  g.scale(scale, scale);
  g.lineCap = "round";
  g.lineJoin = "round";
  return g;
}

function labBackdrop(g, w, h) {
  const wash = g.createLinearGradient(0, 0, 0, h);
  wash.addColorStop(0, "#e0dfdb");
  wash.addColorStop(0.48, "#efeeea");
  wash.addColorStop(1, "#faf9f5");
  g.fillStyle = wash;
  g.fillRect(0, 0, w, h);
}

function line(g, points, color = "#292b24", width = 2) {
  g.beginPath();
  points.forEach(([x, y], i) => {
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  });

  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

function poly(g, points, fill, stroke = "#292b24", width = 2) {
  g.beginPath();
  points.forEach(([x, y], i) => {
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  });

  g.closePath();

  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

function rect(g, x, y, w, h, fill, stroke = "#292b24", width = 2) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);

  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.strokeRect(x, y, w, h);
  }
}

function txt(g, text, x, y, size = 13, color = "#292b24", align = "left", font = "Arial") {
  g.fillStyle = color;
  g.font = size + "px " + font;
  g.textAlign = align;
  g.fillText(text, x, y);
}

const pen = "#454438";

function oval(g, x, y, rx, ry, fill, stroke = "#292b24", width = 2) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);

  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

function inkShape(g, draw, fill = null, stroke = pen, width = 1.9) {
  g.beginPath();
  draw(g);

  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

const pagePaper = "#fcf9ef";
const characters = {};

function loadCharacter(name, src) {
  return new Promise(resolve => {
    const image = new Image();

    image.onload = () => {
      characters[name] = image;
      resolve();
    };
    image.onerror = () => {
      characters[name] = null;
      resolve();
    };

    image.src = src;
  });
}

const characterReady = Promise.all(
  Object.entries(drawings).map(([name, src]) => loadCharacter(name, src))
);

function monster(g, name, x, ground, height, flip = false) {
  const image = characters[name];

  if (!image || !image.naturalWidth) {
    rect(g, x - height / 3, ground - height, height * 2 / 3, height, "#a2b08c", pen, 1);
    txt(g, "?", x, ground - height / 2, Math.max(8, height / 3), pen, "center");
    return;
  }

  const width = height * image.naturalWidth / image.naturalHeight;
  g.save();
  g.translate(x, ground);
  if (flip) g.scale(-1, 1);
  g.imageSmoothingEnabled = true;
  g.drawImage(image, -width / 2, -height, width, height);
  g.restore();
}

const silhouettes = {};

function monsterShadow(name, color) {
  const key = name + color;
  if (silhouettes[key]) return silhouettes[key];

  const image = characters[name];
  if (!image || !image.naturalWidth) return null;

  const mask = document.createElement("canvas");
  mask.width = image.naturalWidth;
  mask.height = image.naturalHeight;

  const g = mask.getContext("2d");
  g.drawImage(image, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, mask.width, mask.height);

  silhouettes[key] = mask;
  return mask;
}
