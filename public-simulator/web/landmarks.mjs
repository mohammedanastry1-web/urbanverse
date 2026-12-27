// Stylized models in local coordinates. Heights include the finials.
export const landmarks = new Map([
  ['hyderabad', ['Charminar', 10]],
  ['delhi', ['India Gate', 8]],
  ['dubai', ['Burj Khalifa', 15]],
  ['mumbai', ['Gateway of India', 8]],
  ['bengaluru', ['Vidhana Soudha', 8]],
  ['chennai', ['Chennai Lighthouse', 10]],
  ['new-york', ['Empire State Building', 12]],
  ['london', ['Elizabeth Tower · Big Ben', 11]],
  ['singapore', ['Marina Bay Sands', 9]]
]);

export function render(ctx, city, angle, zoom, w, h) {
  const height = landmarks.get(city)[1];
  const scale = Math.min((h-110)/(height+1.25), w/11.5)*zoom;
  const c=Math.cos(angle), s=Math.sin(angle);
  const depth=(x,y)=>x*s+y*c;
  const project=([x,y,z])=>[w/2+(x*c-y*s)*scale,h/2+(height*.47-z*.97+depth(x,y)*.095)*scale];
  const sand=city==='hyderabad'?[218,196,158]:[200,144,100], ivory=[234,211,170], gold=[255,187,87];
  const glass=[88,129,163], silver=[190,226,243], dark=[38,39,45], jade=[63,162,151];
  function face(points, rgb, light=1){
    ctx.beginPath();
    points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...project(p)));
    ctx.closePath();
    const tone=rgb.map((v,i)=>Math.round(v*light+(i===2?22:0)*Math.max(0,1-light)));
    ctx.fillStyle='rgb('+tone.join(',')+')';
    ctx.fill();
    ctx.strokeStyle=ctx.fillStyle;
    ctx.lineWidth=.45;
    ctx.stroke();
  }
  // Convex horizontal sections, joined by lit facets facing the viewer.
  function tier(x,y,z,width,length,rise,color,n=4,taper=1){
    function ring(k){
      return Array.from({length:n},(_,i)=>{
        const a=(i+.5)*2*Math.PI/n, r=(k?taper:1)/(n===4?Math.SQRT2:2);
        return [x+width*r*Math.cos(a),y+length*r*Math.sin(a),z+k*rise];
      });
    }
    const base=ring(0), top=ring(1);
    base.forEach((p,i)=>{
      const j=(i+1)%n,q=base[j];
      const dx=q[0]-p[0],dy=q[1]-p[1];
      if(dy*s-dx*c<=0)return;
      const normal=(dy*(c+.25*s)+dx*(s-.25*c))/Math.hypot(dx,dy);
      const shine=color===glass?.92*Math.exp(-90*(normal-.55)**2)+.13*Math.sin(i*13):0;
      face([p,q,top[j],top[i]],color,.56+.58*Math.max(0,normal)+shine);
    });
    if(rise>.06)face(top,color,1.09);
  }
  const box=(z,w,l,h,color)=>tier(0,0,z,w,l,h,color);
  const round=(x,y,z,r,h,color,t=1)=>tier(x,y,z,r,r,h,color,32,t);
  const ordered=points=>points.sort((a,b)=>depth(...a)-depth(...b));
  function dome(x,y,z,r){
    for(let i=0;i<8;i++) {
      const a=Math.sqrt(1-(i/8)**2), b=Math.sqrt(1-((i+1)/8)**2);
      round(x,y,z+i*r/13,r*a,r/13,ivory,b/a);
    }
    round(x,y,z+r*.61,.13,r*.32,gold,.04);
  }
  // A distant skyline, tree line and receding stone plaza at sunset.
  const ground=h/2+height*.47*scale;
  const horizon=ground-.48*scale;
  let seed=city.charCodeAt(0);
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const sky=ctx.createLinearGradient(0,0,0,horizon);
  for(const [stop,color] of [[0,'#122841'],[.41,'#7196b5'],[.72,'#f2c3a0'],[1,'#ffdfa6']])sky.addColorStop(stop,color);
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  const sun=ctx.createRadialGradient(w*.86,horizon*.73,1,w*.86,horizon*.73,w*.42);
  for(const [stop,color] of [[0,'#fffde5'],[.06,'#fffde5'],[.08,'#ffdfa8bc'],[1,'#ffcc8800']])sun.addColorStop(stop,color);
  ctx.fillStyle=sun;ctx.fillRect(0,0,w,h);
  for(let i=0;i<280;i++){
    ctx.fillStyle='rgba(255,228,200,.046)';
    ctx.beginPath();ctx.ellipse(random()*w,(.34+.48*random())*horizon,random()*w*.12,random()*2,-.06,0,7);ctx.fill();
  }
  const urban=['dubai','new-york','singapore'].includes(city);
  for(let layer=0;layer<3;layer++){
    ctx.fillStyle=['#9e7f8050','#645e7060','#39485b85'][layer];
    for(let x=0;x<w;){
      const width=3+random()*w*.04;
      const size=(.04+random()**3*(urban?.28:.07))*h/(1+layer*.48);
      ctx.fillRect(x,horizon-size,width,size+1);
      ctx.fillRect(x+width*.2,horizon-size-3,width*.6,4);
      x+=width+random()*2;
    }
  }
  for(let i=0;i<1700;i++){
    const x=random()*w;
    const y=horizon-(.5+random()*.5)*(10+6*Math.sin(x*.05)+4*Math.cos(x*.12));
    ctx.fillStyle=['#46483c','#303e39','#575439','#333936'][i%4];
    ctx.fillRect(x,y,2+random()*5,horizon-y+2);
  }
  if(horizon<h){
    const floor=ctx.createLinearGradient(0,horizon,0,h);
    floor.addColorStop(0,'#cbab90');floor.addColorStop(1,'#424455');
    ctx.fillStyle=floor;ctx.fillRect(0,horizon,w,h-horizon);
    ctx.strokeStyle='#392a303d';ctx.lineWidth=.65;
    ctx.beginPath();
    for(let i=-30;i<=30;i++){ctx.moveTo(w/2,horizon-6);ctx.lineTo(w/2+i*scale*2,h)}
    for(let z=2;z<h-horizon;z*=1.39){ctx.moveTo(0,horizon+z);ctx.lineTo(w,horizon+z)}
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(w/2,ground);ctx.scale(scale,.135*scale);
  const shade=ctx.createRadialGradient(0,0,0,0,0,6);
  shade.addColorStop(0,'#100f19ef');shade.addColorStop(1,'#1b192400');
  ctx.fillStyle=shade;ctx.fillRect(-6,-6,12,12);
  ctx.restore();
  if(city==='hyderabad'||city==='delhi'||city==='mumbai'){
    const char=city==='hyderabad', gateway=city==='mumbai';
    const d=char?2.25:1.03, spring=char?1.45:2.3;
    const corners=ordered([-1,1].flatMap(i=>[-1,1].map(j=>[2.25*i,d*j])));
    function tower([x,y]){
      const end=char?8.66:5.9;
      round(x,y,0,1.23,end,sand,.73);
      for(const z of [1,4.4,5.6,...(char?[6.65,7.7,8.5]:[])]){
        round(x,y,z-.18,.96,.18,sand,1.44);
        round(x,y,z,1.42,.07,ivory);
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12;
          if(depth(Math.cos(a),Math.sin(a))>0)round(x+.63*Math.cos(a),y+.63*Math.sin(a),z+.05,.049,.23,ivory);
        }
        round(x,y,z+.26,1.37,.05,gold);
      }
      round(x,y,end,.98,.26,sand);
      dome(x,y,end+.26,1.1);
    }
    if(char||gateway)corners.slice(0,2).forEach(tower);
    if(char)corners.forEach(([x,y])=>tier(x*.84,y*.84,0,1.65,1.65,4.6,sand));
    else for(const x of [-2.19,2.19]){
      tier(x,0,0,1.78,2.24,4.5,sand);
      for(const z of [0,.3,2.24,4.3])tier(x,0,z,2,2.48,.2,ivory);
    }
    // Trace the opening on each visible facade. Recess the interior in shadow.
    for(const [x,y] of [[0,1],[0,-1],...(char?[[1,0],[-1,0]]:[])]){
      if(depth(x,y)<=0)continue;
      const plane=char?3:1.1;
      const at=(u,z)=>[x*plane+y*u,y*plane-x*u,z];
      const arch=Array.from({length:49},(_,i)=>{
        const t=(i-24)/24;
        return at(t*1.3,spring+(4.5-spring)*(char?Math.pow(1-Math.abs(t),.68):Math.sqrt(1-t*t)));
      });
      if(!char&&depth(x,y)>.35){
        const inset=arch.map(([a,b,z])=>[a,b-y*1.35,z]);
        face([...arch,...inset.reverse()],sand,.48);
      }
      if(char){
        face([at(-1.3,0),...arch,at(1.3,0)],dark,.55);
        for(const sign of [-1,1])face([at(sign*1.3,0),at(sign*3,0),at(sign*3,spring),at(sign*1.3,spring)],sand,x?.93:.75);
      }
      face([at(-3,spring),...arch,at(3,spring),at(3,4.5),at(-3,4.5)],sand,x?.93:.75);
      face([...arch,...arch.slice().reverse().map(([a,b,z])=>[a+x*.01+(a-x*plane)*.1,b+y*.01+(b-y*plane)*.1,z+.1])],ivory);
    }
    if(!char){
      for(const x of [-2.19,2.19])for(let j=1;j<24;j++)
        tier(x,0,j*.18,1.79,2.25,.009,[141,95,68],4);
    }
    box(4.5,6.45,char?6.45:2.65,.29,ivory);
    box(4.79,6,char?6:2.3,1,sand);
    for(const [x,y] of [[0,1],[0,-1],...(char?[[1,0],[-1,0]]:[])]){
      if(depth(x,y)<=0)continue;
      const wall=(u,z)=>[x*(char?3:1.15)+y*u,y*(char?3:1.15)-x*u,z];
      for(let i=-6;i<=6;i++){
        const u=i*.44;
        if(char||gateway){
          for(const z of [4.86,5.32]){
            face([wall(u-.14,z),wall(u+.14,z),wall(u+.14,z+.23),wall(u,z+.38),wall(u-.14,z+.23)],dark);
          }
        }else{
          face([wall(u-.19,4.94),wall(u+.19,4.94),wall(u+.19,5.59),wall(u-.19,5.59)],sand,.67);
        }
      }
    }
    for(const z of [4.52,4.76,5.28,5.68])box(z,6.23,char?6.23:2.51,.048,ivory);
    box(5.79,6.42,char?6.42:2.7,.24,ivory);
    if(char||gateway)corners.slice(2).forEach(tower);
    if(!char){
      box(6.03,4.1,2.3,.84,sand);
      box(6.87,4.4,2.6,.17,ivory);
      if(!gateway&&Math.abs(c)>.4){
        const [px,py]=project([0,Math.sign(c)*1.16,6.43]);
        ctx.save();ctx.translate(px,py);ctx.transform(Math.abs(c),.095*s*Math.sign(c),0,1,0,0);
        ctx.fillStyle='#4b3024';ctx.textAlign='center';ctx.font='bold '+scale*.46+'px Georgia';
        ctx.fillText('I N D I A',0,scale*.13);ctx.restore();
      }
      if(gateway)dome(0,0,7,1.3);
      else round(0,0,7.04,1.85,.33,sand,1.23);
    }
  }else if(city==='dubai'){
    for(let i=0;i<17;i++){
      const r=1.14-i*.061,z=.74*i;
      const wings=Array.from({length:3},(_,j)=>{
        const a=j*2*Math.PI/3,k=r*(.68-.16*((i+j)%3));
        return [k*Math.cos(a),k*Math.sin(a)];
      });
      for(const [x,y] of ordered([...wings,[0,0]])){
        round(x,y,z,r,.74,glass);
        for(let j=1;j<=6;j++)round(x,y,z+.12*j,r*1.015,.008,silver);
      }
    }
    round(0,0,12.58,.24,2.42,silver,.05);
  }else if(city==='singapore'){
    for(const [x] of ordered([[-3],[0],[3]])){
      for(let i=0;i<30;i++){
        const y=(1-i/30)**2;
        tier(x,y,i*.24,1.65,1.7+y,.24,glass);
        tier(x,y,i*.24,1.7,1.78+y,.04,silver);
      }
    }
    tier(0,0,7.2,10.7,2.7,.72,silver,40,1.1);
    tier(0,0,7.92,11,2.4,.18,jade,40);
  }else if(city==='bengaluru'){
    box(0,9,3,.65,sand);
    for(let i=0;i<3;i++){
      box(.65+i*1.15,8.5,2.8,1.15,sand);
      for(let j=-7;j<=7;j++)for(const sign of [-1,1])
        round(j*.55,sign*1.46,.65+i*1.15,.26,1.15,ivory);
      box(1.68+i*1.15,8.9,3.35,.17,ivory);
    }
    for(const x of [-3.55,0,3.55]){
      const r=x?1.5:3;
      round(x,0,4.15,r,.99,sand);
      dome(x,0,5.14,r);
    }
  }else if(city==='chennai'){
    for(let i=0;i<7;i++)tier(0,0,i*1.1,3-i*.19,3-i*.19,1.1,i%2?ivory:[241,90,66],3,.93);
    round(0,0,7.7,2.6,.39,silver);
    round(0,0,8.09,1.5,1,gold);
    round(0,0,9.09,2,.78,dark,.1);
  }else if(city==='london'){
    box(0,2,2,6,sand);
    for(let i=0;i<6;i++)box(i,2.16,2.16,.13,ivory);
    box(6,2.55,2.55,2.4,gold);
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(depth(x,y)<=0)continue;
      const dial=(a,r)=>[x*1.28+y*Math.sin(a)*r,y*1.28-x*Math.sin(a)*r,7.2+Math.cos(a)*r];
      for(const r of [1.07,.92])face(Array.from({length:48},(_,i)=>dial(i*Math.PI/24,r)),r>1?dark:ivory);
      for(const a of [-1,1])face([dial(a-1,.09),dial(a,a<0?.55:.83),dial(a+1,.09)],dark);
    }
    tier(0,0,8.4,2.8,2.8,1.38,jade,4,.38);
    round(0,0,9.78,.88,1.22,gold,.01);
  }else{
    for(let i=0;i<32;i++){
      const r=i<4?5:i<8?3.9:i<24?2.65:i<28?2:1.25;
      box(i*.3,r,r*.8,.3,silver);
      for(let j=-3;j<=3;j++)for(const sign of [-1,1]){
        tier(j*r/8,sign*r*.4,i*.3,r*.07,.03,.2,dark);
        tier(sign*r*.5,j*r/10,i*.3,.03,r*.06,.2,dark);
      }
    }
    round(0,0,9.6,1,1.2,silver,.3);
    round(0,0,10.8,.16,1.2,gold,.1);
  }

  const edge=ctx.createLinearGradient(0,0,0,h);
  for(const [stop,color] of [[0,'#051021c9'],[.27,'#08162700'],[.79,'#08162700'],[1,'#051021ed']])edge.addColorStop(stop,color);
  ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
  ctx.fillStyle=ctx.createPattern(grain(),'repeat');ctx.fillRect(0,0,w,h);
}

let texture;
function grain(){
  if(texture)return texture;
  texture=document.createElement('canvas');
  texture.width=texture.height=128;
  const ctx=texture.getContext('2d'),data=ctx.createImageData(128,128);
  for(let i=0;i<data.data.length;i+=4){
    const n=Math.random();
    data.data[i]=data.data[i+1]=data.data[i+2]=n>.5?255:0;
    data.data[i+3]=Math.abs(n-.5)*17;
  }
  ctx.putImageData(data,0,0);
  return texture;
}
