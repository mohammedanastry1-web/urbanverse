import {setCity} from './satellite.mjs';
const $=id=>document.getElementById(id);
export async function get(url,options){
 const r=await fetch(url,options);
 if(!r.ok)throw Error('Request failed');
 return r.json();
}
export const cities=await get('/api/cities');
export const slugOf=row=>row.scenario.includes('~')?row.scenario.split('~')[0]:'neo';
export const cityName=slug=>cities.find(c=>c.slug===slug)?.name||slug;
cities.forEach(c=>$('place').add(new Option(c.name,c.slug)));
const initial=new URLSearchParams(location.search).get('city');
if(cities.some(c=>c.slug===initial))$('place').value=initial;
const weatherCode=n=>n===0?'Clear':n<=3?'Cloudy':n<=48?'Fog':n<=57?'Drizzle':n<=67?'Rain':n<=77?'Snow':n<=82?'Showers':n<=86?'Snow showers':'Thunderstorms';
let revision=0;
export async function profile(){
 const token=++revision;
 const c=cities.find(x=>x.slug===$('place').value);
 setCity(c);
 $('title').textContent=c.name;
 document.title='UrbanVerse · '+c.name;
 $('tag').textContent=c.name.toUpperCase()+' / SIMULATED';
 $('about').textContent=c.about;
 $('details').href='https://en.wikipedia.org/wiki/'+encodeURIComponent(c.name.replaceAll(' ','_'));
 $('details').textContent='About this city';
 $('details').hidden=c.slug==='neo';
 document.querySelector('canvas').setAttribute('aria-label','Illustrative 3D layout for '+c.name);
 const fields=['pop','weather','air','road'];
 fields.forEach(id=>$(id).textContent=c.slug==='neo'?'Fictional city':'Loading…');
 $('asof').textContent='';
 if(c.slug==='neo')return;
 const d=await get('/api/readings?city='+c.slug).catch(()=>({}));
 if(token!==revision)return;
 if(!d.weather){
  const url='https://api.open-meteo.com/v1/forecast?latitude='+c.lat+'&longitude='+c.lon+'&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto';
  d.weather=await get(url,{signal:AbortSignal.timeout(6000)}).then(x=>x.current).catch(()=>null);
 }
 if(token!==revision)return;
 if(d.description)$('details').textContent='Wikipedia · '+d.description;
 const w=d.weather,a=d.air;
 $('pop').textContent=d.population?d.population.toLocaleString('en-US'):'Unavailable';
 $('weather').textContent=w?.temperature_2m!=null?w.temperature_2m+'°C · '+(w.condition||weatherCode(w.weather_code)):'Unavailable';
 $('air').textContent=a?.us_aqi!=null?a.us_aqi+' US AQI':'Unavailable';
 $('road').textContent=d.traffic?d.traffic.speed+' km/h · free flow '+d.traffic.free+' km/h':d.trafficConfigured?'No reading':'Simulation only';
 $('asof').textContent=[w&&('Weather '+w.time.replace('T',' ')+(w.source?' · '+w.source:' local')+' · '+w.relative_humidity_2m+'% humidity · '+w.wind_speed_10m+' km/h wind'),a&&('Air '+a.time.replace('T',' ')+' local'),d.population&&('Population for '+d.location+' · reference year unavailable')].filter(Boolean).join(' / ');
}
const adminPost=data=>get('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
export async function account(){
 const {role}=await get('/api/me');
 if(role==='guest')return;
 $('login').href='/signout-with-chatgpt?return_to=%2F';
 $('login').textContent='Sign out · '+role;
 if(!['owner','editor'].includes(role))return;
 $('admin').hidden=false;
 $('adminLink').hidden=false;
 const {stats,users}=await get('/api/admin');
 const breakdown=new Map();
 for(const row of stats){
  const key=slugOf(row);
  const entry=breakdown.get(key)||{count:0,total:0};
  entry.count++;entry.total+=row.congestion;breakdown.set(key,entry);
 }
 for(const [slug,entry] of breakdown){
  const line=document.createElement('p');
  line.textContent=cityName(slug)+' · '+entry.count+' runs · '+Math.round(entry.total/entry.count)+'% mean simulated congestion';
  $('breakdown').append(line);
 }
 $('summary').textContent=cities.length+' cities · '+stats.length+' recent scenarios · '+stats.filter(r=>r.incident).length+' emergencies';
 for(const c of cities.filter(c=>c.slug!=='neo'))$('edit').add(new Option(c.name,c.slug));
 const form=$('settings');
 $('edit').onchange=()=>{
  const c=cities.find(x=>x.slug===$('edit').value);
  for(const k of ['slug','name','country','lat','lon','demand','about'])form.elements.namedItem(k).value=c?.[k]??(k==='demand'?100:'');
  form.elements.namedItem('slug').readOnly=!!c;
  $('remove').hidden=!c||role!=='owner';
 };
 $('edit').onchange();
 async function modify(body){
  try{await adminPost(body);location.assign('/?city='+encodeURIComponent(body.slug||'hyderabad')+'#admin')}
  catch{$('adminStatus').textContent='Change failed. Check your access and inputs.'}
 }
 form.onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(!$('edit').value&&cities.some(c=>c.slug===data.slug)){
    $('adminStatus').textContent='Choose a unique city ID.';return;
  }
  for(const key of ['lat','lon','demand'])data[key]=Number(data[key]);
  modify({...data,action:'save'});
 };
 $('remove').onclick=()=>{if(confirm('Remove this city from the public list?'))modify({action:'remove',slug:$('edit').value})};
 $('export').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([['scenario,incident,congestion',...stats.map(x=>[x.scenario,x.incident,x.congestion].join(','))].join('\n')],{type:'text/csv'}));
  a.download='urbanverse-scenarios.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 if(role!=='owner')return;
document.getElementById('assistant').hidden=false;
document.getElementById('ask').onclick=ask;
 $('members').hidden=false;
 for(const user of users){
  const label=document.createElement('label'),select=document.createElement('select');
  label.textContent=user.email;
  for(const option of ['viewer','editor'])select.add(new Option(option,option));
  select.value=user.role;
  select.onchange=()=>{if(confirm('Change this account to '+select.value+'?'))modify({action:'role',uid:user.uid,role:select.value});else select.value=user.role};
  label.append(select);$('members').append(label);
 }
}
async function ask(){
 $('ask').disabled=true;
 $('answer').textContent='Requesting analysis…';
 try{
  const r=await fetch('/api/copilot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
   city:$('place').value,incident:$('event').selectedIndex,hour:+$('hour').value,demand:+$('flow').value,question:$('question').value
  })});
  $('answer').textContent=(await r.json()).message||'Check your question and access.';
 }catch{$('answer').textContent='Gemini unavailable.'}
 finally{$('ask').disabled=false}
}
