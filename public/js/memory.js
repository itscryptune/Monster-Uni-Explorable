let memoryRound = 0;
let memoryView = "before";
let memoryGuesses = [];
let memoryPassed = false;
let memoryTimer = 0;

const shelf = [
  { kind: "photo", title: "Moss", monster: "green" },
  { kind: "pass", title: "Hall pass", detail: "Room 3" },
  { kind: "form", title: "Shadow Science", detail: "8 / 10" },
  { kind: "photo", title: "Bogg", monster: "pink" },
  { kind: "note", tone: "yellow", title: "Return library books" },
  { kind: "form", title: "Attendance", detail: "Mon   ✓   Tue   ✓" },
  { kind: "note", tone: "pink", title: "Tea. No sugar." },
  { kind: "form", title: "Final practical", detail: "Friday, 9 am" },
  { kind: "photo", title: "Iggy", monster: "one", horn: "left" },
  { kind: "note", tone: "yellow", title: "Don’t wake Grumble" },
  { kind: "pass", tone: "green", title: "Lab permit", detail: "Valid today" },
  { kind: "form", title: "Sneaking", detail: "Try again!" }
];

const changes = [
  {
    index: 6,
    item: null,
    description: "The Dean’s tea reminder is missing!",
    explanation: "You didn’t see it disappear because the desk was hidden for a moment. You had to remember what was there."
  },
  {
    index: 10,
    item: { ...shelf[10], tone: "red" },
    description: "The green lab permit turned red.",
    explanation: "It’s easier to notice a colour changing than to spot the difference after looking away."
  },
  {
    index: 8,
    item: { ...shelf[8], mirrored: true, horn: "right" },
    description: "Iggy’s picture is facing the other way.",
    explanation: "Sometimes we look away for just a moment and miss what changed. That’s called change blindness."
  }
];

function deskPaper(item) {
  const paper = document.createElement("span");
  paper.className = "desk-paper " + item.kind;
  if (item.tone) paper.className += " " + item.tone;

  if (item.monster) {
    const image = document.createElement("img");
    image.src = drawings[item.monster];
    image.alt = "";
    if (item.mirrored) image.className = "mirrored";
    paper.appendChild(image);
  }

  const title = document.createElement("span");
  title.className = "paper-title";
  title.textContent = item.title;
  paper.appendChild(title);

  if (item.detail) {
    const detail = document.createElement("span");
    detail.className = "paper-detail";
    detail.textContent = item.detail;
    paper.appendChild(detail);
  }

  if (item.kind === "pass" && (item.tone === "green" || item.tone === "red")) {
    const tone = document.createElement("span");
    tone.className = "paper-tone";
    tone.textContent = item.tone;
    paper.appendChild(tone);
  }

  return paper;
}

function memoryLesson() {
  const change = changes[memoryRound];
  const nextLabel = memoryRound === 2 ? "Pass Human Studies →" : "Next trial →";

  scene.innerHTML = `
    <article class="course">
      <h2 class="lab-title">What changed on the Dean’s desk?</h2>
      <p class="lab-intro">Take a look at the Dean’s papers. When you’re ready, look away for a moment and find what changed.</p>
      <div class="board">
        <div class="board-top">
          <span>The Dean’s desk</span>
          <span id="deskLabel"></span>
        </div>
        <div id="memoryGrid" class="memory-grid" role="group" aria-label="Objects on the Dean’s desk"></div>
      </div>
      <div class="actions">
        <button class="btn" id="switchDesk"></button>
        <button class="btn secondary" id="memoryNext" disabled>${nextLabel}</button>
      </div>
      <div class="note" id="memoryFeedback" role="status"></div>
      <div id="memoryExplain"></div>
    </article>
  `;

  const grid = el("memoryGrid");
  const tiles = shelf.map((item, i) => {
    const button = document.createElement("button");
    button.className = "memory-tile";
    button.type = "button";
    grid.appendChild(button);

    button.onclick = () => {
      if (memoryView !== "after" || memoryPassed) return;

      if (i === change.index) {
        memoryPassed = true;
      } else if (!memoryGuesses.includes(i)) {
        memoryGuesses.push(i);
      }

      update();
      if (memoryPassed) el("memoryNext").focus();
    };

    return button;
  });

  function update() {
    const deskLabel = el("deskLabel");
    const switchDesk = el("switchDesk");

    if (memoryView === "before") {
      deskLabel.textContent = "Original desk";
      switchDesk.textContent = "I’m ready →";
    } else if (memoryView === "blank") {
      deskLabel.textContent = "Looking away…";
      switchDesk.textContent = "Look back";
    } else {
      deskLabel.textContent = "Something changed";
      switchDesk.textContent = "See original again";
    }

    switchDesk.setAttribute("aria-disabled", String(memoryPassed || memoryView === "blank"));
    el("memoryNext").disabled = !memoryPassed;

    shelf.forEach((item, i) => {
      const button = tiles[i];
      button.className = "memory-tile";
      button.innerHTML = "";

      let paper = item;
      if (memoryView === "blank") {
        paper = null;
      } else if (memoryView === "after" && i === change.index) {
        paper = change.item;
      }

      button.setAttribute("aria-disabled", String(memoryView !== "after" || memoryPassed));

      if (memoryPassed && i === change.index) {
        button.classList.add("correct");
      } else if (memoryGuesses.includes(i)) {
        button.classList.add("wrong");
      }

      let name = "Empty spot";
      if (paper) {
        const horn = paper.horn ? "horn on " + paper.horn : "";
        name = [paper.title, paper.detail, paper.tone, horn].filter(Boolean).join(", ");
        button.appendChild(deskPaper(paper));
      }

      button.setAttribute("aria-label", "Position " + (i + 1) + ", " + name);
    });

    const feedback = el("memoryFeedback");
    feedback.className = "note";
    if (memoryPassed) {
      feedback.className = "note good";
      feedback.textContent = change.description;
    } else if (memoryGuesses.length) {
      feedback.className = "note bad";
      feedback.textContent = "That wasn't it. Have another look.";
    } else if (memoryView === "before") {
      feedback.textContent = "Try to remember what’s on the desk.";
    } else if (memoryView === "blank") {
      feedback.textContent = "Look away for a moment…";
    } else {
      feedback.textContent = "Click the spot where something changed.";
    }

    el("memoryExplain").innerHTML = memoryPassed ? `<p>${change.explanation}</p>` : "";
  }

  el("switchDesk").onclick = () => {
    if (memoryPassed || memoryView === "blank") return;

    if (memoryView === "after") {
      memoryView = "before";
      update();
      return;
    }

    memoryView = "blank";
    update();

    memoryTimer = setTimeout(() => {
      if (el("memoryGrid") !== grid) return;

      memoryView = "after";
      update();
      if (document.activeElement === el("switchDesk")) tiles[0].focus();
    }, 350);
  };

  el("memoryNext").onclick = () => {
    if (!memoryPassed) return;

    if (memoryRound < 2) {
      memoryRound++;
      memoryView = "before";
      memoryGuesses = [];
      memoryPassed = false;
      memoryLesson();
      window.scrollTo(0, 0);
    } else {
      next();
    }
  };

  update();
}

function leaveMemory() {
  clearTimeout(memoryTimer);
  if (memoryView === "blank") memoryView = "after";
}
