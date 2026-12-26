// build.mjs embeds the assets and the identical forecast model above this handler.
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export default {
 async fetch(request,env){
  const {pathname,origin}=new URL(request.url);
  const path=pathname==='/'?'/index.html':pathname;
  if(path==='/api/copilot')return copilot(request,env,new URL(request.url)).catch(()=>json({},503));
  if(['/api/cities','/api/readings','/api/me','/api/admin'].includes(path))return manage(request,env,new URL(request.url)).catch(()=>json({},503));
  if(path!=='/api/scenarios'){
    if(!Object.hasOwn(assets,path))return new Response('Missing page',{status:404});
    const type=path.endsWith('.html')?'text/html':path.endsWith('.css')?'text/css':'text/javascript';
    return new Response(assets[path],{headers:{'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'}});
  }
  try{
    if(request.method==='POST'){
      const source=request.headers.get('origin');
      if(source && source!==origin)return json({error:'Origin mismatch'},403);
      if(request.headers.get('content-type')!=='application/json')return json({},415);
      if(Number(request.headers.get('content-length'))>512)return json({},413);
      const body=await request.json().catch(()=>null);
      if(!body)return json({},400);
      const {incident,hour,demand,applied}=body;
      if(![incident,hour,demand].every(Number.isInteger)||incident<0||incident>=events.length||
        hour<0||hour>23||demand<60||demand>140||typeof applied!=='boolean')return json({},400);
      const plan=optimize(hour+1,demand,incident);
      const active=Number(applied && plan.after<plan.base);
      const city=body.city??'neo';
      if(city!=='neo'&&!(await catalog(env.DB)).some(c=>c.slug===city))return json({},400);
      const key=(city==='neo'?'':city+'~')+[incident,hour,demand,active].join('-');
      await env.DB.prepare('INSERT INTO scenarios (scenario,incident,hour,demand,applied,congestion) VALUES (?,?,?,?,?,?) ON CONFLICT(scenario) DO NOTHING')
        .bind(key,incident,hour,demand,active,active?plan.after:plan.base).run();
      return json({key,plan});
    }
    if(request.method!=='GET')return json({},405);
    const key=new URL(request.url).searchParams.get('id');
    const city=new URL(request.url).searchParams.get('city');
    const query=key?env.DB.prepare('SELECT * FROM scenarios WHERE scenario=?').bind(key):
      city==='neo'?env.DB.prepare("SELECT * FROM scenarios WHERE instr(scenario,'~')=0 ORDER BY id DESC LIMIT 6"):
      city?env.DB.prepare("SELECT * FROM scenarios WHERE instr(scenario,?)=1 ORDER BY id DESC LIMIT 6").bind(city+'~'):
      env.DB.prepare('SELECT * FROM scenarios ORDER BY id DESC LIMIT 6');
    return json((await query.all()).results);
  }catch{return json({error:'Scenario storage unavailable'},503)}
 }
};
