const defaults=[
 ['hyderabad','Hyderabad','IN',17.385,78.487,110,'The Musi River runs through this Telangana capital, connecting the historic core with a growing technology hub.'],
 ['bengaluru','Bengaluru','IN',12.972,77.595,120,'A highland city in Karnataka known for its lakes, gardens and software industry.'],
 ['mumbai','Mumbai','IN',19.076,72.878,118,'A coastal financial centre where suburban trains connect dense neighbourhoods along the Arabian Sea.'],
 ['delhi','Delhi','IN',28.652,77.231,115,'The Yamuna and an extensive metro network shape India’s national capital territory.'],
 ['chennai','Chennai','IN',13.083,80.271,105,'This Bay of Bengal port is a major centre for manufacturing and Tamil culture.'],
 ['new-york','New York','US',40.713,-74.006,112,'Five boroughs linked by bridges, ferries and subways surround a natural harbour.'],
 ['dubai','Dubai','AE',25.205,55.271,97,'A Gulf trading hub where coastal towers and metro lines follow the main urban corridor.'],
 ['london','London','GB',51.507,-.128,108,'The Thames winds through a capital served by the Underground and an extensive bus network.'],
 ['singapore','Singapore','SG',1.29,103.852,92,'An island city-state combining port infrastructure, urban greenery and rapid transit.'],
 ['neo','Neo Harbor','',0,0,100,'A fictional waterfront city for comparing transport and emergency responses.']
].map(([slug,name,country,lat,lon,demand,about])=>({slug,name,country,lat,lon,demand,about}));
async function catalog(db){
 const cities=new Map(defaults.map(c=>[c.slug,c]));
 for(const {slug,data} of (await db.prepare('SELECT * FROM city_settings').all()).results){
   if(data) cities.set(slug,JSON.parse(data));else cities.delete(slug);
 }
 return [...cities.values()];
}
async function external(url,ttl=900){
 try{
  const r=await fetch(url,{headers:{'User-Agent':'UrbanVerse/1.0 (https://github.com/mohammedanastry1-web/urbanverse)'},signal:AbortSignal.timeout(5000),cf:{cacheTtl:ttl,cacheEverything:true}});
  return r.ok?await r.json():null;
 }catch{return null}
}
async function readings(city,env){
 if(city.slug==='neo')return json({});
 const {lat,lon,name,country}=city;
 const coords='latitude='+lat+'&longitude='+lon;
 const [weather,air,geo,traffic,wiki]=await Promise.all([
  external('https://api.open-meteo.com/v1/forecast?'+coords+'&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto'),
  external('https://air-quality-api.open-meteo.com/v1/air-quality?'+coords+'&current=us_aqi,pm2_5&timezone=auto'),
  external('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(name)+'&countryCode='+country+'&count=20',86400),
  env.TOMTOM_API_KEY?external('https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point='+lat+','+lon+'&key='+encodeURIComponent(env.TOMTOM_API_KEY),300):null,
  external('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(name.replaceAll(' ','_')),86400)
 ]);
 const place=geo?.results?.filter(p=>p.population>0&&p.feature_code?.startsWith('P')&&Math.hypot(p.latitude-lat,p.longitude-lon)<.5).sort((a,b)=>b.population-a.population)[0];
 const road=traffic?.flowSegmentData;
 let current=weather?.current;
 if(!current){
  const backup=await external('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+lat.toFixed(4)+'&lon='+lon.toFixed(4));
  const hour=backup?.properties?.timeseries?.[0],v=hour?.data?.instant?.details;
  if(v)current={source:'MET Norway',temperature_2m:v.air_temperature,relative_humidity_2m:v.relative_humidity,wind_speed_10m:Math.round(v.wind_speed*3.6),time:hour.time,condition:hour.data.next_1_hours?.summary?.symbol_code?.split('_')[0]};
 }
 return json({weather:current,description:wiki?.type==='standard'?wiki.description:null,air:air?.current,population:place?.population,location:place?.name,
  traffic:road?{speed:road.currentSpeed,free:road.freeFlowSpeed}:null,trafficConfigured:!!env.TOMTOM_API_KEY});
}
async function identity(req,env){
 const uid=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');
 if(!uid||!email)return {role:'guest'};
 if(env.ADMIN_EMAIL&&email.toLowerCase()===env.ADMIN_EMAIL.toLowerCase())return {role:'owner'};
 const member=await env.DB.prepare('SELECT role FROM members WHERE uid=?').bind(uid).first();
 if(!member)await env.DB.prepare("INSERT OR IGNORE INTO members(uid,email,role) VALUES (?,?,'viewer')").bind(uid,email).run();
 return {role:member?.role||'viewer'};
}
async function manage(request,env,url){
 const db=env.DB;
 if(url.pathname==='/api/cities')return json(await catalog(db));
 if(url.pathname==='/api/readings'){
  const city=(await catalog(db)).find(c=>c.slug===url.searchParams.get('city'));
  return city?readings(city,env):json({},404);
 }
 const {role}=await identity(request,env);
 if(url.pathname==='/api/me')return json({role});
 const owner=role==='owner';
 if(!owner&&role!=='editor')return json({},403);
 if(request.method==='GET'){
  const stats=(await db.prepare('SELECT scenario,incident,congestion FROM scenarios ORDER BY id DESC LIMIT 1000').all()).results;
  return json({stats,users:owner?(await db.prepare('SELECT uid,email,role FROM members LIMIT 250').all()).results:[]});
 }
 if(request.method!=='POST'||request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json')return json({},403);
 const b=await request.json().catch(()=>null);
 if(!b)return json({},400);
 if(b.action==='role'){
  if(!owner||!['viewer','editor'].includes(b.role)||typeof b.uid!=='string')return json({},403);
  await db.prepare('UPDATE members SET role=? WHERE uid=?').bind(b.role,b.uid).run();
  return json({ok:true});
 }
 if(!/^[a-z][a-z0-9-]{0,31}$/.test(b.slug)||typeof b.slug!=='string'||b.slug==='neo')return json({},400);
 if(b.action==='remove'){
  if(!owner)return json({},403);
  await db.prepare('INSERT OR REPLACE INTO city_settings(slug,data) VALUES (?,NULL)').bind(b.slug).run();
 }else if(b.action==='save'){
  const {slug,name,country,lat,lon,demand,about}=b;
  if(typeof name!=='string'||!name.trim()||name.length>60||typeof about!=='string'||about.length>400||
    typeof country!=='string'||!/^[A-Z]{2}$/.test(country)||!Number.isFinite(lat)||Math.abs(lat)>90||
    !Number.isFinite(lon)||Math.abs(lon)>180||!Number.isInteger(demand)||demand<60||demand>140)return json({},400);
  await db.prepare('INSERT OR REPLACE INTO city_settings(slug,data) VALUES (?,?)').bind(slug,JSON.stringify({slug,name,country,lat,lon,demand,about})).run();
 }else return json({},400);
 return json({ok:true});
}

async function copilot(req,env,url){
 if((await identity(req,env)).role!=='owner')return json({},403);
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return json({},403);
 if(!env.GEMINI_API_KEY||!env.GEMINI_MODEL)return json({message:'Set GEMINI_API_KEY and GEMINI_MODEL on the host to enable Gemini.'},503);
 const b=await req.json();
 if(typeof b.question!=='string'||!b.question.trim()||b.question.length>400||!Number.isInteger(b.incident)||!events[b.incident]||!Number.isInteger(b.hour)||b.hour<0||b.hour>23||!Number.isInteger(b.demand)||b.demand<60||b.demand>140)return json({},400);
 const city=(await catalog(env.DB)).find(c=>c.slug===b.city);
 if(!city)return json({},400);
 const context={city:city.name,event:events[b.incident].name,hour:b.hour,demand:b.demand,plan:optimize(b.hour+1,b.demand,b.incident)};
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(env.GEMINI_MODEL)+':generateContent',{
   method:'POST',headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({contents:[{parts:[{text:'Explain this hypothetical transport simulation in up to 100 words. Do not give emergency instructions or assert real conditions. Data: '+JSON.stringify(context)+' Question: '+b.question}]}]})
 });
 const answer=(await r.json()).candidates?.[0]?.content?.parts?.[0]?.text;
 return answer?json({message:answer}):json({message:'Gemini unavailable. Check the key and model.'},503);
}
