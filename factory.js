// Factory World uses its own save and board. One feed, no crossings, and one
// inlet per square keep the order of marbles at a switch unambiguous.
const Factory = (() => {
 const cols=7, rows=5, inlet=14, homes=[6,34,20]
 const jobs=[
  {id:'wake',title:'Lights on',feed:'bgbg',want:[2,2]},
  {id:'share',title:'Fair delivery',feed:'bbgbgg',want:[3,3]},
  {id:'double',title:'Double shift',feed:'gbbbbg',want:[4,2]},
  {id:'sort',title:'Color express',feed:'bbggbg',want:[3,3],colors:true},
  {id:'odd',title:'One more',feed:'gbggb',want:[3,2]},
  {id:'short',title:'The shortcut',feed:'gbgb',want:[2,2],limit:11},
  {id:'third',title:'New neighbor',feed:'ggbbgb',want:[2,2,2]},
  {id:'party',title:'Block party',feed:'bbggbbggb',want:[3,3,3]},
  {id:'auto',title:'Mix it up',feed:'gbbbgg',want:[3,3],colors:true,batches:['gbbbgg','gggbbb','bggbbg']},
  {id:'free',title:'My factory',feed:'bgbggb',want:[0,0,0],free:true}
 ]
 const jobFor=id=>jobs.find(j=>j.id===id)
 const ports=job=>homes.slice(0,job.want.length)
 const isCell=n=>Number.isInteger(n)&&n>=0&&n<cols*rows
 const neighbors=n=>[n+1,n-cols,n+cols,n-1].filter(m=>isCell(m)&&
  Math.abs(n%cols-m%cols)+Math.abs(Math.floor(n/cols)-Math.floor(m/cols))===1)
 const next=(plan,n)=>plan.tracks[n]||[]
 const parent=(plan,n)=>Object.keys(plan.tracks).map(Number).find(m=>plan.tracks[m].includes(n))
 const has=(plan,n)=>n===inlet||parent(plan,n)!==undefined
 const length=plan=>Object.values(plan.tracks).reduce((s,a)=>s+a.length,0)
 const blank=job=>({tracks:{},rules:{},feed:job.feed})
 const forks=plan=>Object.keys(plan.tracks).map(Number).filter(n=>next(plan,n).length===2)
 const canAdd=(plan,job,a,b)=>has(plan,a)&&!ports(job).includes(a)&&next(plan,a).length<2&&
  neighbors(a).includes(b)&&!has(plan,b)
 function add(plan,job,a,b){
  if(!canAdd(plan,job,a,b))return plan
  const outs=[...next(plan,a),b]
  const tracks={...plan.tracks,[a]:outs}
  return {...plan,tracks,rules:outs.length===2?{...plan.rules,[a]:'01'}:plan.rules}
 }
 function cut(plan,n){
  const p=parent(plan,n)
  if(p===undefined)return plan
  const tracks={...plan.tracks},rules={...plan.rules}
  function remove(i){
   next(plan,i).forEach(remove)
   delete tracks[i];delete rules[i]
  }
  remove(n)
  tracks[p]=tracks[p].filter(x=>x!==n)
  if(!tracks[p].length)delete tracks[p]
  delete rules[p]
  return {...plan,tracks,rules}
 }
 const validRule=s=>typeof s==='string'&&/^(?:[01]{1,12}|blue|gold)$/.test(s)
 function switchTo(plan,n,rule){
  if(next(plan,n).length!==2||!validRule(rule))return plan
  return {...plan,rules:{...plan.rules,[n]:rule}}
 }
 function choose(rule,color,visit){
  if(rule==='blue'||rule==='gold')return +(color!==rule[0])
  return Number(rule[visit%rule.length])
 }
 function connected(plan,job){
  return ports(job).every(n=>has(plan,n))
 }
 // Restore by rebuilding the tree. Reject cycles, orphan rails and impossible
 // connections even for hand-edited saves. No other world is touched.
 function valid(plan,job){
  if(!plan||!plan.tracks||!plan.rules||typeof plan.feed!=='string'||
   !/^[bg]{1,12}$/.test(plan.feed)||!job.free&&plan.feed!==job.feed)return false
  let copy=blank(job)
  const nodes=[inlet]
  for(const a of nodes){
   const outs=next(plan,a)
   if(!Array.isArray(outs)||outs.length>2)return false
   for(const b of outs){
    const updated=add(copy,job,a,b)
    if(updated===copy)return false
    nodes.push(b);copy=updated
   }
  }
  const exact=(src,dst)=>Object.keys(src).length===Object.keys(dst).length&&
    Object.keys(src).every(n=>Object.hasOwn(dst,n))
  return exact(copy.tracks,plan.tracks)&&exact(copy.rules,plan.rules)&&
   Object.values(plan.rules).every(validRule)
 }
 // A solution is also a watchable demonstration. Other layouts, branch
 // orders and switch programs are accepted on their actual deliveries.
 function design(job,paths,rules={}){
  let plan=blank(job)
  for(const path of paths)for(let i=1;i<path.length;i++)plan=add(plan,job,path[i-1],path[i])
  for(const [id,s] of Object.entries(rules))plan=switchTo(plan,Number(id),s)
  return plan
 }
 const stem=[14,15,16,17], top=[17,10,3,4,5,6], bottom=[17,24,31,32,33,34]
 function example(job){
  if(job.want.length===3)return design(job,[stem,top,[17,18,19,20],[18,25,32,33,34]],{17:'011'})
  if(job.limit)return design(job,[[14,15,16,17,18,19,12,5,6],[19,26,33,34]])
  return design(job,[stem,top,bottom],{17:job.colors?'blue':job.id==='double'?'001':'01'})
 }
 function start(job,prior){
  // Carry the child's machine into a new experiment when possible.
  if(['double','sort','odd','short','party','auto'].includes(job.id)&&prior){
   const machine={...prior,feed:job.feed}
   if(valid(machine,job))return machine
  }
  if(job.free)return blank(job)
  if(job.id==='wake')return design(job,[stem,top,bottom.slice(0,-2)])
  if(job.id==='share')return design(job,[stem,top])
  if(job.id==='third')return design(job,[stem,top,[17,18,19,20]])
  if(job.id==='odd')return design(job,[stem,bottom,top])
  return design(job,[stem,top,bottom])
 }
 function book(raw){
  const out={id:jobFor(raw?.id)?.id||'wake',plans:{},done:[],tries:{}}
  for(const job of jobs){
   const p=raw?.plans?.[job.id]
   if(valid(p,job))out.plans[job.id]=p
   if(!job.free&&Array.isArray(raw?.done)&&raw.done.includes(job.id))out.done.push(job.id)
   const attempts=raw?.tries?.[job.id]
   if(Number.isSafeInteger(attempts)&&attempts>0)out.tries[job.id]=attempts
  }
  return out
 }
 function batch(plan,job,round=0){
  const feed=job.batches?.[round]||plan.feed
  const visits={},bins=job.want.map(()=>[]),lost=[]
  const runs=Array.from(feed,(color,i)=>{
   const path=[inlet]
   let cell=inlet
   while(next(plan,cell).length){
    const outs=next(plan,cell)
    const j=outs.length===1?0:choose(plan.rules[cell],color,visits[cell]||0)
    visits[cell]=(visits[cell]||0)+1
    cell=outs[j]
    path.push(cell)
   }
   const bin=ports(job).indexOf(cell)
   if(bin<0)lost.push(cell)
   else bins[bin].push(color)
   return {color,path,bin,i}
  })
  const mixed=job.colors&&bins.some((contents,i)=>contents.some(c=>c!=='bg'[i]))
  const wrong=!job.free&&bins.some((contents,i)=>contents.length!==job.want[i])
  const long=job.limit&&length(plan)>job.limit
  const issue=lost.length?'millGap':mixed?'millMixed':wrong?'millWrong':long?'millTooLong':null
  return {feed,runs,bins,lost,issue}
 }
 function hint(plan,job){
  const hints={wake:'Wake',share:'Share',double:'Double',sort:'Sort',auto:'Sort',odd:'Odd',short:'Short',third:'Third',party:'Party'}
  if(!length(plan))return 'millDraw'
  if(!forks(plan).length&&ports(job).some(n=>has(plan,n)))return 'millBranch'
  if(job.free)return 'millWelcome'
  return 'millHint'+hints[job.id]
 }
 return {cols,rows,inlet,homes,jobs,jobFor,ports,neighbors,next,parent,has,length,blank,forks,
  canAdd,add,cut,switchTo,choose,connected,valid,example,start,book,batch,hint}
})()
if(typeof module!=='undefined')module.exports=Factory
