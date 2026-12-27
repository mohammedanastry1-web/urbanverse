import {landmarks, render} from './landmarks.mjs';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
let angle=-.65,zoom=1,state;
let currentCity, overview=false;
const toggle=document.getElementById('toggleView');
function resetCamera(){angle=-.38;zoom=1}
function changeView(value){
  overview=value;
  resetCamera();
  refresh();
}
toggle.onclick=()=>changeView(!overview);
document.getElementById('inspect').onclick=()=>changeView(true);
let blocks=[];
function layout(slug){
const seed=Array.from(slug).reduce((v,c)=>(v*31+c.charCodeAt(0))%997,0);blocks=[];
for(let x=-5;x<=5;x++) for(let y=-5;y<=5;y++){
  if(x===-2)continue;
  const id=(x+5)*11+y+5;
  const r=(id*73+17+seed*(id+1))%101/101;
  const height=.22+(.25+r)*3.1*Math.exp(-((x-1)**2+y*y)/10)+r*.58;
  blocks.push({x,y,id,height});
}
}
export function draw(event,outage,traffic,plan){
  const city=document.getElementById("place").value;if(city!==currentCity){currentCity=city;overview=false;resetCamera();layout(city)}
  state=[event,outage,traffic,plan];
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
  const model=landmarks.get(city);
  const show=model&&!overview;
  const label=show?model[0]:'City overview';
  document.getElementById('modelName').textContent=label;
  toggle.hidden=!model;
  toggle.textContent=show?'View city':'View landmark';
  canvas.setAttribute('aria-label',label+'. Illustrative 3D model. Drag to rotate or use the buttons below.');
  if(show)return render(ctx,city,angle,zoom,w,h);
  const scale=Math.min(w/16.3,h/10.7)*zoom;
  const c=Math.cos(angle),s=Math.sin(angle);
  const depth=(x,y)=>x*s+y*c;
  const point=(x,y,z)=>[w/2+(x*c-y*s)*scale,h*.51+(depth(x,y)*.5-z*.866)*scale];
  function poly(points,color){
    ctx.beginPath();
    points.forEach(([x,y,z],i)=>ctx[i?'lineTo':'moveTo'](...point(x,y,z)));
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function tile(x,y,z,width,length,color){
    const a=width/2,b=length/2;
    poly([[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]],color);
  }
  function box(x,y,z,size,colors,lit=false){
    const a=size/2;
    for(const side of [0,1]){
      const sign=Math.sign(side?c:s)||1;
      const p=(u,v)=>side?[x+u,y+sign*a,v]:[x+sign*a,y+u,v];
      poly([p(-a,0),p(a,0),p(a,z),p(-a,z)],colors[side]);
      if(lit)for(let k=.14;k<z-.06;k+=.15){
        poly([p(-a*.8,k),p(a*.8,k),p(a*.8,k+.033),p(-a*.8,k+.033)],side?'#67ede3':'#91acff');
      }
    }
    tile(x,y,z,size,size,colors[2]);
  }
  tile(0,0,0,11.3,11.3,'#142f46');
  tile(-2,0,0,1.1,11.3,event===1?'#148bc1':'#06698b');
  for(let j=0;j<28;j++)tile(-2+.28*Math.sin(j*13),j*.39-5.3,0,.18,.035,'#39c4d5');
  for(let j=-5;j<=5;j++){
    tile(j+.5,0,0,.04,11,'#33768d');
    tile(0,j+.5,0,11,.04,'#33768d');
  }
  for(const y of [-3.5,.5,3.5])tile(-2,y,0,1.4,.23,'#94adc3');
  if(event===1)tile(-1.5,0,0,.27,11,'#ff8c46');
  if(event===2)tile(.5,0,0,.19,11,'#ff8c46');
  if(event===3)tile(2.75,.5,0,5.5,.2,'#ff8c46');
  for(let i=0;i<(plan?.detour||0);i++)tile(0,i?3.5:-3.5,0,11,.12,'#64ffb3');
  for(let i=0;i<traffic*2;i++){
    const x=(i*37%10)-4.5,y=(i*79%109)/10-5.4;
    if((event===1&&x===-1.5)||(event===2&&x===.5)||(event===3&&x>0&&Math.abs(y-.5)<.2))continue;
    tile(x,y,0,.073,.15,i%3?'#fff6c9':'#ff8464');
  }
  for(const {x,y,id,height} of blocks.sort((a,b)=>depth(a.x,a.y)-depth(b.x,b.y))){
    const dark=(id*59)%101<outage;
    if(event===1&&Math.abs(x+2)===1){tile(x,y,0,.85,.85,'#128ab7');continue}
    if(event===3&&x>0&&y===0){box(x,y,.12,.7,['#843d31','#c2623d','#ffb669']);continue}
    if(id%9===0){tile(x,y,0,.8,.8,'#157363');box(x,y,.31,.42,['#115348','#118577','#56c594']);continue}
    const colors=dark?['#142032','#1e2a3c','#374459']:id%4===0?['#373880','#5159a7','#a3abfd']:['#19496e','#237597','#81cce0'];
    box(x,y,height,.69,colors,!dark);
    if(!dark)tile(x,y,height+.01,.41,.41,'#477694');
    if(height>2.6)tile(x,y,height+.02,.2,.2,'#ffdd96');
  }
}
function refresh(){if(state)draw(...state)}
let start;
canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
  if(start==null)return;
  angle+=(e.clientX-start)*.01;start=e.clientX;refresh();
};
canvas.onlostpointercapture=()=>start=null;
for(const [id,turn,factor] of [['left',-.3,1],['right',.3,1],['plus',0,1.16],['minus',0,1/1.16],['homeView',0,1]]){
  document.getElementById(id).onclick=()=>{
    angle=id==='homeView'?-.38:angle+turn;
    zoom=id==='homeView'?1:Math.max(.6,Math.min(2,zoom*factor));refresh();
  };
}
window.addEventListener('resize',refresh);
