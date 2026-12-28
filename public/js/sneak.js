let sneakRound = 0;
let path = [];
let routePassed = false;

const routeMaps = [
  [
    "#######",
    "#11111#",
    "S16661G",
    "#11111#",
    "#######"
  ],
  [
    "#11111#",
    "#1#6#1#",
    "S36363G",
    "#1#1#1#",
    "#11111#"
  ]
];

const routeBudgets = [8, 13];

function same(a, b) {
  return a && b && a[0] === b[0] && a[1] === b[1];
}

function routeTotal(map, steps) {
  let total = 0;

  for (const [row, col] of steps.slice(1)) {
    const cell = map[row][col];
    if (cell === "1" || cell === "3" || cell === "6") {
      total += Number(cell);
    }
  }

  return total;
}

function atGoal(map, steps) {
  const last = steps.at(-1);
  return !!last && map[last[0]]?.[last[1]] === "G";
}

function canStep(map, steps, row, col) {
  const current = steps.at(-1);
  if (!current || !map[row]?.[col]) return false;
  if (map[row][col] === "#" || atGoal(map, steps)) return false;
  if (steps.some(position => same(position, [row, col]))) return false;

  const distance = Math.abs(row - current[0]) + Math.abs(col - current[1]);
  return distance === 1;
}

function tileType(cell) {
  if (cell === "#") return "wall";
  if (cell === "1") return "carpet";
  if (cell === "6") return "squeak";
  return "wood";
}

function renderCorridor(map, steps, grid, onMove) {
  const currentPosition = steps[steps.length - 1];
  grid.innerHTML = "";

  map.forEach((row, r) => {
    [...row].forEach((cell, c) => {
      const button = document.createElement("button");
      button.type = "button";

      const visited = steps.some(position => same(position, [r, c]));
      const current = same(currentPosition, [r, c]);
      const canMove = canStep(map, steps, r, c);
      const type = tileType(cell);

      button.className = "tile " + type;
      if (current) button.className += " current";
      else if (visited) button.className += " used";
      if (canMove) button.className += " available";
      button.disabled = !canMove;

      let label = `${type}, ${cell} noise points, row ${r + 1}, column ${c + 1}`;
      let content = `<span class="cost">${cell}</span>`;

      if (cell === "#") {
        label = "Wall";
        content = "";
      } else if (cell === "S") {
        label = "Start";
        content = "IN";
      } else if (cell === "G") {
        label = "Exit";
        content = "OUT";
      }

      button.setAttribute("aria-label", label);
      button.innerHTML = content;

      if (current) {
        button.innerHTML += `<img class="monster-token" src="${drawings.green}" alt="" aria-hidden="true">`;
      } else if (visited) {
        button.innerHTML += '<span class="trail" aria-hidden="true"></span>';
      }

      button.onclick = () => {
        if (!canMove) return;
        onMove(r, c);
        const nextTile = grid.querySelector(".available");
        if (nextTile) nextTile.focus({ preventScroll: true });
      };

      grid.appendChild(button);
    });
  });
}

function sneakLesson() {
  if (!path.length) path = [[2, 0]];

  const firstCorridor = sneakRound === 0;
  const intro = firstCorridor
    ? "The best scare is the one nobody sees coming. Professor Grumble is asleep. Let’s see if you can sneak to the other side without waking him up."
    : "Bad news. The janitor moved the carpets.";
  const budget = routeBudgets[sneakRound];
  const nextLabel = firstCorridor ? "Another corridor →" : "Pass Sneaking →";

  scene.innerHTML = `
    <article class="course">
      <div class="course-head">
        <div>
          <h2>Don’t wake Professor Grumble.</h2>
          <p class="lede">${intro}</p>
        </div>
      </div>
      <p>Click a square next to you to move. Try to reach OUT without going over <strong>${budget} noise points</strong>.</p>
      <div class="board">
        <div class="board-top"><span>West corridor</span></div>
        <div class="route-wrap">
          <div id="routeGrid" class="route-grid" role="group" aria-label="Corridor map"></div>
          <div class="route-side">
            <div class="key">
              <span><i class="swatch carpet"></i>Carpet +1</span>
              <span><i class="swatch wood"></i>Wood +3</span>
              <span><i class="swatch squeak"></i>Squeak +6</span>
            </div>
            <div>Noise <strong id="noiseTotal"></strong></div>
            <div>Steps <strong id="stepTotal"></strong></div>
            <div class="actions" style="margin-top:0">
              <button class="btn secondary" id="undo">Undo</button>
              <button class="btn secondary" id="clearRoute">Restart</button>
            </div>
          </div>
        </div>
      </div>
      <div id="routeFeedback" class="note" role="status"></div>
      <div id="routeExplain"></div>
      <div class="actions">
        <button class="btn" id="routeNext" disabled>${nextLabel}</button>
      </div>
    </article>
  `;

  function update() {
    const map = routeMaps[sneakRound];
    const noise = routeTotal(map, path);
    routePassed = atGoal(map, path) && noise <= budget;

    renderCorridor(map, path, el("routeGrid"), (row, col) => {
      path.push([row, col]);
      update();
    });

    el("noiseTotal").textContent = noise + " / " + budget;
    el("stepTotal").textContent = path.length - 1;
    el("undo").disabled = path.length < 2;
    el("routeNext").disabled = !routePassed;

    const feedback = el("routeFeedback");
    if (routePassed) {
      feedback.className = "note good";
      feedback.textContent = "You made it! He’s still asleep.";
    } else if (noise > budget) {
      feedback.className = "note bad";
      feedback.textContent = "Too loud! He opened one eye. Go back a few steps.";
    } else {
      feedback.className = "note ";
      feedback.textContent = "The carpet is quiet. The squeaky floor isn’t.";
    }

    const explanation = el("routeExplain");
    if (routePassed) {
      const middleRow = [...map[2]].map((cell, col) => [2, col]);
      const shortcutNoise = routeTotal(map, middleRow);
      explanation.innerHTML = `<p>The shortcut would cost ${shortcutNoise} noise points. You took ${path.length - 1} steps and made only ${noise}. More steps, less noise!</p>`;
    } else {
      explanation.innerHTML = "";
    }
  }

  el("undo").onclick = () => {
    if (path.length > 1) path.pop();
    update();
  };

  el("clearRoute").onclick = () => {
    path = [[2, 0]];
    update();
  };

  el("routeNext").onclick = () => {
    if (!routePassed) return;
    if (firstCorridor) {
      sneakRound = 1;
      path = [[2, 0]];
      sneakLesson();
      window.scrollTo(0, 0);
    } else {
      next();
    }
  };

  update();
}
