// A dedicated orthographic scene, drawn by the game's existing WebGL renderer.
// All editing, screen targets and moving marbles share the same cell transform.
function createFactoryView(stage,{scene,renderer,group,shape,block,ring,cyl,ball,tube,cached,empty}) {
 const T=THREE,V=T.Vector3,pi=Math.PI,tau=pi*2,milk="#f8faff",gold="#ffbf21",aqua="#19efff"
 const F=Factory, world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,100)
 const fixed=group(world),rails=group(world),live=group(world),cargo=group(world)
 const ink='#1b2051', slate='#35457c', trim='#94bcff', cream='#fff5db', coral='#ff5963'
 const house=['#168aff','#ff9320','#22d894'],gem={b:'#0a87ff',g:'#ffae0d'}
 const lamp=['#59eaff','#ffe54d','#99fc70']
 const key=new T.DirectionalLight('#fff2d4',2.1)
 key.position.set(-4,10,5)
 key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24})
 key.shadow.normalBias=.013;key.shadow.bias=-.00045
 const edge=new T.DirectionalLight('#b4dfff',1.45)
 edge.position.set(1,3,-6)
 world.add(key,edge,new T.HemisphereLight('#fffbff','#988bd7',1.43))
 let portrait,unit,job,plan,homes=[],town=[],moving=[],wheels=[],sparks=[],age=0,stamp=''
 const pos=(n,y=0)=>{
  const x=n%F.cols-3,z=Math.floor(n/F.cols)-2
  return portrait?new V(z,y,x):new V(x,y,z)
 }
 const face=(a,b)=>pos(b).sub(pos(a))
 const pixel=p=>{
  const v=p.clone().project(cam)
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
 }
 function place(el,n,distance=0){
  const p=pos(n,.2)
  p[portrait?'z':'x']+=distance
  const [x,y]=pixel(p)
  el.style.left=x+'px';el.style.top=y+'px'
 }
 function vector(a,b){
  const v=face(a,b)
  return v.z>0?'down':v.z<0?'up':v.x>0?'right':'left'
 }
 // Group identical pieces such as tile studs and rail ties into one draw.
 function batch(parent){
  parent.updateMatrixWorld(true)
  const sets=new Map()
  parent.traverse(m=>{
   if(!m.isMesh||m.geometry.userData.temporary)return
   const key=m.geometry.id+'-'+m.material.id
   if(!sets.has(key))sets.set(key,[])
   sets.get(key).push(m)
  })
  for(const copies of sets.values()){
   if(copies.length<3)continue
   const m=copies[0],set=new T.InstancedMesh(m.geometry,m.material,copies.length)
   set.castShadow=m.castShadow;set.receiveShadow=m.receiveShadow
   copies.forEach((v,i)=>{set.setMatrixAt(i,v.matrixWorld);v.removeFromParent()})
   parent.add(set)
  }
 }
 function flatten(p,x,y,z,w,h,d,c,r=.04){
  // Rotate the rounded face onto the horizontal plane.
  const m=block(p,x,y,z,w,d,h,c,r);m.rotation.x=-pi/2
  return m
 }
 function marbleToy(p,x,y,z,c,r){
  const toy=group(p,x,y,z);toy.scale.setScalar(r)
  const m=shape(toy,cached('millOrb',()=>new T.SphereGeometry(1,24,16)),gem[c],0,0,0)
  m.castShadow=false
  m.material=cached('polish'+c,()=>new T.MeshStandardMaterial({color:gem[c],roughness:.19,metalness:.12}))
  ball(toy,-.34,.83,.4,.18,milk,true)
  ball(toy,-.57,.63,.54,.073,milk,true)
  return toy
 }
 function bed(){
  const w=portrait?5:7,d=portrait?7:5
  for(const [extra,y,h,c] of [[.18,-.39,.23,ink],[.27,-.265,.09,'#824eca'],[.31,-.19,.1,'#65caff'],[.34,-.115,.12,slate],[.1,-.05,.1,ink]])
   flatten(fixed,0,y,0,w+extra,h,d+extra,c,.08)
  for(let i=0;i<w*d;i++){
   const {x,z}=pos(i)
   flatten(fixed,x,.023,z,.965,.11,.965,(x+z)%2?'#465da2':'#4e66ab',.048)
   cyl(fixed,x,.081,z,.103,.01,'#33477c',.103,16)
   cyl(fixed,x,.089,z,.066,.012,'#768bcb',.066,16)
  }
  for(const s of [-1,1]){
   for(let i=-(w-1)/2;i<=w/2;i++){
    block(fixed,i,-.28,s*(d/2+.151),.64,.074,.04,i%2?trim:aqua,.012)
   }
   for(let i=-(d-1)/2;i<=d/2;i++){
    block(fixed,s*(w/2+.135),-.25,i,.04,.082,.62,trim,.012)
   }
   for(const j of [-1,1]){
    const x=s*(w/2-.015),z=j*(d/2-.015)
    cyl(fixed,x,.017,z,.138,.15,'#394378',.16,10)
    cyl(fixed,x,.123,z,.09,.075,gold,.1,10,true)
   }
  }
 }
 function cog(p,x,y,z,r){
  const wheel=group(p,x,y,z);wheel.scale.setScalar(r)
  cyl(wheel,0,0,0,.73,.13,gold,.73,20)
  for(let i=0;i<8;i++){
   const joint=group(wheel);joint.rotation.y=i*pi/4
   block(joint,0,0,.76,.29,.14,.34,gold,.02)
  }
  cyl(wheel,0,.09,0,.43,.12,ink,.43,16)
  cyl(wheel,0,.17,0,.21,.11,cream,.21,8)
  wheels.push(wheel)
 }
 function dispenser(){
  const o=pos(F.inlet)
  const deck=group(fixed,o.x,0,o.z),top=group(live,o.x,0,o.z)
  if(portrait){deck.rotation.y=-pi/2;top.rotation.y=-pi/2}
  flatten(deck,-.28,.15,0,1.56,.28,1.08,ink,.12)
  flatten(deck,-.28,.29,0,1.5,.17,1.02,coral,.08)
  for(let i=0;i<4;i++)block(deck,-.84+i*.22,.28,.526,.135,.109,.04,cream,.015)
  const x=-.47
  for(const [y,r,h,c] of [[.43,.515,.18,'#e65a1f'],[.55,.52,.12,gold],[.66,.44,.135,slate]]){
   cyl(deck,x,y,0,r,h,c)
  }
  for(let i=0;i<7;i++){
   const a=i*tau/7
   marbleToy(deck,x+Math.sin(a)*.278,.81+.05*Math.cos(3*a),Math.cos(a)*.278,i%2?'b':'g',.153)
  }
  marbleToy(deck,x,.92,0,'b',.207)
  ring(deck,x,.91,0,.476,.045,cream)
  for(const s of [-1,1])for(const t of [-1,1])cyl(deck,x+s*.32,.785,t*.32,.032,.27,trim)
  for(const s of [-1,1]){
   block(deck,.196,.46,s*.22,.53,.33,.115,gold,.04)
   block(deck,.29,.38,s*.22,.22,.21,.13,coral,.03)
  }
  cog(top,-.9,.82,-.38,.238)
  // A visible nozzle points down the first rail.
  const nozzle=group(deck,.075,.355,0)
  cyl(nozzle,0,0,0,.205,.21,ink).rotation.z=pi/2
  ring(nozzle,.125,0,0,.21,.041,cream).rotation.set(0,pi/2,0)
 }
 function receiver(n,i){
  const col=house[i],p=pos(n),base=group(fixed,p.x,0,p.z)
  cyl(base,0,.187,0,.48,.21,ink,.43,12)
  cyl(base,0,.312,0,.465,.14,col,.48,16)
  ring(base,0,.405,0,.412,.056,cream)
  cyl(base,0,.401,0,.374,.048,ink)
  // The bin, its owner and its lights all react to real delivery events.
  const friend=group(live,p.x+(portrait?0:.34),.56,p.z+(portrait?.29:-.19))
  const head=group(friend)
  head.rotation.x=-.62
  const face=ball(head,0,.035,0,.365,col);face.scale.set(.38,.32,.3)
  for(const s of [-1,1]){
   const ear=ball(head,s*.263,.23,0,.1,col)
   ear.scale.set(.097,.199,.098);ear.rotation.z=-s*.48
   ball(head,s*.136,.086,.249,.094,milk)
   ball(head,s*.134,.078,.313,.057,ink)
   ball(head,s*.144,.095,.36,.019,milk,true)
   ball(head,s*.216,-.028,.228,.042,'#ff9ca5',true)
   ball(head,s*.34,-.159,.164,.098,col)
  }
  tube(head,[new V(-.068,-.034,.29),new V(0,-.076,.302),new V(.068,-.034,.29)],.015,ink)
  const lights=group(live,p.x,0,p.z)
  ring(lights,0,.432,0,.422,.048,lamp[i],true)
  for(let j=0;j<4;j++){
   const a=j*pi/2+pi/4
   ball(lights,.413*Math.sin(a),.47,.413*Math.cos(a),.057,milk,true)
  }
  lights.visible=false
  homes.push({friend,head,lights,p,kick:0,bin:group(live,p.x,.49,p.z)})
 }
 // The two little outposts gain lights as more jobs are completed.
 function outpost(side){
  const i=side===1?1:0, x=portrait?side*1.57:-3.94, z=portrait?-3.9:side*1.55
  const pod=group(fixed,x,0,z)
  if(portrait)pod.rotation.y=-pi/2
  block(pod,.42,-.13,0,.58,.17,.31,slate,.04)
  block(pod,.4,-.04,0,.49,.06,.13,trim,.025)
  cyl(pod,0,-.21,0,.58,.28,ink,.36,12)
  cyl(pod,0,-.08,0,.63,.13,house[i],.59,12)
  cyl(pod,0,.003,0,.55,.078,'#32ab9e',.54,12)
  const cabin=group(fixed,x,.04,z)
  cyl(cabin,0,.216,0,.31,.39,cream,.34,12)
  cyl(cabin,0,.41,0,.37,.1,slate,.36,12)
  const roof=ball(cabin,0,.424,0,.344,house[i])
  roof.scale.y=.255
  cyl(cabin,0,.72,0,.021,.19,cream,.03,8)
  ball(cabin,0,.83,0,.068,slate)
  const light=group(live,x,.04,z)
  ball(light,0,.83,0,.09,'#ffffa4',true)
  ring(light,0,.41,0,.368,.034,lamp[i],true)
  for(const sign of [-1,1]){
   block(cabin,.13*sign,.233,.294,.123,.15,.05,ink,.016)
   block(light,.13*sign,.233,.325,.101,.125,.029,'#fff481',.01)
  }
  town.push({light,level:1})
  for(let j=0;j<4;j++){
   const a=(j-1.5)*.62
   const led=group(live,x+.516*Math.sin(a),.053,z+.516*Math.cos(a))
   ball(led,0,0,0,.077,['#fff773','#ff7493','#77ffc2','#96eaff'][j],true)
   town.push({light:led,level:2+2*j+i})
  }
 }
 function power(n){
  for(const b of town)b.light.visible=n>=b.level
 }
 function buildDeck(){
  empty(fixed);empty(live)
  homes=[];town=[];wheels=[];sparks=[]
  bed();dispenser();outpost(-1);outpost(1)
  F.ports(job).forEach(receiver)
  batch(fixed)
  renderer.shadowMap.needsUpdate=true
 }
 function track(a,b){
  const p=pos(a),v=face(a,b)
  const side=group(rails,p.x+v.x*.5,0,p.z+v.z*.5)
  side.rotation.y=Math.atan2(v.x,v.z)
  block(side,0,.135,0,.469,.103,1.008,'#222853',.022)
  for(const z of [-.32,0,.32])block(side,0,.195,z,.52,.089,.11,'#dd6734',.022)
  for(const x of [-.158,.158]){
   block(side,x,.265,0,.09,.129,1.014,'#ffb128',.025)
   block(side,x,.333,0,.063,.03,1.013,'#ffed8b',.012)
  }
 }
 function drawRails(){
  empty(rails)
  const docks=F.ports(job)
  for(const [a,outs] of Object.entries(plan.tracks)){
   for(const b of outs)track(+a,b)
  }
  for(let n=0;n<35;n++){
   if(!F.has(plan,n)||docks.includes(n)||n===F.inlet)continue
   const outs=F.next(plan,n),p=pos(n),incoming=face(F.parent(plan,n),n)
   if(outs.length===1&&incoming.equals(face(n,outs[0])))continue
   cyl(rails,p.x,.219,p.z,.31,.16,ink,.31,16)
   cyl(rails,p.x,.325,p.z,.303,.085,outs.length===2?'#9343d5':'#ffb82f',.303,16)
   ring(rails,p.x,.377,p.z,.231,.032,outs.length===2?'#e4ccff':cream)
   cyl(rails,p.x,.375,p.z,.156,.01,slate)
  }
  batch(rails)
  renderer.shadowMap.needsUpdate=true
 }
 function layout(force=false){
  const rect=stage.getBoundingClientRect()
  const signature=[innerWidth,innerHeight,rect.x,rect.y,rect.width,rect.height].join()
  if(!force&&stamp===signature)return false
  stamp=signature
  const was=portrait
  portrait=rect.width/rect.height<1.27
  const angle=portrait?1.12:.982,s=Math.sin(angle)
  const W=portrait?5.62:9.86,H=portrait?9.63*s+1:5.62*s+.92
  unit=Math.min(rect.width/W,rect.height/H)
  // Center the play surface in the free space between the two HUD rows.
  const x0=rect.left+rect.width/2-(portrait?0:.34*unit)
  const y0=rect.top+rect.height/2+(portrait?-.065:.06)*unit
  Object.assign(cam,{left:-x0/unit,right:(innerWidth-x0)/unit,top:y0/unit,bottom:(y0-innerHeight)/unit})
  cam.position.set(0,20*s,20*Math.cos(angle));cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  stage.style.setProperty('--cell',unit+'px')
  stage.style.setProperty('--row',unit*s+'px')
  if(force||was!==portrait){buildDeck();drawRails()}
  return true
 }
 function setBoard(j,p){
  const changed=!job||job.want.length!==j.want.length
  job=j;plan=p
  const before=portrait
  if(!layout(changed)||!changed&&before===portrait)drawRails()
 }
 function balls(runs){
  empty(cargo)
  moving=runs.map(({color})=>{
   const m=marbleToy(cargo,0,0,0,color,.193)
   m.visible=false
   return m
  })
 }
 function roll(i,path,t,miss){
  const m=moving[i]
  const end=path.length-1
  m.visible=t>=0&&t<end+.62
  if(!m.visible)return
  const k=Math.min(end,Math.floor(t)),u=t-k
  // Follow the guide rails. Blend through elbows and dip into the catch cup.
  const a=pos(path[k],.48)
  if(k<end){
   a.lerp(pos(path[k+1],.48),u)
   if(k===0)a.y+=.13*(1-u)
  }else if(miss){
   a.y+=u*(1.4-3.95*u)
  }else a.y+=u*(1.11-2.6*u)
  m.position.copy(a)
  m.scale.setScalar(.19*(k===end?1-u*.94:1))
 }
 function delivery(i,lit,colors){
  const h=homes[i]
  h.kick=colors.length?.45:0;h.lights.visible=lit
  empty(h.bin)
  // Stack the collected marbles in the physical cup, three per layer.
  colors.forEach((c,k)=>{
   const angle=k*2*pi/3+Math.floor(k/3)*.82
   marbleToy(h.bin,.169*Math.cos(angle),.182*Math.floor(k/3),.168*Math.sin(angle)-.048,c,.118)
  })
 }
 function lightAll(on){
  for(const h of homes)h.lights.visible=on
 }
 function celebrate(){
  for(const [i,h] of homes.entries()){
   for(let n=0;n<12;n++){
    const a=n*tau/12
    const m=block(live,h.p.x,.6,h.p.z,.05,.126,.04,[lamp[i],coral,cream,aqua][n%4],.008)
    m.castShadow=false
    sparks.push({m,t:0,v:new V(Math.cos(a)*.93,2.8+n%3*.3,Math.sin(a)*.87)})
   }
  }
 }
 function draw(dt,running){
  age+=dt
  for(const w of wheels)w.rotation.y+=dt*(running?3.8:.43)
  for(const [i,h] of homes.entries()){
   h.kick=Math.max(0,h.kick-dt)
   h.friend.position.y=.565+Math.sin(age*2+i)*.038+Math.sin(h.kick/.45*pi)*.27
   h.head.rotation.z=Math.sin(age*1.7+i)*.086
  }
  sparks=sparks.filter(s=>{
   s.t+=dt;s.m.position.addScaledVector(s.v,dt);s.v.y-=7.6*dt;s.m.rotation.z+=dt*10
   if(s.t>.95){s.m.removeFromParent();return false}
   return true
  })
  world.background=scene.background
  renderer.render(world,cam)
 }
 return {setBoard,layout,place,vector,balls,roll,draw,delivery,lightAll,celebrate,power,
  vertical:()=>portrait,cell:()=>unit}
}
