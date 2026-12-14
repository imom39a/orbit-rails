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
