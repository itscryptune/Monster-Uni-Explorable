let sneakRound = 0, path = [], routePassed = false;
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
const routeBudgets = [8,13];
function same(a,b){return a&&b&&a[0]===b[0]&&a[1]===b[1];}
function routeTotal(map,steps){
  return steps.slice(1).reduce((total,[r,c])=>total+Number(map[r][c].match(/^[136]$/)?.[0]||0),0);
}
function atGoal(map,steps){
  const last=steps.at(-1);
  return !!last&&map[last[0]]?.[last[1]]==="G";
}
function canStep(map,steps,r,c){
  const cur=steps.at(-1);
  return !!cur&&!!map[r]?.[c]&&map[r][c]!=="#"&&!atGoal(map,steps)
    &&!steps.some(p=>same(p,[r,c]))&&Math.abs(r-cur[0])+Math.abs(c-cur[1])===1;
}
function renderCorridor(map,steps,grid,onMove){
  const cur=steps[steps.length-1];
  grid.innerHTML="";
  map.forEach((row,r)=>[...row].forEach((cell,c)=>{
    const b=document.createElement("button");
    b.type="button";
    const visited=steps.some(p=>same(p,[r,c]));
    const current=same(cur,[r,c]);
    const canMove=canStep(map,steps,r,c);
    const cls=cell==="#"?"wall":cell==="1"?"carpet":cell==="6"?"squeak":"wood";
    b.className="tile "+cls+(current?" current":visited?" used":"")+(canMove?" available":"");
    b.disabled=!canMove;
    b.setAttribute("aria-label",cell==="#"?"Wall":cell==="S"?"Start":cell==="G"?"Exit":cls+", "+cell+" noise points, row "+(r+1)+", column "+(c+1));
    b.innerHTML=cell==="S"?"IN":cell==="G"?"OUT":cell==="#"?"":'<span class="cost">'+cell+'</span>';
    if(current)b.innerHTML+='<img class="monster-token" src="'+drawings.green+'" alt="" aria-hidden="true">';
    else if(visited)b.innerHTML+="<span class='trail' aria-hidden='true'></span>";
    b.onclick=()=>{if(canMove){onMove(r,c);const next=grid.querySelector(".available");if(next)next.focus({preventScroll:true});}};
    grid.appendChild(b);
  }));
}
function sneakLesson(){
  if(!path.length)path=[[2,0]];
  scene.innerHTML='<article class="course">' +
    '<div class="course-head">' +
    '<div>' +
    '<h2>Don’t wake Professor Grumble.</h2>' +
    '<p class="lede">'+(sneakRound===0?'The best scare is the one nobody sees coming. Professor Grumble is asleep. Let’s see if you can sneak to the other side without waking him up.':'Bad news. The janitor moved the carpets.')+'</p>' +
    '</div>' +
    '</div>' +
    '<p>Click a square next to you to move. Try to reach OUT without going over <strong>'+routeBudgets[sneakRound]+' noise points</strong>.</p>' +
    '<div class="board">' +
    '<div class="board-top">' +
    '<span>West corridor</span>' +
    '</div>' +
    '<div class="route-wrap">' +
    '<div id="routeGrid" class="route-grid" role="group" aria-label="Corridor map">' +
    '</div>' +
    '<div class="route-side">' +
    '<div class="key">' +
    '<span>' +
    '<i class="swatch carpet">' +
    '</i>Carpet +1</span>' +
    '<span>' +
    '<i class="swatch wood">' +
    '</i>Wood +3</span>' +
    '<span>' +
    '<i class="swatch squeak">' +
    '</i>Squeak +6</span>' +
    '</div>' +
    '<div>Noise <strong id="noiseTotal">' +
    '</strong>' +
    '</div>' +
    '<div>Steps <strong id="stepTotal">' +
    '</strong>' +
    '</div>' +
    '<div class="actions" style="margin-top:0">' +
    '<button class="btn secondary" id="undo">Undo</button>' +
    '<button class="btn secondary" id="clearRoute">Restart</button>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div id="routeFeedback" class="note" role="status">' +
    '</div>' +
    '<div id="routeExplain">' +
    '</div>' +
    '<div class="actions">' +
    '<button class="btn" id="routeNext" disabled>'+(sneakRound===0?'Another corridor →':'Pass Sneaking →')+'</button>' +
    '</div>' +
    '</article>';
  function update(){
    const map=routeMaps[sneakRound],noise=routeTotal(map,path);
    routePassed=atGoal(map,path)&&noise<=routeBudgets[sneakRound];
    renderCorridor(map,path,el("routeGrid"),(r,c)=>{path.push([r,c]);update();});
    el("noiseTotal").textContent=noise+" / "+routeBudgets[sneakRound];
    el("stepTotal").textContent=path.length-1;
    el("undo").disabled=path.length<2;
    el("routeNext").disabled=!routePassed;
    el("routeFeedback").className="note "+(routePassed?"good":noise>routeBudgets[sneakRound]?"bad":"");
    el("routeFeedback").textContent=routePassed?"You made it! He’s still asleep.":noise>routeBudgets[sneakRound]?"Too loud! He opened one eye. Go back a few steps.":"The carpet is quiet. The squeaky floor isn’t.";
    el("routeExplain").innerHTML=routePassed?'<p>The shortcut would cost '+map[2].split("").reduce((n,x)=>n+(/^[136]$/.test(x)?Number(x):0),0)+' noise points. You took '+(path.length-1)+' steps and made only '+noise+'. More steps, less noise!</p>':"";
  }
  el("undo").onclick=()=>{if(path.length>1)path.pop();update();};
  el("clearRoute").onclick=()=>{path=[[2,0]];update();};
  el("routeNext").onclick=()=>{if(!routePassed)return;if(sneakRound===0){sneakRound=1;path=[[2,0]];sneakLesson();window.scrollTo(0,0);}else next();};
  update();
}
