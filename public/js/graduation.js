function graduation() {
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  scene.innerHTML = `
    <div class="center">
      <h2>You actually graduated.</h2>
      <p>We were beginning to worry.</p>
    </div>
    <div class="diploma">
      <div class="diploma-inner">
        <p class="university-name">Monster University</p>
        <p class="certificate-name">Certificate of Graduation</p>
        <p class="certificate-line">This certifies that</p>
        <h2>${escapeHTML(student)}</h2>
        <p class="certificate-line">has earned the degree of</p>
        <h3 class="degree-name">Bachelor of Applied Monstering</h3>
        <p class="passed">Having passed all four classes and the final practical.</p>
        <div class="certificate-bottom">
          <div>
            <div class="signed">Dean Grumble</div>
            <div class="sign-label">Dean of the University</div>
          </div>
          <div class="seal">
            <img src="${drawings.green}" alt="">
            <span>OFFICIALLY<br>MONSTROUS</span>
          </div>
          <div>
            <div class="date">${escapeHTML(today)}</div>
            <div class="sign-label">Date of graduation</div>
          </div>
        </div>
      </div>
    </div>
    <div class="center print-hide" style="margin:21px auto;max-width:560px">
      <p> Great Job Graduating! Now comes the really scary part: finding a job.</p>
      <div class="actions" style="justify-content:center">
        <button class="btn" id="print">Print diploma</button>
        <button class="btn secondary" id="again">Enroll another monster</button>
      </div>
    </div>
  `;

  el("print").onclick = () => window.print();
  el("again").onclick = () => {
    resetProgress();
    student = "";
    go(0);
  };
}
