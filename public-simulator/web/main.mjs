import {cities,cityName,slugOf,profile,account} from './cities.mjs';
import {events,forecast,optimize,mae} from './model.mjs';
import {draw} from './scene.mjs';
const el=id=>document.getElementById(id);
const clock=h=>String(h%24).padStart(2,'0')+':00';
events.forEach(e=>el('event').add(new Option(e.name)));
let applied=false;
function update(){
  const index=el('event').selectedIndex, event=events[index];
  const h=+el('hour').value, flow=+el('flow').value;
  const plan=optimize(h+1,flow,index);
  const series=Array.from({length:6},(_,i)=>forecast(h+i+1,flow,index,applied?plan:undefined));
  el('time').value=clock(h);
  el('demand').value=flow+'%';
  el('impact').textContent=event.closure+' · '+event.outage+'% power outage';
  el('status').textContent=clock(h+1)+' · '+event.name+' · '+series[0]+'% congestion'+(applied?' · Plan active':'');
  el('next').textContent=series[0]+'% at '+clock(h+1);
  el('chart').innerHTML=series.map((v,i)=>`<div>${v}%<i style="height:${v}px"></i>${clock(h+i+1)}</div>`).join('');
  const diff=series[0]-forecast(h+1,flow,0);
  el('difference').textContent=(diff>0?'+':'')+diff+' points vs. normal traffic at the same demand without intervention.';
  const actions=[];
  if(plan.bus) actions.push('increase bus capacity by '+plan.bus+'%');
  if(plan.detour) actions.push('open '+plan.detour+(plan.detour===1?' detour':' detours'));
  el('saving').textContent=actions.length?(plan.base-plan.after)+' pts lower':'Hold steady';
  el('advice').textContent=actions.length?'For '+clock(h+1)+', '+actions.join(' and ')+'. Predicted congestion falls from '+plan.base+'% to '+plan.after+'%.':'Keep current service. Extra resources have little predicted benefit.';
  el('apply').hidden=!actions.length;
  el('apply').style.display=actions.length?'inline-block':'none';
  el('apply').textContent=applied?'Undo plan':'Apply plan';
  el('result').textContent=applied?'Plan active across all six forecast hours.':'';
  draw(index,event.outage,series[0],applied?plan:null);
}
el('quality').textContent='Mean absolute error: '+mae.toFixed(1)+' percentage points on 168 held-out simulated hours. This measures fit to the simulator only.';
for(const id of ['hour','flow','event'])el(id).oninput=()=>{applied=false;update()};
el('apply').onclick=()=>{applied=!applied;update()};
el('reset').onclick=()=>{el('event').selectedIndex=0;el('hour').value=17;el('flow').value=cities.find(c=>c.slug===el('place').value).demand;applied=false;update()};
el('place').onchange=()=>{profile();el('reset').click();el('notice').textContent='';history.replaceState(null,'','?city='+el('place').value+location.hash);gallery()};profile();el('reset').click();account().catch(()=>el('login').textContent='Retry sign-in');

const api='/api/scenarios';
async function loadRuns(query=''){
  const response=await fetch(api+query);
  if(!response.ok)throw Error('Gallery unavailable');
  return response.json();
}
function restore(row){
  const id=slugOf(row);if(!cities.some(c=>c.slug===id))throw Error();el('place').value=id;profile();
  el('event').selectedIndex=row.incident;
  el('flow').value=row.demand;
  el('hour').value=row.hour;
  applied=Boolean(row.applied);
  update();
}
async function gallery(){
  try{
    const slug=el('place').value;
    el('runs').replaceChildren();
    const rows=await loadRuns('?city='+encodeURIComponent(slug));
    if(slug!==el('place').value)return;
    el('runs').replaceChildren();
    if(!rows.length)el('runs').textContent='No saved scenarios yet.';
    for(const row of rows){
      const card=document.createElement('article');
      const label=document.createElement('strong');
      label.textContent=cityName(slugOf(row))+' · '+events[row.incident].name+' · '+clock(row.hour);
      const summary=document.createElement('p');
      summary.textContent=row.demand+'% demand · '+row.congestion+'% forecast'+(row.applied?' · Plan active':'');
      const link=document.createElement('a');
      link.href='?run='+encodeURIComponent(row.scenario)+'#lab';
      link.textContent='Open scenario';
      card.append(label,summary,link);
      el('runs').append(card);
    }
  }catch{el('runs').textContent='Gallery temporarily unavailable. You can still run the simulator.'}
}
el('publish').onclick=async()=>{
  const notice=el('notice');
  el('publish').disabled=true;
  notice.textContent='Saving…';
  try{
    const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({city:el('place').value,incident:el('event').selectedIndex,hour:+el('hour').value,demand:+el('flow').value,applied})});
    if(!response.ok)throw Error();
    const {key}=await response.json();
    const link=document.createElement('a');
    link.href='?run='+encodeURIComponent(key)+'#lab';
    link.textContent='Open or copy saved link';
    notice.replaceChildren('Saved publicly. ',link);
    await gallery();
  }catch{notice.textContent='Could not save. Try again.'}
  finally{el('publish').disabled=false}
};
const run=new URLSearchParams(location.search).get('run');
if(run)loadRuns('?id='+encodeURIComponent(run)).then(([row])=>{
  if(!row)throw Error();
  restore(row);gallery();
}).catch(()=>{el('result').textContent='Saved run unavailable. Showing defaults.'});
gallery();
