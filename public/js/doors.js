let doorRound = 0;
let chosenDoor = -1;
let visits = [0, 0, 0];
let doorPassed = false;
let crowdWatched = false;
let crowdTimer = 0;
let crowdRunning = false;

const doors = [
  { name: "A", room: "Cafeteria", color: "#a95b48" },
  { name: "B", room: "Library", color: "#536d52" },
  { name: "C", room: "Lost & Found", color: "#b19b55" }
];

const crowds = [
  [0, 1, 0, 0, 2, 1, 0, 0, 1, 0],
  [2, 1, 2, 0, 2, 2, 1, 2, 0, 2]
];

function resetDoorTrial() {
  clearTimeout(crowdTimer);
  visits = [0, 0, 0];
  doorPassed = false;
  crowdWatched = false;
  crowdRunning = false;
}

function drawDoor(g, x, y, w, h, color, name, open = false) {
  const imageName = "door" + name + (open ? "Open" : "");
  const image = characters[imageName];

  if (image && image.naturalWidth) {
    // The PNG has some transparent space around it.
    g.drawImage(image, x - w / 2 - 5, y - 8, w + 10, h + 16);
  } else {
    if (open) rect(g, x - w / 2, y, w, h, "#37392e", pen, 3);
    const leafWidth = open ? w * 0.52 : w;
    rect(g, x - w / 2, y, leafWidth, h, color, pen, 3);
    oval(g, x - w / 2 + leafWidth - 12, y + h / 2, 4.5, 4, "#f7df9a", pen, 2);
  }

  txt(g, name, x, y - 15, 16, "#171713", "center", "Georgia");
}

function visitor(g, x, y, i) {
  monster(g, i % 2 ? "pink" : "green", x, y + 13, 27, i % 3 === 0);
}

function drawHall(selectedDoor = chosenDoor, crowd = visits) {
  const g = startCanvas("hallArt", 750, 318);
  labBackdrop(g, 750, 318);
  rect(g, 0, 220, 750, 98, "#e4e1da", null);
  line(g, [[0, 220], [750, 220]], "#b9b5ab", 1.5);

  const colors = ["#d5a390", "#afb998", "#dbc379"];

  for (let i = 0; i < 3; i++) {
    const x = 125 + i * 250;
    const selected = selectedDoor === i;
    drawDoor(g, x, 51, 102, 169, colors[i], doors[i].name, selected);

    if (selected) {
      // Place the monster behind the open door.
      g.save();
      g.beginPath();
      g.rect(x + 4, 83, 44, 137);
      g.clip();
      monster(g, "green", x + 26, 161, 42);
      g.restore();
    }

    for (let j = 0; j < crowd[i]; j++) {
      const dx = (j % 3 - 1) * 31;
      const dy = Math.floor(j / 3) * 25;
      visitor(g, x + dx, 265 + dy, j + i);
    }
  }
}

function doorLesson() {
  const firstCrowd = doorRound === 0;
  const title = firstCrowd ? "Which door should you hide behind?" : "It’s a different crowd now.";
  const intro = firstCrowd
    ? "There are ten students coming and three doors to hide behind. Where would you hide to surprise the most students?"
    : "Classes are over. Will the same hiding place work now?";
  const nextLabel = firstCrowd ? "Later that day →" : "Off to Human Studies →";

  const doorButtons = doors.map((door, i) => `
    <button type="button" class="hall-door" id="door${i}"
      aria-label="Hide behind door ${door.name}, ${door.room}" aria-pressed="false">
      <span class="selection-label">YOU</span>
    </button>
  `).join("");

  scene.innerHTML = `
    <article class="course">
      <h2 class="lab-title">${title}</h2>
      <p class="lab-intro">${intro}</p>
      <div class="board">
        <div class="door-info">
          <span id="doorInstruction">Pick a door.</span>
          <strong id="sampleLabel">0 / 10 students</strong>
        </div>
        <div class="hall">
          <canvas id="hallArt" aria-label="Three doors in a university hallway, with students gathering by each door"></canvas>
          <div class="hall-doors">${doorButtons}</div>
        </div>
        <div class="door-results" id="trials"></div>
      </div>
      <div class="actions">
        <button class="btn" id="runDoor" disabled>Watch 10 students →</button>
        <button class="btn" id="doorNext" disabled>${nextLabel}</button>
      </div>
      <div class="note" id="doorFeedback" role="status"></div>
      <p class="explain" id="doorExplanation" hidden></p>
    </article>
  `;

  function selectDoor(index) {
    if (crowdRunning) return;
    chosenDoor = index;
    update();
  }

  function updateResults() {
    const results = doors.map((door, i) => {
      const selected = chosenDoor === i;
      const selectedClass = selected ? "selected" : "";
      const disabled = crowdRunning ? "disabled" : "";
      const studentLabel = visits[i] === 1 ? "student" : "students";

      return `
        <button type="button" class="door-result ${selectedClass}"
          aria-pressed="${selected}" data-door-result="${i}" ${disabled}>
          <span>${door.name} · ${door.room}</span><strong>${visits[i]}</strong><small>${studentLabel}</small>
        </button>
      `;
    });

    el("trials").innerHTML = results.join("");
    el("trials").querySelectorAll("[data-door-result]").forEach(button => {
      button.onclick = () => selectDoor(Number(button.dataset.doorResult));
    });
  }

  function update() {
    const total = visits.reduce((sum, count) => sum + count, 0);
    const max = Math.max(...visits);
    doorPassed = crowdWatched && chosenDoor >= 0 && visits[chosenDoor] === max;

    doors.forEach((door, i) => {
      const button = el("door" + i);
      const selected = chosenDoor === i;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.disabled = crowdRunning;
    });

    el("sampleLabel").textContent = total + " / 10 students";
    el("doorInstruction").textContent = chosenDoor < 0
      ? "Pick a door."
      : "You’re hiding behind door " + doors[chosenDoor].name + ".";

    updateResults();
    drawHall();

    el("runDoor").textContent = crowdWatched ? "Replay the same crowd" : "Watch 10 students →";
    el("runDoor").disabled = chosenDoor < 0 || crowdRunning;
    el("doorNext").disabled = !doorPassed;

    const feedback = el("doorFeedback");
    feedback.className = doorPassed ? "note good" : "note";

    if (chosenDoor < 0) {
      feedback.textContent = "Pick one of the doors.";
    } else if (crowdRunning) {
      feedback.textContent = "Here come the students…";
    } else if (!crowdWatched) {
      feedback.textContent = "Let’s see where they go.";
    } else if (doorPassed) {
      feedback.textContent = `You got ${visits[chosenDoor]} out of 10! Good choice.`;
    } else {
      feedback.textContent = `Only ${visits[chosenDoor]} out of 10 came this way. Try a busier door.`;
    }

    const explanation = el("doorExplanation");
    explanation.hidden = !crowdWatched;
    explanation.textContent = crowdWatched
      ? `Pick a random student from these ten. There’s a ${visits[chosenDoor] * 10}% chance they used your door.`
      : "";
  }

  doors.forEach((door, i) => {
    el("door" + i).onclick = () => selectDoor(i);
  });

  el("runDoor").onclick = () => {
    if (chosenDoor < 0 || crowdRunning) return;

    resetDoorTrial();
    crowdRunning = true;
    update();
    let i = 0;

    function arrive() {
      visits[crowds[doorRound][i]]++;
      i++;

      if (i === 10) {
        crowdRunning = false;
        crowdWatched = true;
      }

      update();
      if (crowdRunning) crowdTimer = setTimeout(arrive, 185);
    }

    crowdTimer = setTimeout(arrive, 100);
  };

  el("doorNext").onclick = () => {
    if (!doorPassed) return;
    if (firstCrowd) {
      doorRound = 1;
      chosenDoor = -1;
      resetDoorTrial();
      doorLesson();
      window.scrollTo(0, 0);
    } else {
      next();
    }
  };

  update();
}

function leaveDoors() {
  clearTimeout(crowdTimer);
  if (crowdRunning && !crowdWatched) visits = [0, 0, 0];
  crowdRunning = false;
}
