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
  const scale = Math.min((h-122)/(height+2.65), w/13)*zoom;
  const c=Math.cos(angle), s=Math.sin(angle);
  const depth=(x,y)=>x*s+y*c;
  const project=([x,y,z])=>[w/2+(x*c-y*s)*scale,h/2+(height*.47-z*.97+depth(x,y)*.24)*scale];
  const sand=[232,177,121], ivory=[255,227,176], gold=[255,187,87];
  const glass=[97,173,209], silver=[190,226,243], dark=[43,74,96], jade=[63,162,151];
  function face(points, rgb, light=1){
    ctx.beginPath();
    points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...project(p)));
    ctx.closePath();
    ctx.fillStyle='rgb('+rgb.map(v=>Math.round(v*light)).join(',')+')';
    ctx.fill();
    ctx.strokeStyle=ctx.fillStyle;
    ctx.lineWidth=.55;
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
      if(dy*s-dx*c>0)face([p,q,top[j],top[i]],color,.77+.27*(dy*(s-c)-dx*(c+s))/Math.hypot(dx,dy));
    });
    face(top,color,1.09);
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
  for(const r of [6,5.65,5.25]){
    ctx.beginPath();
    ctx.ellipse(w/2,h/2+height*.47*scale,r*scale,r*.24*scale,0,0,2*Math.PI);
    ctx.strokeStyle='#65eed750';ctx.lineWidth=1;ctx.stroke();
  }
  round(0,0,-.28,10,.18,dark);
  round(0,0,-.1,9.9,.1,jade);
  round(0,0,0,9.8,.08,dark);
  if(city==='hyderabad'||city==='delhi'||city==='mumbai'){
    const char=city==='hyderabad', gateway=city==='mumbai';
    const d=char?2.25:1.03, spring=char?1.45:2.3;
    const corners=ordered([-1,1].flatMap(i=>[-1,1].map(j=>[2.25*i,d*j])));
    function tower([x,y]){
      const end=char?8.66:5.9;
      round(x,y,0,1.23,end,sand,.73);
      for(const z of [1,4.4,5.6,...(char?[6.65,7.7,8.5]:[])]){
        round(x,y,z,1.32,.13,ivory);
        round(x,y,z+.13,1.15,.09,gold);
      }
      dome(x,y,end,1.25);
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
      if(char){
        face([at(-1.3,0),...arch,at(1.3,0)],dark,.55);
        for(const sign of [-1,1])face([at(sign*1.3,0),at(sign*3,0),at(sign*3,spring),at(sign*1.3,spring)],sand,x?.93:.75);
      }
      face([at(-3,spring),...arch,at(3,spring),at(3,4.5),at(-3,4.5)],sand,x?.93:.75);
      face([...arch,...arch.slice().reverse().map(([a,b,z])=>[a+x*.01+(a-x*plane)*.1,b+y*.01+(b-y*plane)*.1,z+.1])],ivory);
    }
    box(4.5,6.45,char?6.45:2.65,.29,ivory);
    box(4.79,6,char?6:2.3,1,sand);
    for(let i=-4;i<=4;i++)for(const sign of [-1,1]){
      tier(i*.53,sign*(char?3:1.15),4.91,.32,.07,.67,dark);
      if(char)tier(sign*3,i*.53,4.91,.07,.32,.67,dark);
    }
    box(5.79,6.42,char?6.42:2.7,.24,ivory);
    if(char||gateway)corners.slice(2).forEach(tower);
    if(!char){
      box(6.03,4.1,2.3,.84,sand);
      box(6.87,4.4,2.6,.17,ivory);
      if(gateway)dome(0,0,7,1.3);
      else round(0,0,7.04,1.85,.33,sand,1.23);
    }
  }else if(city==='dubai'){
    for(let i=0;i<17;i++){
      const r=1.58-i*.085,z=.74*i;
      const wings=Array.from({length:3},(_,j)=>{
        const a=j*2*Math.PI/3,k=r*(.68-.16*((i+j)%3));
        return [k*Math.cos(a),k*Math.sin(a)];
      });
      for(const [x,y] of ordered([...wings,[0,0]])){
        round(x,y,z,r,.74,glass);
        for(let j=1;j<=4;j++)round(x,y,z+.18*j,r*1.015,.024,silver);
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
}
