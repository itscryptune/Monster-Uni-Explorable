let examMoment = 0, examFailed = false, examScared = false;
function drawDeanScene(){
  const g=startCanvas("deanScene",720,310);
  labBackdrop(g,720,310);
  rect(g,0,230,720,80,"#e4e1da",null);
  line(g,[[0,230],[720,230]],"#b9b5ab",1.5);
  drawDoor(g,114,57,105,173,"#afb998","B");
  if(examScared){
    silhouette(g,274,230,190,"#3d4c3d");
    txt(g,"BOO!",284,32,29,"#a05240","center","Georgia");
  }
  if(examMoment===3&&!examScared){
    txt(g,"He left.",470,291,14,pen,"center","Georgia");
    return;
  }
  const deanLooking=examMoment!==2;
  const dx=examScared?470:examMoment===0?415:470,dy=examScared?120:151;
  const pose=examScared?"deanScared":["deanStanding","deanDrinking","deanAway"][examMoment];
  const dean=characters[pose];
  if(dean&&dean.naturalWidth){
    // Each pose uses the same anchor and size, so the Dean does not jump when changing pose.
    g.drawImage(dean,dx-64,dy-100,140,200);
  }else{
    rect(g,dx-28,dy-50,56,137,"#afb998",pen,2);
    txt(g,"Dean",dx,dy+20,14,pen,"center");
  }
  if(examScared){
    const spill=characters.deanSpill;
    if(spill&&spill.naturalWidth)g.drawImage(spill,545,124,104,158);
    else oval(g,598,266,40,8,"#b9997e",null);
  }
  if(examFailed&&examMoment!==3)txt(g,"Really?",490,35,22,"#a05240","center","Georgia");
  txt(g,examScared?"The Dean":examMoment===1?"Tea break":deanLooking?"He can see you":"He looks away",470,291,14,pen,"center","Georgia");
}

function finalExam(){
  scene.innerHTML='<article class="course final-course">' +
    '<p class="eyebrow">Final practical: Surprise!</p>' +
    '<h2 class="final-title">Here he comes!</h2>' +
    '<p class="lab-intro">One last exam. The Dean says he hasn’t been scared in forty years. Let’s see about that.</p>' +
    '<div class="final-art">' +
    '<canvas id="deanScene" aria-label="The Dean approaching with tea">' +
    '</canvas>' +
    '</div>' +
    '<div id="examFeedback" class="note" role="status">' +
    '</div>' +
    '<div class="final-actions">' +
    '<button class="btn secondary" id="waitDean">Wait a little →</button>' +
    '<button class="btn rust" id="boo">BOO!</button>' +
    '<button class="btn secondary" id="tryDean" hidden>Try again</button>' +
    '<button class="btn" id="graduate" hidden>Finish the practical →</button>' +
    '</div>' +
    '<p class="final-reaction" id="deanQuote" hidden>' +
    '</p>' +
    '</article>';
  function update(){
    drawDeanScene();
    el("waitDean").hidden=examScared||examFailed;
    el("boo").hidden=examScared||examFailed;
    el("tryDean").hidden=!examFailed;
    el("graduate").hidden=!examScared;
    el("deanQuote").hidden=!examScared;
    el("deanQuote").textContent="“Fine. You pass. Someone get me a towel.”";
    el("examFeedback").className="note"+(examScared?" good":examFailed?" bad":"");
    el("examFeedback").textContent=examScared?"The Dean jumped and spilled his tea. Four years of university finally paid off.":examFailed?(examMoment===3?"Too late. He’s gone back to his office.":"He saw you coming. Try again."):["He’s looking straight at you.","He’s having his tea. Wait a little longer.","He’s looking the other way."][examMoment];
  }
  el("waitDean").onclick=()=>{
    if(examScared||examFailed)return;
    examMoment++;
    if(examMoment===3)examFailed=true;
    update();
  };
  el("boo").onclick=()=>{
    if(examScared||examFailed)return;
    if(examMoment===2)examScared=true;
    else examFailed=true;
    update();
  };
  el("tryDean").onclick=()=>{examMoment=0;examFailed=false;examScared=false;update();};
  el("graduate").onclick=()=>{if(examScared)next();};
  update();
}
