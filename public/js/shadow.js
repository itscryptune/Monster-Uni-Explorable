let shadowRound = 0, shadowDistance = 3, shadowPassed = false;
let shadowDistances = [3,2.4];

function showShadow(round){
  shadowRound=round;
  shadowDistance=shadowDistances[round];
  shadowLesson();
}

function shadowHeight(wall,distance){return wall/distance;}
function shadowLesson(){
  const wall=shadowRound===0?6:9;
  scene.innerHTML='<article class="course">' +
    '<h2 class="lab-title">'+(shadowRound===0?'Can you make yourself look bigger?':'The professor moved the wall.')+'</h2>' +
    '<p class="lab-intro">'+(shadowRound===0?'You are just 1 m tall. How will you scare someone? According to university standards, your shadow has to be 3 m tall. Not taller, not shorter. Pretty strict, right? Scaring isn’t an easy job. You’ve got to stick to the Dean’s rules.':'The wall is farther from the torch. Can you get a three-metre shadow again?')+'</p>' +
    '<div class="board">' +
    '<div class="board-top">' +
    '<span>Make a 3 m shadow</span>' +
    '<span class="shadow-target" id="shadowTarget">' +
    '</span>' +
    '</div>' +
    '<canvas id="shadow" aria-label="Torch, movable monster, and its projected shadow.">' +
    '</canvas>' +
    '<div class="shadow-controls">' +
    '<div class="shadow-heading">' +
    '<label for="distance">Move the monster</label>' +
    '<output id="distanceValue">' +
    '</output>' +
    '</div>' +
    '<input id="distance" type="range" min="1.5" max="'+(wall-.5)+'" step=".1" value="'+shadowDistance+'">' +
    '<div class="range-labels">' +
    '<span>← Towards the torch</span>' +
    '<span>Towards the wall →</span>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div class="note" id="shadowFeedback" role="status">' +
    '</div>' +
    '<p class="explain" id="shadowExplanation" hidden>' +
    '</p>' +
    '<div class="actions">' +
    '<button class="btn" id="shadowNext" disabled>'+(shadowRound===0?'Try again with a bigger room →':'Off to Sneaking →')+'</button>' +
    '</div>' +
    '</article>';
  function update(){
    shadowDistance=Number(el("distance").value);
    shadowDistances[shadowRound]=shadowDistance;
    const height=shadowHeight(wall,shadowDistance);
    shadowPassed=height===3;
    el("distanceValue").textContent=shadowDistance.toFixed(1)+" m from torch";
    el("shadowTarget").innerHTML='Now: <strong class="'+(shadowPassed?'success-text':'')+'">'+height.toFixed(1)+' m</strong>';
    el("shadowFeedback").className="note"+(shadowPassed?" good":"");
    el("shadowFeedback").textContent=shadowPassed?"Exactly 3 m. The Dean approves!":height<3?"Too small. Move towards the torch.":"Too big. Move towards the wall.";
    el("shadowExplanation").hidden=!shadowPassed;
    el("shadowExplanation").textContent=shadowRound===0?"Light spreads out from the torch. The closer you stand to it, the more of the wall you block.": "The wall is "+wall+" m from the torch. You’re "+Number(shadowDistance.toFixed(1))+" m away. That makes your shadow "+Number(height.toFixed(1))+" times your height ("+wall+" ÷ "+Number(shadowDistance.toFixed(1))+").";
    el("shadowNext").disabled=!shadowPassed;
    drawShadow(wall,shadowDistance);
  }
  el("distance").oninput=update;
  el("shadowNext").onclick=()=>{if(shadowPassed)next();};
  update();
}

function silhouette(g,x,ground,h,color){
  const mask=monsterShadow("green",color);
  if(!mask){rect(g,x-h/3,ground-h,h*2/3,h,color,null);return;}
  const w=h*mask.width/mask.height;
  g.drawImage(mask,x-w/2,ground-h,w,h);
}
function drawShadow(wall,distance,target=3){
  const g=startCanvas("shadow",760,290);
  const ground=241, torchX=49, wallX=477, unit=30;
  const monX=torchX+(wallX-torchX)*distance/wall;
  const h=shadowHeight(wall,distance)*unit;
  labBackdrop(g,760,290);
  rect(g,531,10,214,245,"#f8f7f3","#d1cdc5",1);
  line(g,[[19,ground],[503,ground]],"#292b24",2);
  poly(g,[[torchX,ground],[wallX,ground-h],[wallX,ground]],"#f1e6bb",null);
  line(g,[[torchX,ground],[wallX,ground-h]],"#a95140",1.3);
  rect(g,wallX,18,9,ground-18,"#c4bdac",pen,1.4);
  rect(g,wallX-5,ground-h,5,h,"#294838",null);
  drawTorch(g,torchX,ground);
  monster(g,"green",monX,ground,unit);
  // Front view of the same projected height.
  silhouette(g,638,ground,h,"#354337");
  line(g,[[550,ground-target*unit],[727,ground-target*unit]],"#ad462e",1.5);
  txt(g,target+" m target",551,ground-target*unit-7,12,"#ad462e");
  txt(g,"Shadow on the wall",638,29,11,"#294838","center");
  txt(g,"Torch",torchX,266,11,"#294838","center");
  txt(g,"You",monX,266,11,"#294838","center");
  txt(g,"Wall",wallX,266,11,"#294838","center");
  txt(g,shadowHeight(wall,distance).toFixed(1)+" m tall",638,269,14,"#294838","center");
}

let torchBounds = null;
function alphaBounds(data,w,h){
  let left=w,top=h,right=-1,bottom=-1;
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      if(data[(y*w+x)*4+3]===0)continue;
      left=Math.min(left,x);top=Math.min(top,y);
      right=Math.max(right,x);bottom=Math.max(bottom,y);
    }
  }
  return right<left?null:[left,top,right-left+1,bottom-top+1];
}
function drawTorch(g,x,y){
  const image=characters.torch;
  if(!image||!image.naturalWidth){
    rect(g,x-43,y-6,35,12,"#888477",pen,1);
    rect(g,x-8,y-9,10,18,"#eedc9c",pen,1);
    return;
  }
  if(!torchBounds){
    const w=image.naturalWidth,h=image.naturalHeight;
    const canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=h;
    const context=canvas.getContext("2d");
    torchBounds=[0,0,w,h];
    try{
      context.drawImage(image,0,0);
      torchBounds=alphaBounds(context.getImageData(0,0,w,h).data,w,h)||torchBounds;
    }catch(error){
      // A canvas that cannot be read still lets us use the full image.
    }
  }
  const [sx,sy,w,h]=torchBounds;
  const width=Math.min(45,16*w/h),height=width*h/w;
  g.drawImage(image,sx,sy,w,h,x+2-width,y-height/2,width,height);
}
