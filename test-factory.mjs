import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import F from './factory.js'
import recordings from './factory-lines.js'

const jobs=F.jobs.filter(job=>!job.free)
assert.equal(jobs.length,9)
assert.equal(new Set(F.jobs.map(j=>j.id)).size,F.jobs.length)

function checkLine(id){
 assert.ok(recordings[id],id)
 assert.ok(readFileSync('voice/'+id+'.mp3').length>1000,id)
}
for(const key of Object.keys(recordings))checkLine(key)
for(const name of ['factory.js','factory-ui.js']){
 for(const [,id] of readFileSync(name,'utf8').matchAll(/'(mill[A-Z]\w+)'(?!\+)/g))checkLine(id)
}
function checkDelivery(machine,job,round){
 const before=JSON.stringify(machine)
 const cargo=F.batch(machine,job,round)
 const {feed,runs,bins,lost}=cargo
 assert.equal(JSON.stringify(machine),before)
 assert.deepEqual(F.batch(machine,job,round),cargo)
 assert.equal(runs.length,feed.length)
 assert.equal(bins.flat().length+lost.length,feed.length)
 for(const [i,r] of runs.entries()){
  assert.equal(r.color,feed[i])
  assert.equal(r.path[0],F.inlet)
  assert.equal(new Set(r.path).size,r.path.length)
  assert.equal(r.bin,F.ports(job).indexOf(r.path.at(-1)))
  for(let k=1;k<r.path.length;k++){
   assert.ok(F.neighbors(r.path[k-1]).includes(r.path[k]))
   assert.ok(F.next(machine,r.path[k-1]).includes(r.path[k]))
  }
 }
 return cargo
}
for(const job of F.jobs){
 const board=F.start(job),example=F.example(job)
 const intro='mill'+job.id[0].toUpperCase()+job.id.slice(1)
 for(const key of [intro,intro+'Win',F.hint(board,job)])checkLine(key)
 assert.ok(F.valid(board,job)&&F.valid(example,job),job.title)
 assert.ok(checkDelivery(board,job,0).issue,job.title)
 assert.ok(F.connected(example,job))
 for(let i=0;i<(job.batches?.length||1);i++){
  const result=checkDelivery(example,job,i)
  assert.equal(result.issue,null,job.title)
  if(!job.free)assert.deepEqual(result.bins.map(b=>b.length),job.want)
 }
}

const wake=F.jobFor('wake'),initial=F.start(wake)
const gap=F.batch(initial,wake)
assert.equal(gap.issue,'millGap')
assert.deepEqual(gap.lost,[32,32])
assert.deepEqual(gap.bins[0],['b','b'])
const repaired=F.add(F.add(initial,wake,32,33),wake,33,34)
assert.equal(F.batch(repaired,wake).issue,null)
assert.equal(F.batch(initial,wake).issue,'millGap')
assert.equal(F.add(repaired,wake,17,18),repaired,'Only two outlets')
assert.equal(F.add(repaired,wake,15,14),repaired,'Cannot loop back')
assert.equal(F.add(repaired,wake,15,22.5),repaired,'Only real grid cells')
assert.equal(F.add(repaired,wake,6,13),repaired,'A bin is terminal')
assert.equal(F.add(repaired,wake,32,19),repaired,'No diagonal rails')
assert.ok(!F.neighbors(6).includes(7))
assert.ok(!F.neighbors(0).includes(-1))
assert.equal(F.add(repaired,wake,0,1),repaired,'No disconnected rails')
const removed=F.cut(repaired,24)
assert.ok(!F.has(removed,34)&&F.has(removed,6))
assert.deepEqual(F.forks(removed),[])
assert.equal(F.cut(repaired,14),repaired)
assert.equal(F.length(F.cut(repaired,15)),0)
assert.equal(F.batch(removed,wake).issue,'millWrong')
assert.equal(F.switchTo(repaired,16,'0'),repaired)
assert.equal(F.switchTo(repaired,17,'000X'),repaired)
assert.equal(F.batch(F.switchTo(repaired,17,'00'),wake).bins[0].length,4)
assert.equal(F.batch(F.switchTo(repaired,17,'10'),wake).issue,null,'A second solution')
assert.equal(F.batch(F.switchTo(repaired,17,'0011'),wake).issue,null,'A custom pattern')

const share=F.jobFor('share'), double=F.jobFor('double'),sort=F.jobFor('sort')
const sharing=F.example(share)
const busier=F.start(double,sharing)
assert.deepEqual(busier.tracks,sharing.tracks)
assert.equal(F.batch(busier,double).issue,'millWrong')
assert.equal(F.batch(F.switchTo(busier,17,'001'),double).issue,null)
assert.equal(F.batch(F.start(sort),sort).issue,'millMixed')
assert.equal(F.batch(F.switchTo(F.example(sort),17,'gold'),sort).issue,'millMixed')
const short=F.jobFor('short')
assert.equal(F.batch(F.start(short),short).issue,'millTooLong')
assert.ok(F.length(F.example(short))<=short.limit)
const auto=F.jobFor('auto')
assert.equal(new Set(auto.batches).size,3)
const memorized=F.switchTo(F.example(auto),17,'100011')
assert.equal(F.batch(memorized,auto,0).issue,null)
assert.equal(F.batch(memorized,auto,1).issue,'millMixed','A fixed sequence fails the changed load')
const third=F.jobFor('third')
assert.deepEqual(F.batch(F.example(third),third).runs.map(r=>r.bin),[0,2,1,0,2,1])
assert.deepEqual(F.batch(F.example(F.jobFor('party')),F.jobFor('party')).bins.map(a=>a.length),[3,3,3])

const free=F.jobFor('free')
for(let count=1;count<=12;count++){
 const feed='bggbgbgbbggg'.slice(0,count)
 const machine={...repaired,feed}
 assert.ok(F.valid(machine,free))
 assert.equal(checkDelivery(machine,free).bins[0].length,Math.ceil(count/2))
}
const raw={id:'wake',done:['wake','wake','missing','free'],plans:{wake:repaired,free:F.blank(free)},tries:{wake:2}}
const restored=F.book(JSON.parse(JSON.stringify(raw)))
assert.deepEqual(restored.done,['wake'])
assert.deepEqual(restored.plans,raw.plans)
assert.equal(restored.tries.wake,2)
for(const invalid of [{...repaired,feed:'b'.repeat(13)},{...repaired,rules:{}},
 {tracks:{14:[15],15:[14]},rules:{},feed:wake.feed},{...repaired,tracks:{0:[1]}},null]){
 const recovered=F.book({...raw,plans:{...raw.plans,wake:invalid}})
 assert.equal(recovered.plans.wake,undefined)
 assert.deepEqual(recovered.plans.free,raw.plans.free)
}
assert.equal(F.book({id:'bad'}).id,'wake')
console.log('Marble Factory passed. Nine jobs, three shuffled loads, switch patterns, editing, save recovery and '+Object.keys(recordings).length+' recordings.')
