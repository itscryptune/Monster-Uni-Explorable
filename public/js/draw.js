function startCanvas(id,w,h){
  const c=el(id);
  const scale=Math.min(window.devicePixelRatio||1,2);
  c.width=w*scale;c.height=h*scale;
  c.style.aspectRatio=w+"/"+h;
  const g=c.getContext("2d");g.scale(scale,scale);
  g.lineCap="round";g.lineJoin="round";
  return g;
}
function labBackdrop(g,w,h){
  const wash=g.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,"#e0dfdb");
  wash.addColorStop(.48,"#efeeea");
  wash.addColorStop(1,"#faf9f5");
  g.fillStyle=wash;
  g.fillRect(0,0,w,h);
}
function line(g,pts,color="#292b24",width=2){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function poly(g,pts,fill,stroke="#292b24",width=2){
  g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function rect(g,x,y,w,h,fill,stroke="#292b24",width=2){
  g.fillStyle=fill;g.fillRect(x,y,w,h);if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.strokeRect(x,y,w,h);}
}
function txt(g,s,x,y,size=13,color="#292b24",align="left",font="Arial"){
  g.fillStyle=color;g.font=size+"px "+font;g.textAlign=align;g.fillText(s,x,y);
}

const pen = "#454438";
function oval(g,x,y,rx,ry,fill,stroke="#292b24",width=2){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function inkShape(g,draw,fill=null,stroke=pen,width=1.9){
  g.beginPath();draw(g);
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
const pagePaper = "#fcf9ef";
const characters = {};
const characterReady = Promise.all(Object.entries(drawings).map(([name,src])=>{
  const image=new Image();
  return new Promise(resolve=>{
    image.onload=()=>{characters[name]=image;resolve();};
    image.onerror=()=>{characters[name]=null;resolve();};
    image.src=src;
  });
}));

function monster(g,name,x,ground,height,flip=false){
  const image=characters[name];
  if(!image||!image.naturalWidth){
    rect(g,x-height/3,ground-height,height*2/3,height,"#a2b08c",pen,1);
    txt(g,"?",x,ground-height/2,Math.max(8,height/3),pen,"center");
    return;
  }
  const width=height*image.naturalWidth/image.naturalHeight;
  g.save();
  g.translate(x,ground);
  if(flip)g.scale(-1,1);
  g.imageSmoothingEnabled=true;
  g.drawImage(image,-width/2,-height,width,height);
  g.restore();
}

const silhouettes = {};
function monsterShadow(name,color){
  const key=name+color;
  if(silhouettes[key])return silhouettes[key];
  const image=characters[name],mask=document.createElement("canvas");
  if(!image||!image.naturalWidth)return null;
  mask.width=image.naturalWidth;mask.height=image.naturalHeight;
  const g=mask.getContext("2d");
  g.drawImage(image,0,0);
  g.globalCompositeOperation="source-in";
  g.fillStyle=color;
  g.fillRect(0,0,mask.width,mask.height);
  silhouettes[key]=mask;
  return mask;
}
