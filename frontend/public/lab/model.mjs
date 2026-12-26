// Deterministic synthetic sensor history. No network calls or private city records.
export const events = [
  {name:'Normal day', delay:0, outage:0, closure:'All corridors open'},
  {name:'Flash flood', delay:22, outage:12, closure:'Waterfront road closed'},
  {name:'Grid failure', delay:14, outage:42, closure:'Central signals offline'},
  {name:'Earthquake', delay:31, outage:27, closure:'East crossing closed'}
];
const clamp = x=>Math.min(100,Math.max(0,x));
const features = (hour,flow,event,plan)=>{
  const x = hour*Math.PI/12;
  return [1, ...[1,2,3,4,5,6].flatMap(n=>[Math.sin(n*x),Math.cos(n*x)]),
    (flow-100)/40,events[event].delay/30,plan.bus/30,plan.detour/2];
};
const none = {bus:0,detour:0};
let seed = 375;
function random(){ seed=seed*16807%2147483647; return seed/2147483647 }
function sample(i){
  const hour=i%24, flow=60+random()*80,event=Math.floor(random()*4);
  const plan={bus:Math.floor(random()*4)*10,detour:Math.floor(random()*3)};
  const peak=t=>Math.exp(-(((hour-t)/2.3)**2));
  const measured=clamp(24+41*peak(8)+50*peak(18)+15*peak(13)+
    (flow-100)*.42+events[event].delay-.53*plan.bus-6*plan.detour+8*(random()-.5));
  return [features(hour,flow,event,plan),measured];
}
const rows=Array.from({length:24*35},(_,i)=>sample(i));
const weights=features(0,100,0,none).map(()=>0);
const predict=x=>clamp(x.reduce((y,v,i)=>y+v*weights[i],0));
const train=rows.slice(0,672);
for(let epoch=0;epoch<60;epoch++){
  for(const [x,y] of train){
    const error=y-predict(x);
    for(let j=0;j<x.length;j++) weights[j]+=.006*error*x[j];
  }
}
export const mae=rows.slice(672).reduce((s,[x,y])=>s+Math.abs(predict(x)-y),0)/168;
export function forecast(h,flow,event,plan=none){
  return Math.round(predict(features(h,flow,event,plan)));
}
// Minimize predicted congestion with a penalty for scarce buses and road crews.
export function optimize(h,flow,event){
  const base=forecast(h,flow,event);
  let best;
  for(const bus of [0,10,20,30]) for(const detour of [0,1,2]){
    const plan={bus,detour};
    const after=forecast(h,flow,event,plan);
    const score=Math.max(35,after)+bus*.13+detour*2.6;
    if(!best||score<best.score) best={...plan,after,base,score};
  }
  return best;
}
