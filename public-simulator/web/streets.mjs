const el=id=>document.getElementById(id);
const roads=el('roads'),pin=el('pin'),status=el('mapStatus');
let city,visible=false,drag,zoom,home,x,y,frame;
// Inner-city extents in km west, north, east and south of the profile point.
// Limit the whole viewport, including the edges, rather than only the centre.
const extent={
 hyderabad:[11,8,10,8],bengaluru:[10,10,11,11],mumbai:[6,8,5,10],
 delhi:[7,8,7,10],chennai:[8,6,4,9],'new-york':[1.1,6,7,5],
 dubai:[6,7,9,9],london:[12,10,12,10],singapore:[8,9,8,4]
};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const tiles=new Map();
function dimensions(z){
 const world=256*2**z;
 const rad=clamp(city.lat,-85,85)*Math.PI/180;
 const unit=world/(40075*Math.cos(rad));
 const [w,n,e,s]=extent[city.slug]||[2,2,2,2];
 return {cx:world*(city.lon+180)/360,cy:world*(1-Math.asinh(Math.tan(rad))/Math.PI)/2,
  west:w*unit,north:n*unit,east:e*unit,south:s*unit};
}
function minZoom(){
 let z=13;
 while(z<19){
  const m=dimensions(z);
  if(m.west+m.east>=roads.clientWidth&&m.north+m.south>=roads.clientHeight)break;
  z++;
 }
 return z;
}
function clear(){
 tiles.clear();roads.replaceChildren();pin.hidden=true;el('retry').hidden=true;
}
function check(){
 const current=[...tiles.values()];
 const failed=current.some(i=>i.complete&&!i.naturalWidth);
 el('retry').hidden=!failed;
 status.textContent=failed?'Some streets could not load.':current.some(i=>!i.complete)?'Loading streets…':'Drag or use arrow keys to explore central '+city.name+'.';
}
function paint(){
 if(!visible||!city||city.slug==='neo'||!roads.clientWidth)return;
 const min=minZoom();
 if(zoom<min){x*=2**(min-zoom);y*=2**(min-zoom);zoom=min}
 const m=dimensions(zoom),w=roads.clientWidth,h=roads.clientHeight;
 x=clamp(x,w/2-m.west,m.east-w/2);
 y=clamp(y,h/2-m.north,m.south-h/2);
 const left=Math.round(m.cx+x-w/2),top=Math.round(m.cy+y-h/2);
 const used=new Set();
 for(let i=Math.floor(left/256);i*256<left+w;i++)for(let j=Math.floor(top/256);j*256<top+h;j++){
  const key=zoom+'/'+i+'/'+j;
  used.add(key);
  let img=tiles.get(key);
  if(!img){
   img=new Image();img.alt='';img.draggable=false;
   img.onload=img.onerror=()=>{if(tiles.get(key)===img)check()};
   img.src='https://tile.openstreetmap.org/'+key+'.png';
   tiles.set(key,img);roads.append(img);
  }
  img.style.left=i*256-left+'px';img.style.top=j*256-top+'px';
 }
 for(const [key,img] of tiles)if(!used.has(key)){img.remove();tiles.delete(key)}
 pin.hidden=false;pin.style.left=m.cx-left+'px';pin.style.top=m.cy-top+'px';
 el('nearer').disabled=zoom===19;el('farther').disabled=zoom===min;
 check();
}
function center(){drag=null;x=y=0;zoom=home;paint()}
export function setCity(c){
 city=c;clear();home=c.slug==='new-york'?17:15;
 for(const id of ['map','mapLink','mapNav'])el(id).hidden=c.slug==='neo';
 el('mapTitle').textContent=c.name+' street map';el('pinName').textContent=c.name;
 status.textContent='';center();
}
function scale(delta){
 const z=clamp(zoom+delta,minZoom(),19);
 x*=2**(z-zoom);y*=2**(z-zoom);zoom=z;paint();
}
el('nearer').onclick=()=>scale(1);
el('farther').onclick=()=>scale(-1);
el('center').onclick=center;
el('retry').onclick=()=>{clear();paint()};
roads.onpointerdown=e=>{if(e.isPrimary){roads.setPointerCapture(e.pointerId);drag=e}};
roads.onpointermove=e=>{
 if(!drag||drag.pointerId!==e.pointerId)return;
 x+=drag.clientX-e.clientX;y+=drag.clientY-e.clientY;drag=e;
 cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);
};
roads.onlostpointercapture=()=>drag=null;
roads.onkeydown=e=>{
 const d={ArrowLeft:[-96,0],ArrowRight:[96,0],ArrowUp:[0,-96],ArrowDown:[0,96]}[e.key];
 if(d){e.preventDefault();x+=d[0];y+=d[1];paint()}
};
new ResizeObserver(paint).observe(roads);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;paint()}).observe(roads);
