function admission() {
  scene.innerHTML = `
    <div class="hero">
      <h1>How to graduate from <span>Monster University</span></h1>
      <p class="lede">Apparently, being a monster isn’t enough. You need a degree.</p>
      <p>Pass four classes and a final exam to graduate.</p>
      <div class="hero-art">
        <img src="${drawings.pink}" alt="Pink one-eyed monster">
        <img src="${drawings.green}" alt="Green two-eyed monster">
      </div>
      <div id="enroll" class="enrollment">
        <label class="label" for="studentName">What’s your name?</label>
        <div class="field">
          <input type="text" id="studentName" maxlength="32" placeholder="Your Monster Name"
            required aria-describedby="nameError" value="${escapeHTML(student)}">
          <button class="btn" type="button" id="enrollButton">Enroll me →</button>
        </div>
        <p class="name-error" id="nameError" role="alert" hidden>Please enter your monster name.</p>
      </div>
    </div>
  `;

  const nameInput = el("studentName");
  const nameError = el("nameError");

  function enroll() {
    const name = nameInput.value.trim();

    if (!name) {
      nameError.hidden = false;
      nameInput.setAttribute("aria-invalid", "true");
      nameInput.focus();
      return;
    }

    startStudent(name);
  }

  nameInput.oninput = () => {
    if (nameInput.value.trim()) {
      nameError.hidden = true;
      nameInput.removeAttribute("aria-invalid");
    }
  };

  el("enrollButton").onclick = enroll;

  nameInput.onkeydown = event => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      enroll();
    }
  };
}
