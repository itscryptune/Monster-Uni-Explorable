function admission(){
  scene.innerHTML='<div class="hero">' +
    '<h1>How to graduate from <span>Monster University</span>' +
    '</h1>' +
    '<p class="lede">Apparently, being a monster isn’t enough. You need a degree.</p>' +
    '<p>Pass four classes and a final exam to graduate.</p>' +
    '<div class="hero-art">' +
    '<img src="'+drawings.pink+'" alt="Pink one-eyed monster">' +
    '<img src="'+drawings.green+'" alt="Green two-eyed monster">' +
    '</div>' +
    '<div id="enroll" class="enrollment">' +
    '<label class="label" for="studentName">What’s your name?</label>' +
    '<div class="field">' +
    '<input type="text" id="studentName" maxlength="32" placeholder="e.g. Bogsworth" value="'+escapeHTML(student)+'">' +
    '<button class="btn" type="button" id="enrollButton">Enroll me →</button>' +
    '</div>' +
    '</div>' +
    '</div>';
  const nameInput=el("studentName");
  function enroll(){
    student=nameInput.value.trim() || "Monster";
    next();
  }
  el("enrollButton").onclick=enroll;
  nameInput.onkeydown=e=>{
    if(e.key==="Enter"&&!e.isComposing){e.preventDefault();enroll();}
  };
}
