let shadowRound = 0;
let shadowDistance = 3;
let shadowPassed = false;
let shadowDistances = [3, 2.4];

function showShadow(round) {
  shadowRound = round;
  shadowDistance = shadowDistances[round];
  shadowLesson();
}

function shadowHeight(wall, distance) {
 // Use similar triangles to find the shadow's height.
  return wall / distance;
}

function shadowLesson() {
  const firstRoom = shadowRound === 0;
  const wall = firstRoom ? 6 : 9;
  const title = firstRoom ? "Can you make yourself look bigger?" : "The professor moved the wall.";
  const intro = firstRoom
    ? "You are just 1 m tall. How will you scare someone? According to university standards, your shadow has to be 3 m tall. Not taller, not shorter. Pretty strict, right? Scaring isn’t an easy job. You’ve got to stick to the Dean’s rules."
    : "The wall is farther from the torch. Can you get a three-metre shadow again?";
  const nextLabel = firstRoom ? "Try again with a bigger room →" : "Off to Sneaking →";

  scene.innerHTML = `
    <article class="course">
      <h2 class="lab-title">${title}</h2>
      <p class="lab-intro">${intro}</p>
      <div class="board">
        <div class="board-top">
          <span>Make a 3 m shadow</span>
          <span class="shadow-target" id="shadowTarget"></span>
        </div>
        <canvas id="shadow" aria-label="Torch, movable monster, and its projected shadow."></canvas>
        <div class="shadow-controls">
          <div class="shadow-heading">
            <label for="distance">Move the monster</label>
            <output id="distanceValue"></output>
          </div>
          <input id="distance" type="range" min="1.5" max="${wall - 0.5}"
            step=".1" value="${shadowDistance}">
          <div class="range-labels">
            <span>← Towards the torch</span>
            <span>Towards the wall →</span>
          </div>
        </div>
      </div>
      <div class="note" id="shadowFeedback" role="status"></div>
      <p class="explain" id="shadowExplanation" hidden></p>
      <div class="actions">
        <button class="btn" id="shadowNext" disabled>${nextLabel}</button>
      </div>
    </article>
  `;

  function update() {
    shadowDistance = Number(el("distance").value);
    shadowDistances[shadowRound] = shadowDistance;

    const height = shadowHeight(wall, shadowDistance);
    shadowPassed = height === 3;
    const colorClass = shadowPassed ? "success-text" : "";
    el("distanceValue").textContent = shadowDistance.toFixed(1) + " m from torch";
    el("shadowTarget").innerHTML = `Now: <strong class="${colorClass}">${height.toFixed(1)} m</strong>`;

    const feedback = el("shadowFeedback");
    feedback.className = shadowPassed ? "note good" : "note";

    if (shadowPassed) {
      feedback.textContent = "Exactly 3 m. The Dean approves!";
    } else if (height < 3) {
      feedback.textContent = "Too small. Move towards the torch.";
    } else {
      feedback.textContent = "Too big. Move towards the wall.";
    }

    const explanation = el("shadowExplanation");
    explanation.hidden = !shadowPassed;

    if (firstRoom) {
      explanation.textContent =
        "Light spreads out from the torch. The closer you stand to it, the more of the wall you block.";
    } else {
      const distance = Number(shadowDistance.toFixed(1));
      const roundedHeight = Number(height.toFixed(1));
      explanation.textContent = `The wall is ${wall} m from the torch. You’re ${distance} m away. That makes your shadow ${roundedHeight} times your height (${wall} ÷ ${distance}).`;
    }

    el("shadowNext").disabled = !shadowPassed;
    drawShadow(wall, shadowDistance);
  }

  el("distance").oninput = update;
  el("shadowNext").onclick = () => {
    if (shadowPassed) next();
  };

  update();
}

function silhouette(g, x, ground, height, color) {
  const mask = monsterShadow("green", color);
  if (!mask) {
    rect(g, x - height / 3, ground - height, height * 2 / 3, height, color, null);
    return;
  }

  const width = height * mask.width / mask.height;
  g.drawImage(mask, x - width / 2, ground - height, width, height);
}

function drawShadow(wall, distance, target = 3) {
  const g = startCanvas("shadow", 760, 290);
  const ground = 241;
  const torchX = 49;
  const wallX = 477;
  const unit = 30;
  const monsterX = torchX + (wallX - torchX) * distance / wall;
  const height = shadowHeight(wall, distance) * unit;

  labBackdrop(g, 760, 290);
  rect(g, 531, 10, 214, 245, "#f8f7f3", "#d1cdc5", 1);
  line(g, [[19, ground], [503, ground]], "#292b24", 2);

  // Draw the light beam and wall.
  poly(g, [[torchX, ground], [wallX, ground - height], [wallX, ground]], "#f1e6bb", null);
  line(g, [[torchX, ground], [wallX, ground - height]], "#a95140", 1.3);
  rect(g, wallX, 18, 9, ground - 18, "#c4bdac", pen, 1.4);
  rect(g, wallX - 5, ground - height, 5, height, "#294838", null);
  drawTorch(g, torchX, ground);
  monster(g, "green", monsterX, ground, unit);

  // Show the shadow from the front.
  silhouette(g, 638, ground, height, "#354337");
  line(g, [[550, ground - target * unit], [727, ground - target * unit]], "#ad462e", 1.5);
  txt(g, target + " m target", 551, ground - target * unit - 7, 12, "#ad462e");
  txt(g, "Shadow on the wall", 638, 29, 11, "#294838", "center");
  txt(g, "Torch", torchX, 266, 11, "#294838", "center");
  txt(g, "You", monsterX, 266, 11, "#294838", "center");
  txt(g, "Wall", wallX, 266, 11, "#294838", "center");
  txt(g, shadowHeight(wall, distance).toFixed(1) + " m tall", 638, 269, 14, "#294838", "center");
}

let torchBounds = null;

function alphaBounds(data, width, height) {
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }

  return right < left ? null : [left, top, right - left + 1, bottom - top + 1];
}

function drawTorch(g, x, y) {
  const image = characters.torch;
  if (!image || !image.naturalWidth) {
    rect(g, x - 43, y - 6, 35, 12, "#888477", pen, 1);
    rect(g, x - 8, y - 9, 10, 18, "#eedc9c", pen, 1);
    return;
  }

  if (!torchBounds) {
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    torchBounds = [0, 0, width, height];

    try {
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, width, height).data;
      torchBounds = alphaBounds(pixels, width, height) || torchBounds;
    } catch (error) {
      // Use the full image if reading the canvas fails.
    }
  }

  const [sx, sy, w, h] = torchBounds;
  const width = Math.min(45, 16 * w / h);
  const height = width * h / w;
  g.drawImage(image, sx, sy, w, h, x + 2 - width, y - height / 2, width, height);
}
