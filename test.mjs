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
