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
