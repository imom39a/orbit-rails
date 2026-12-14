// Geometric units are metres. One tower block is 0.5 m.
// Rail motion uses rolling energy for a solid sphere. Airborne motion uses gravity.
const MarbleLab=(()=>{
 const g=9.81, radius=.77, width=11, depth=7
 const pieces={flat:1,up:1,down:1,loop:3,jump:3,domino:2}
 const directions=[[1,0],[0,1],[-1,0],[0,-1]]
 const names={flat:'Rail',up:'Up',down:'Down',loop:'Loop',jump:'Jump',domino:'Domino'}
 const presets=[
  ['My track',5,0,[],'labStart'],
  ['Loop lab',3,0,[['loop',0],['flat',0],['flat',1],['flat',1],['flat',2],['flat',2]],'labLoop'],
  ['Air time',2,0,[['flat',0],['jump',0],['flat',0],['flat',0]],'labJump'],
  ['Chain reaction',3,1,[['flat',0],['domino',0],['flat',0],['flat',1],['flat',1],['domino',2]],'labDomino'],
  ['Roller coaster',5,0,[['up',0],['flat',0],['down',0],['loop',0],['flat',0],['flat',1],['flat',1],['flat',1],['flat',2],['domino',2],['jump',2],['flat',2]],'labIntro'],
  ['Mountain run',5,0,[['down',0],['flat',0]],'labMountain',4]
 ]
 const fresh=i=>({deck:presets[i][5]||0,height:presets[i][1],wide:presets[i][2],path:presets[i][3].map(a=>a.slice())})
 function plan(design){
  const start={x:2,y:(design.deck||0)*.5,z:2,dir:0}
  let p=start
  const spans=[],used=[{x:0,z:2,min:0,max:20},{x:1,z:2,min:0,max:20},{x:2,z:2,min:start.y,max:start.y}]
  for(const [kind,dir] of design.path){
   const [a,b]=directions[dir],n=pieces[kind]
   const dy=kind==='up'?.5:kind==='down'?-.5:0
   if(p.y+dy<0)return {error:'labLow'}
   if(p.y+dy>3||Math.abs(dir-p.dir)===2)return {error:'labEdge'}
   for(let j=1;j<=n;j++){
    const x=p.x+j*a,z=p.z+j*b
    const min=Math.min(p.y,p.y+dy),max=Math.max(p.y,p.y+dy)+(kind==='loop'?1.85:kind==='jump'?1.1:kind==='domino'?.56:0)
    if(x<0||x>=width||z<0||z>=depth||used.some(t=>t.x===x&&t.z===z&&t.max+.88>min&&t.min-.88<max))return {error:'labEdge'}
    used.push({x,z,min,max})
   }
   const end={x:p.x+a*n,z:p.z+b*n,y:p.y+dy,dir}
   spans.push({p,end,kind,a,b,n,dy})
   p=end
  }
  return {start,spans,used,end:p}
 }
 const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
 function geometry(design){
  const route=plan(design)
  if(route.error)throw new Error(route.error)
  const sections=[],dominoes=[]
  let rail=[],meters=0
  const add=p=>{
   const prev=rail.at(-1)
   if(prev&&length(p,prev)<1e-6)return
   meters+=prev?length(p,prev):0
   rail.push({...p,meters})
  }
  // Quarter turns are tangent to both adjoining tracks.
  const first=route.spans[0],cut=.26
  const launch=2-(first&&first.p.dir!==first.end.dir?cut:0)
  for(let i=0;i<=60;i++){
   const u=i/60
   add({x:launch*u,y:route.start.y+(design.height*.5-route.start.y)*(1-u)*(1-u),z:2,dir:0})
  }
  rail.at(-1).bottom=true
  route.spans.forEach(({p,a,b,n,dy,kind,end},idx)=>{
   const dir=end.dir,[ax,az]=directions[p.dir]
   const turn=p.dir!==dir,next=route.spans[idx+1]
   const lo=turn?cut:0,hi=n-(next&&next.end.dir!==dir?cut:0)
   if(turn)for(let i=1;i<=10;i++){
    const u=i/10,v=1-u
    add({x:p.x+cut*(u*u*a-v*v*ax),y:p.y,z:p.z+cut*(u*u*b-v*v*az),dir})
   }
   const point=(s,h=0,off=0)=>({x:p.x+s*a-off*b,y:p.y+h,z:p.z+s*b+off*a,dir})
   if(kind==='loop'){
    // A small lateral offset keeps the two sides of the loop apart.
    for(let i=1;i<=15;i++){
     const u=i/15;add(point(lo+(1.5-lo)*u,0,-.21*u*u))
    }
    for(let i=1;i<=144;i++){
     const angle=i*Math.PI/72
     add({...point(1.5+radius*Math.sin(angle),radius*(1-Math.cos(angle)),.42*i/144-.21),angle})
    }
    for(let i=1;i<=15;i++)add(point(1.5+(hi-1.5)*i/15,0,.21*(1-i/15)**2))
   }else if(kind==='jump'){
    const slope=.44,lift=.5*(.8-lo)*slope
    for(let i=1;i<=14;i++)add(point(lo+(.8-lo)*i/14,lift*(i/14)**2))
    rail.at(-1).jump={slope,a,b,lift,near:1.04,far:1.98}
    sections.push(rail);rail=[]
    for(let i=0;i<=35;i++)add(point(1.84+(hi-1.84)*i/35))
   }else{
    const spacing=design.wide?.69:.36
    for(let i=1;i<=32;i++){
     const u=i/32
     add(point(lo+(hi-lo)*u,dy*u*u*(3-2*u)))
    }
    if(kind==='domino'){
     const anchor=rail.at(-1).meters-hi+1-spacing
     dominoes.push({dir,meters:anchor,spacing,points:[-1,0,1].map(j=>point(1+j*spacing))})
    }
   }
  })
  sections.push(rail)
  return {...route,sections,meters,dominoes}
 }
 function simulate(design,geo=geometry(design)){
  let speed=.94,peak=speed,time=0,travel=0,takeoff=0,bottom=0,loops=0,tipped=0
  const frames=[],events=[]
  const put=(p,dt)=>{time+=dt;peak=Math.max(peak,speed);frames.push({...p,time,speed,travel})}
  const result=reason=>({reason,frames,events,time,peak,travel,takeoff,bottom,loops,tipped})
  function fall(p,vx,vy,vz,reason){
   for(let i=1;i<=130;i++){
    const t=i/90
    const y=p.y+vy*t-g*t*t/2
    speed=Math.hypot(vx,vz,vy-g*t)
    const old=peak
    put({x:p.x+vx*t,z:p.z+vz*t,y:Math.max(-.22,y),air:true},1/90)
    peak=old
    if(y<=-.22)break
   }
   return result(reason)
  }
  let prev=geo.sections[0][0],nextDom=0
  put(prev,0)
  for(const section of geo.sections){
   for(const p of section){
    if(p.meters<=prev.meters+1e-8)continue
    const d=length(p,prev)
    // 1 + I/(mr²) = 7/5. Approximate rolling losses by distance.
    const energy=speed*speed+2*g*(prev.y-p.y)/1.4-.34*d
    if(energy<=0){
     // Stop at the point where kinetic energy runs out, even on the first segment.
     const u=speed*speed/(speed*speed-energy),dt=2*d*u/speed
     travel+=d*u;speed=0
     put({x:prev.x+(p.x-prev.x)*u,y:prev.y+(p.y-prev.y)*u,z:prev.z+(p.z-prev.z)*u},dt)
     return result(!bottom&&design.deck>design.height?'labHigh':'labStall')
    }
    const v=Math.sqrt(energy),dt=2*d/(speed+v)
    speed=v;travel+=d
    put(p,dt)
    if(p.bottom)bottom=speed
    if(p.angle!==undefined){
     // Contact requires nonnegative normal force on the inside of the circle.
     if(energy/radius+g*Math.cos(p.angle)<0){
      const [a,b]=directions[p.dir],vx=v*Math.cos(p.angle)
      return fall(p,a*vx,v*Math.sin(p.angle),b*vx,'labFall')
     }
     if(p.angle>=2*Math.PI-1e-5)loops++
    }
    const dom=geo.dominoes[nextDom]
    if(dom&&p.meters>=dom.meters-.15){
     if(speed<.75)return result('labStall')
     const count=dom.spacing>.53?1:3
     for(let j=0;j<count;j++)events.push({time:time+j*.114,group:nextDom,j})
     tipped+=count;nextDom++
     if(count===1){put(p,.45);return result('labGap')}
     speed*=.86;put(p,.29)
    }
    prev=p
    if(p.jump){
     const {slope,a,b,lift,near,far}=p.jump
     const vx=speed/Math.sqrt(1+slope*slope),vy=vx*slope
     const fly=(vy+Math.sqrt(vy*vy+2*g*lift))/g
     takeoff=vx*fly
     if(takeoff<near||takeoff>far)return fall(p,vx*a,vy,vx*b,takeoff<near?'labShort':'labFar')
     for(let j=1;j<=40;j++){
      const t=fly*j/40
      speed=Math.hypot(vx,vy-g*t)
      prev={air:true,x:p.x+a*vx*t,y:p.y+vy*t-g*t*t/2,z:p.z+b*vx*t,meters:p.meters+vx*t-near}
      travel+=speed*fly/40;put(prev,fly/40)
     }
     speed=.93*vx
    }
   }
  }
  return result('labWin')
 }
 return {width,depth,pieces,names,directions,presets,fresh,plan,geometry,simulate}
})()
if(typeof module!=='undefined')module.exports=MarbleLab
