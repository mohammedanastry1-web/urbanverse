const el=id=>document.getElementById(id);
const view=el('viewport'),canvas=el('earth'),ctx=canvas.getContext('2d',{willReadFrequently:true});
canvas.width=960;canvas.height=600;
const day=i=>new Date(Date.now()-i*86400000).toISOString().slice(0,10);
const sizes=[80,160,320,640,1280];
let firstLoad=true;
let city,lat,lon,zoom,auto,visible=false,sequence=0,drag,timer;
const date=el('mapDate'),status=el('mapStatus');
export function setCity(c){
 city=c;sequence++;drag=null;auto=true;zoom=1;lat=c.lat;lon=c.lon;
 for(const id of ['mapLink','satellite','mapNav'])el(id).hidden=c.slug==='neo';
 el('mapTitle').textContent=c.name+' satellite map';
 date.max=day(0);date.min='2019-01-01';date.value=day(0);
 clear();schedule();
 if(firstLoad&&location.hash==="#satellite"&&c.slug!=="neo")el("satellite").scrollIntoView();
 firstLoad=false;
}
function clear(){
 ctx.clearRect(0,0,960,600);el('marker').hidden=true;canvas.style.transform='';
 el('width').textContent='';status.textContent='Waiting for imagery…';
}
function span(){
 return [Math.min(80,sizes[zoom]/(111.32*Math.cos(lat*Math.PI/180))),sizes[zoom]/(111.32*1.6)];
}
function schedule(){
 sequence++;clearTimeout(timer);
 if(!city||city.slug==='neo'||!visible)return;
 timer=setTimeout(render,180);
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
async function render(){
 const ticket=++sequence;
 clear();
 const [w,h]=span();
 lon=clamp(lon,-180+w/2,180-w/2);lat=clamp(lat,-90+h/2,90-h/2);
 const box=[lon-w/2,lat-h/2,lon+w/2,lat+h/2].map(x=>x.toFixed(5)).join(',');
 el('nearer').disabled=zoom===0;el('farther').disabled=zoom===sizes.length-1;
 date.max=day(0);
 const dates=auto?[day(0),day(1),day(2)]:[date.value];
 el('worldview').href='https://worldview.earthdata.nasa.gov/?v='+box+'&t='+dates[0];
 const buffer=document.createElement('canvas');buffer.width=960;buffer.height=600;
 const b=buffer.getContext('2d',{willReadFrequently:true});
 for(const d of dates)for(const sensor of [0,1]){
   if(ticket!==sequence)return;
   status.textContent='Checking NASA coverage for '+d+'…';
   try{
    const img=new Image();
    img.src='/api/satellite?box='+box+'&day='+d+'&sensor='+sensor;
    await img.decode();
    if(ticket!==sequence)return;
    b.drawImage(img,0,0);
    const pixels=b.getImageData(0,0,960,600).data;
    let valid=0;
    for(let i=0;i<pixels.length;i+=388)if(pixels[i]+pixels[i+1]+pixels[i+2]>15)valid++;
    if(valid<1500)continue;
    ctx.drawImage(buffer,0,0);
    const marker=el('marker');
    marker.style.left=(50+100*(city.lon-lon)/w)+'%';marker.style.top=(50-100*(city.lat-lat)/h)+'%';marker.hidden=false;
    marker.title=city.name;
    el('width').textContent='≈ '+sizes[zoom]+' km across';
    date.value=d;
    status.textContent=d+' UTC · '+(sensor?'Terra MODIS':'NOAA-20 VIIRS')+(auto?' · Auto-check every 15 min':' · Selected date');
    el('worldview').href='https://worldview.earthdata.nasa.gov/?v='+box+'&t='+d;
    return;
   }catch{}
 }
 if(ticket===sequence)status.textContent='No usable image returned. Try a previous day or open NASA Worldview.';
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule()},{rootMargin:'180px'}).observe(el('satellite'));
date.onchange=()=>{if(date.value&&date.validity.valid){auto=false;schedule()}};
el('latest').onclick=()=>{auto=true;schedule()};
el('nearer').onclick=()=>{zoom=Math.max(0,zoom-1);schedule()};
el('farther').onclick=()=>{zoom=Math.min(sizes.length-1,zoom+1);schedule()};
el('center').onclick=()=>{lat=city.lat;lon=city.lon;zoom=1;schedule()};
function pan(x,y){const [w,h]=span();lon-=x*w;lat=clamp(lat+y*h,-85,85);schedule()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
canvas.onpointermove=e=>{
 if(drag){canvas.style.transform='translate('+(e.clientX-drag.clientX)+'px,'+(e.clientY-drag.clientY)+'px)';el('marker').hidden=true}
};
canvas.onpointerup=e=>{
 if(drag)pan((e.clientX-drag.clientX)/canvas.clientWidth,(e.clientY-drag.clientY)/canvas.clientHeight);
 drag=null;
};
canvas.onpointercancel=()=>{drag=null;schedule()};
view.onkeydown=e=>{
 const delta={ArrowLeft:[.2,0],ArrowRight:[-.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key];
 if(delta){e.preventDefault();pan(...delta)}
};
setInterval(()=>{if(auto&&!document.hidden)schedule()},900000);
