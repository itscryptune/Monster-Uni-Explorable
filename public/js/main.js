"use strict";

const scene = el("scene");
const nav = el("nav");
let page = 0;
let student = "";

const pages = [
  { title: "Admissions", show: admission },
  { title: "Finished for now", show: finished }
];

function render() {
  nav.hidden = page === 0;
  nav.innerHTML = page === 0 ? "" : '<button id="back">← Back</button><span>'+escapeHTML(pages[page].title)+'</span>';
  if (page > 0) el("back").onclick = () => go(page - 1);
  pages[page].show();
}

function go(n) {
  page = Math.max(0, Math.min(pages.length - 1, n));
  render();
  window.scrollTo(0, 0);
}

function next() {
  go(page + 1);
}


function finished() {
  scene.innerHTML = '<article><h2>Finished for now.</h2><p>Use Back to return to admissions.</p></article>';
}
render();
