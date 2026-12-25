"use strict";

const scene = el("scene");
const nav = el("nav");
let page = 0;
let student = "";

const pages = [
  { title: "Admissions", show: admission },
  { title: "Shadow Science", show: shadowLesson },
  { title: "Sneaking", show: sneakLesson },
  { title: "Doorology", show: doorLesson, leave: leaveDoors },
  { title: "Human Studies", show: memoryLesson, leave: leaveMemory },
  { title: "Final exam", show: finalExam },
  { title: "Finished for now", show: finished }
];

function render() {
  nav.hidden = page === 0;
  nav.innerHTML = page === 0 ? "" : '<button id="back">← Back</button><span>'+escapeHTML(pages[page].title)+'</span>';
  if (page > 0) el("back").onclick = () => go(page - 1);
  pages[page].show();
}

function go(n) {
  if (pages[page].leave) pages[page].leave();
  page = Math.max(0, Math.min(pages.length - 1, n));
  render();
  window.scrollTo(0, 0);
}

function resetProgress() {
  shadowRound=0; shadowDistance=3; shadowPassed=false;
  sneakRound=0; path=[]; routePassed=false;
  doorRound=0; chosenDoor=-1; resetDoorTrial();
  clearTimeout(memoryTimer); memoryRound=0; memoryView="before"; memoryGuesses=[]; memoryPassed=false;
  examMoment=0; examFailed=false; examScared=false;
}

function startStudent(name) {
  if (name !== student) resetProgress();
  student = name;
  next();
}

function next() {
  go(page + 1);
}


function finished() {
  scene.innerHTML = '<article class="course"><h2>Finished for now.</h2><p>Use Back to revisit the experiment.</p></article>';
}
characterReady.then(() => {
  const missing = Object.keys(drawings).filter(name => !characters[name]);
  const notice = el("artNotice");
  notice.hidden = missing.length === 0;
  notice.textContent = missing.length ? "Could not load: " + missing.map(name => drawings[name]).join(", ") + ". Check the artwork files and reload. You can still use the lessons." : "";
  render();
});
