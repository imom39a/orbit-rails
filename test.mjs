import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import course from './course.js'
const {worlds,missions,lines,initial,goal,change,lesson,complete}=course
assert.equal(missions.length,62)
assert.equal(worlds.length,12)
for(const [i,[type,name,arg]] of missions.entries()){
 let state=initial(i)
 assert.ok(!complete(i,state),name+' begins unsolved')
 const actions=lesson(i)
 for(const [j,t] of actions){
  if(type==='bridge')assert.ok(arg[1].includes(t))
  const next=change(i,state,j,t)
  assert.notDeepEqual(next,state,name)
  state=next
 }
 assert.ok(complete(i,state),name)
 assert.ok(complete(i,goal(i)),name)
}
assert.ok(complete(17,[2,-1,3,-1,-1]))
assert.ok(!complete(18,[2,-1,2,-1,2,-1,2,-1]))
assert.ok(!complete(26,[2,3,1]))
assert.deepEqual(change(25,[2,2],1,1),[2,2])
assert.deepEqual(change(0,[2,0,0],0,1),[0,0,0])
assert.ok(complete(58,[1,0,1,0,1,0,1,0,1,0]))
assert.ok(!complete(61,[1,1,1,1,1,1,1,1,1,0]))
console.log('All 62 demonstrations and rule checks passed.')
for(const key of Object.keys(lines))assert.ok(existsSync('voice/'+key+'.mp3'),key)
console.log('All narration files present.')

const {routes,routeSample,routeStep,survey}=course
function traceRoute(i,moves){
 const r=routes[i]
 let path=[[...r.start,0]]
 for(const [p,t] of moves)path=routeStep(r,path,p,t)
 return survey(r,path)
}
routes.forEach((r,i)=>{
 const moves=routeSample(r)
 assert.equal(traceRoute(i,moves).issue,'',r.title)
 assert.ok(traceRoute(i,moves.slice(0,-1)).issue,r.title)
})
assert.equal(traceRoute(0,[[[0,0]],[[1,0]],[[2,0]],[[3,0]],[[4,0]],[[4,1]]]).issue,'missing')
assert.equal(traceRoute(0,[[[0,0]],[[1,0]],[[2,0]],[[2,1]],[[3,1]],[[4,1]]]).issue,'')
const start=[[0,2,0]]
assert.equal(routeStep(routes[1],start,[2,2],0),start)
const next=routeStep(routes[1],start,[1,2],0)
assert.deepEqual(routeStep(routes[1],next,[0,2],0),start)
const direct=Array.from({length:6},(_,i)=>[[i+1,2],0])
assert.equal(traceRoute(1,direct).length,2)
assert.equal(traceRoute(5,direct).issue,'short')
assert.equal(traceRoute(6,direct).issue,'pairs')
assert.equal(traceRoute(3,[[[1,3]],[[2,3]],[[3,3]]]).issue,'sequence')
assert.equal(traceRoute(4,[[[0,4]],[[1,4]],[[2,4]],[[3,4]],[[4,4]],[[5,4]],[[6,4]],[[6,3]],[[6,2]],[[6,1]]]).issue,'long')
for(let i=30;i<=34;i++){
 let points=initial(i)
 for(let j=missions[i][2].length-1;j>=0;j--)points=change(i,points,j,1)
 assert.ok(complete(i,points))
}
console.log('All route examples, detours, constraints and reverse shapes passed.')

import lab from './lab.js'
import {readFileSync} from 'node:fs'
const example=(slot,height,overrides={})=>lab.simulate({...lab.fresh(slot),height,...overrides})
for(const [i,[name]] of lab.presets.entries()){
 for(let height=0;height<=6;height++){
  for(const wide of [0,1]){
   const track={...lab.fresh(i),height,wide},snapshot=JSON.stringify(track)
   const {frames,reason,time}=lab.simulate(track)
   assert.equal(JSON.stringify(track),snapshot)
   assert.ok(frames.length>=2&&time>0,name)
   for(const [j,p] of frames.entries()){
    assert.ok([p.x,p.y,p.z,p.time,p.speed].every(Number.isFinite))
    if(j)assert.ok(p.time>frames[j-1].time)
   }
   if(reason==='labWin'){
    const {end}=lab.plan(track),last=frames.at(-1)
    for(const k of ['x','y','z'])assert.ok(Math.abs(last[k]-end[k])<1e-6,name)
   }
  }
 }
}
assert.equal(example(1,0).reason,'labStall')
assert.equal(example(1,4).reason,'labFall')
assert.equal(example(1,5).loops,1)
assert.equal(example(1,5).reason,'labWin')
assert.equal(example(2,1).reason,'labShort')
assert.equal(example(2,2).reason,'labWin')
assert.equal(example(2,3).reason,'labWin')
assert.equal(example(2,4).reason,'labFar')
assert.ok(example(2,3).takeoff>example(2,2).takeoff)
assert.equal(example(3,3).tipped,1)
assert.equal(example(3,3).reason,'labGap')
const close=example(3,3,{wide:0})
assert.equal(close.tipped,6)
assert.equal(close.reason,'labWin')
assert.ok(close.events.every((e,j)=>!j||e.time>close.events[j-1].time))
const coaster=example(4,5)
assert.equal(coaster.reason,'labWin')
assert.ok(coaster.takeoff>1&&coaster.loops===1&&coaster.tipped===3)
assert.equal(example(4,6).reason,'labFar')
assert.equal(example(5,0).reason,'labHigh')
assert.ok(example(5,5).peak>example(5,5).bottom)
const path=[...lab.fresh(5).path,['down',0],['down',0],['down',0]]
assert.equal(lab.plan({deck:4,path}).end.y,0)
assert.equal(lab.plan({deck:3,path}).error,'labLow')
assert.equal(lab.plan({deck:6,path:[['up',1]]}).error,'labEdge')
assert.equal(lab.plan({path:[['loop',3]]}).error,'labEdge')
assert.equal(lab.plan({path:[['flat',2]]}).error,'labEdge')
const crossing=rise=>({height:5,path:[['flat',0],['flat',0],[rise,1],[rise,1],['flat',2],['flat',2],['flat',3],['flat',3],['flat',3]]})
assert.equal(lab.plan(crossing('flat')).error,'labEdge')
assert.equal(lab.simulate(crossing('up')).reason,'labWin')
for(const [,key] of readFileSync('index.html','utf8').matchAll(/"(lab[A-Z]\w+)":/g)){
 assert.ok(existsSync('voice/'+key+'.mp3'),key)
}
console.log('Marble Lab runs, speed, height, clearance, loops, jumps, dominoes and audio passed.')

import galaxy from './galaxy.js'
import challenges from './challenges.js'
import pip from './pip.js'
for (const [key,text] of Object.entries(pip)){
 assert.ok(text && readFileSync('voice/'+key+'.mp3').length>1000,key)
}
const checkClip=key=>assert.ok((pip[key]||lines[key])&&existsSync('voice/'+key+'.mp3'),key)
const unique=new Set()
for(const key of Object.keys(galaxy.planets)){
 for(let level=0;level<3;level++){
  let previous
  for(let round=0;round<600;round++){
   const q=galaxy.puzzle(key,level,round)
   const {round:serial,level:t,...board}=q
   // Count player-visible layouts. Hidden demonstration paths or
   // different sample decompositions of the same bridge do not count.
   if(q.route){
    const {sample,...visible}=q.route
    board.route=visible
   }
   if(q.mode==='bridge')delete board.goal
   const id=JSON.stringify(board)
   assert.notEqual(id,previous,'No consecutive copies on '+key)
   previous=id
   unique.add(id)
   for(const clip of [q.prompt,q.win,q.hint,galaxy.clue(q,q.start)])checkClip(clip)
   let a=q.start
   if(q.route){
    for(const [p,v] of routeSample(q.route)){
     a=routeStep(q.route,a,p,v)
    }
    assert.equal(a.length-1,q.route.exact)
    assert.equal(survey(q.route,a).issue,'')
    assert.ok(survey(q.route,a.slice(0,-1)).issue)
    continue
   }
   assert.ok(!galaxy.solved(q,a),id)
   for(const [i,v] of galaxy.moves(q)){
    if(key==='bridge')assert.ok(q.arg[1].includes(v))
    const next=course.movePiece(q.mode,q.arg||q.goal,a,i,v)
    assert.notDeepEqual(next,a,id)
    a=next
   }
   assert.ok(galaxy.solved(q,a),id)
  }
 }
}
console.log(unique.size+' distinct generated math boards tested across three difficulty levels.')
const budget=galaxy.puzzle('bridge',2,2)
assert.ok(!galaxy.solved(budget,[2,-1,2,-1,2,-1,2,-1]))
assert.ok(galaxy.solved(galaxy.puzzle('bridge',0,0),[2,-1,2,-1]))
const skills={},p=galaxy.profile(skills,'hop')
galaxy.finish(p,{help:true})
galaxy.finish(p,{misses:1})
assert.equal(p.streak,0)
for(let i=0;i<6;i++)galaxy.finish(p,{misses:0})
assert.equal(p.level,2)
galaxy.finish(p,{misses:2})
assert.equal(p.level,1)
assert.notEqual(galaxy.recommend(skills,'hop'),'hop')

// Validate a playable edit sequence for every challenge using the real lab.
const solutions={
 four:'0000',chain:{wide:0},loop:{height:5},air:{height:3},
 three:[['domino',0]],six:'000000',down:Array(3).fill(['down',0]),
 high:[['up',0],['up',0]],turns:'01123',soft:{height:2},eight:'001122',
 double:[['loop',0]],nine:[['domino',0],['domino',0]],combo:{height:5}
}
for(const [id,[name,prompt,hint,win]] of Object.entries(challenges.goals)){
 assert.ok(challenges.options(p).includes(id))
 for(const clip of [prompt,hint,win])assert.ok(existsSync('voice/'+clip+'.mp3'))
 const d=challenges.starter(id,lab), solution=solutions[id]
 assert.ok(!challenges.meets(id,d,lab.plan(d),lab.simulate(d)),name)
 if(typeof solution==='string')d.path.push(...Array.from(solution,x=>['flat',Number(x)]))
 else if(Array.isArray(solution))d.path.push(...solution)
 else Object.assign(d,solution)
 const g=lab.plan(d)
 assert.ok(!g.error,name)
 const result=lab.simulate(d)
 assert.ok(challenges.meets(id,d,g,result),name)
 assert.equal(challenges.feedback({id,misses:0},d,g,result),win)
 assert.ok(!challenges.meets(id,d,g,{...result,reason:'labStall'}))
}
const task={id:'combo',misses:0}
for(const [height,msg] of [[4,'labFall'],[6,'pipBoth'],[5,'pipCoasterWin']]){
 const d={...lab.fresh(4),height},before=JSON.stringify(d)
 assert.equal(challenges.onTrack('combo',d,lab),height!==5)
 assert.equal(challenges.feedback(task,d,lab.plan(d),lab.simulate(d)),msg)
 assert.equal(JSON.stringify(d),before)
}
assert.equal(task.misses,2)
console.log('Adaptive difficulty, help, challenge solutions, track safety and Pip recordings passed.')
const extensions=new Set()
for(const key of ['path','sort','bridge']){
 for(let level=0;level<3;level++)for(let i=0;i<150;i++){
  const q=galaxy.puzzle(key,level,i)
  const solve=q=>q.route?routeSample(q.route).reduce((a,[pt,v])=>routeStep(q.route,a,pt,v),q.start):
   galaxy.moves(q).reduce((a,[j,v])=>course.movePiece(q.mode,q.arg||q.goal,a,j,v),q.start)
  const a=solve(q),extra=galaxy.followUp(q,a)
  if(!extra)continue
  extensions.add(key)
  checkClip(extra.prompt)
  const second=solve(extra)
  if(q.route){
   assert.equal(survey(extra.route,a).issue,'short')
   assert.equal(survey(extra.route,second).issue,'')
  }else{
   assert.ok(!galaxy.solved(extra,a))
   assert.ok(galaxy.solved(extra,second))
  }
  assert.equal(galaxy.followUp(extra,second),null)
 }
}
assert.equal(extensions.size,3)
assert.equal(challenges.options(p,{...lab.fresh(1),height:4},lab)[0],'loop')
assert.equal(challenges.options(p,lab.fresh(3),lab)[0],'chain')
assert.equal(challenges.options(p,{...lab.fresh(4),height:4},lab)[0],'combo')
console.log('Optional follow-ups and contextual build suggestions passed.')

await import('./test-factory.mjs')
