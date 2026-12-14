// Replayable math boards. Each generated board has a constructive solution,
// while play is checked against the goal (often many different solutions).
const Galaxy = (() => {
 const planets = {
  hop: ['Domino Hop', 'Count & change'],
  bridge: ['Rover Rescue', 'Add lengths'],
  song: ['Echo Tunes', 'Patterns & mirrors'],
  share: ['Fair Shares', 'Divide & compare'],
  sort: ['Cargo Sort', 'Shapes & colors'],
  path: ['Star Paths', 'Plan & measure']
 }
 const levels = ['Explore','Stretch','Expert']
 const range = n => Array.from({length:n},(_,i)=>i)
 const pick = (a,i) => a[i%a.length]
 function profile(book,key) {
  return book[key] ??= {level:0,wins:0,streak:0,round:0}
 }
 // Only a finished board changes the level. Help is always free to use.
 function finish(p,attempt) {
  p.wins++
  p.streak = attempt.help || attempt.misses ? 0 : p.streak+1
  if(attempt.misses>=2) p.level=Math.max(0,p.level-1)
  if(p.streak>=2){ p.level=Math.min(2,p.level+1); p.streak=0 }
 }
 function recommend(book,last) {
  const keys=Object.keys(planets)
  // Revisit less practiced skills, with a different toy between repeats.
  return keys.filter(k=>k!==last).sort((a,b)=>(book[a]?.wins||0)-(book[b]?.wins||0))[0]
 }
 function hop(t,k) {
  const n=pick([[3,5,4,6],[7,5,8,6,9],[8,10,7,9,6]][t],k)
  const size=t===0?n:Math.min(11,n+1+(k%2))
  const goal=range(size).map(i=>+(i<n))
  const start=goal.map((v,i)=> {
   if(t===0) return +(i<k%3)
   if(t===1) return k%2 ? 1 : +(i<n-2-k%3)
   const variant=Math.floor(k/5)
   // Sometimes the extra domino is separated from the line by a gap.
   return i>=n ? +(i===Math.min(size-1,n+variant%2)) : +((i+variant+k)%(3+variant%2)!==0)
  })
  return {mode:'chain',start,goal,prompt:t?'pipHoles':'pipHop',hint:'pipHopHint',win:'pipHopWin'}
 }
 function bridge(t,k) {
  const sets=[
   [[1,1,2],[2,2,1],[2,2,2],[2,1],[1,2,2,2],[2,2,2,2],[1,1],[2,2,2,2,1]],
   [[2,3],[3,3,2],[2,2,3],[3,2,4],[4,2],[2,4,4],[3,2,2,2],[2,3,3,3],[3,3],[4,4],[4,3]],
   [[4,3,3],[2,3,2,4],[4,4],[2,2,2,3],[3,4,4],[2,4,2],[3,4],[4,2,2,2],
    [2,2],[3,3,3],[2,2,2,2],[2,3],[4,4,4],[3,3],[2,2,3],[4,3,2,3],[2,2,2]]
  ]
  const parts=pick(sets[t],k)
  const goal=parts.flatMap(n=>[n,...Array(n-1).fill(-1)])
  const budget=t===2?parts.length:0
  const sizes=t===0?[1,2]:t===1&&!parts.includes(4)?[2,3]:[2,3,4]
  return {mode:'bridge',arg:[goal.length,sizes],start:goal.map(()=>0),goal,budget,
   prompt:budget?'pipRails'+budget:'pipBridge',hint:'pipBridgeHint',win:budget?'pipBudgetWin':'pipBridgeWin'}
 }
 function song(t,k) {
  const shift=Math.floor(k/2)%3, note=n=>1+(n+shift)%3
  const a=note(0),b=note(1+k%2),c=note(2-k%2)
  const mirror=t===2 && k%3!==2
  const group=t===0?[a,b]:pick([[a,b,c],[a,a,b],[a,b,b],[a,c,b]],k)
  const half=pick([[a,b,c,a],[b,c,c,a],[a,c,b],[c,a,b,a],[b,a,c]],k)
  const goal=mirror?[...half,...half.slice().reverse()]:[...group,...group,...group]
  const repeat=mirror?0:group.length
  const start=goal.map((v,i)=> {
   if(mirror) return i<half.length?v:0
   if(t===2) return (i+k)%4===0||i===goal.length-1?0:v
   return i<group.length+(k%2)?v:0
  })
  return {mode:'paint',goal,start,repeat,prompt:mirror?'pipMirror':'pipSong',
   hint:mirror?'pipMirrorHint':'pipBeatHint',win:mirror?'pipMirrorWin':'pipBeatWin'}
 }
 function share(t,k) {
  const groups=[
   [[2,2],[2,3],[2,1],[2,4],[3,1],[2,5],[3,2],[4,1]],
   [[3,2],[4,2],[3,3],[2,5],[4,3],[2,4],[3,4],[2,6]],
   [[3,2],[2,4],[4,2],[3,3],[4,3],[2,3],[3,4],[2,2],[2,5]]
  ][t]
  const [n,each]=pick(groups,k),variant=Math.floor(k/groups.length)
  const first=(k+variant)%n
  const goal=Array(n).fill(each)
  const start=goal.map((x,i)=>t===2?x:t===1&&i===first?1:0)
  if(t===2){
   const d=1+(k+Math.floor(variant/n))%Math.min(each,6-each)
   start[first]+=d
   start[(first+1+Math.floor(variant/6)%(n-1))%n]-=d
  }
  return {mode:'share',arg:[start,goal],goal,start,prompt:t===2?'pipSwap':'pipShares',
   hint:t===2?'pipSwap':'pipShareHint',win:'pipEqualWin'}
 }
 function sort(t,k) {
  // Rotate the first toy on each board. Vary the order and paint
  // independently so a child has to look at the current sorting rule.
  const group=Math.floor(k/6)
  const order=pick([[0,1,2,0,1,2,0,1],[0,2,1,1,2,0,2,0],[0,0,1,2,2,1,0,2],[0,1,2,1,0,2,1,0]],group)
  const toys=range(4+t*2).map(i=>{
   const shape=(k+order[i])%3
   const color=(shape+1+(k+i+Math.floor(group/4))%2+Math.floor(group/8))%3
   return {shape,color,paint:t===1||t===2&&(i+k)%4>=2}
  })
  return {mode:'sort',toys,goal:toys.map(v=>v.paint?v.color:v.shape),start:[],
   prompt:['pipShapes','pipColors','pipSwitch'][t],hint:t===1?'pipSameColor':'pipSameShape',win:'pipSortWin'}
 }
 function path(t,k) {
  // Lay a detour first, then put stars on it and rocks off it.
  const width=t?7:5,height=t?5:3
  const y=Math.floor(height/2),up=k%2?'U':'D',down=k%2?'D':'U'
  const length=width-1,offset=Math.floor(k/2)%(length-1)
  const depth=t===0?Math.floor(k/2)%2:t===1?1:2
  const span=1+Math.floor(k/3)%(length-offset-1)
  const sample='R'.repeat(offset)+up.repeat(depth)+'R'.repeat(span)+down.repeat(depth)+'R'.repeat(length-offset-span)
  let x=0,z=y
  const cells=[[x,z]]
  for(const step of sample){
   x+=+(step==='R');z+=(step==='D')-(step==='U');cells.push([x,z])
  }
  const stars=t===0?[cells[1+k%(sample.length-1)]]:[cells[2],cells[sample.length-2]]
  const safe=range(width*height).map(i=>[i%width,Math.floor(i/width)])
   .filter(([a,b])=>!cells.some(([c,d])=>a===c&&b===d))
  const walls=range(t*2).map(i=>pick(safe,k*7+i))
  const route={width,height,start:cells[0],end:cells.at(-1),exact:sample.length,stars,walls,sample}
  return {mode:'free',route,start:[[...route.start,0]],prompt:'pipPath'+sample.length,hint:'pipRouteHint',win:'pipRouteWin'}
 }
 function puzzle(key,level,round) {
  return {key,level,round,...({hop,bridge,song,share,sort,path})[key](level,round)}
 }
 function moves(q) {
  if(q.mode==='sort')return q.goal.map(j=>[j,1])
  const edits=[]
  if(q.mode==='share'){
   const a=q.start.slice()
   a.forEach((v,i)=>{while(a[i]>q.goal[i]){a[i]--;edits.push([i,-1])}})
   while(a.some((v,i)=>v<q.goal[i]))a.forEach((v,i)=>{if(v<q.goal[i]){a[i]++;edits.push([i,1])}})
  }else q.goal.forEach((v,i)=>{if(v!==q.start[i]&&v!==-1)edits.push([i,v])})
  return edits
 }
 function solved(q,a) {
  if(q.mode==='bridge')return !a.includes(0)&&(!q.budget||a.filter(v=>v>0).length===q.budget)
  return a.length===q.goal.length&&a.every((v,i)=>q.mode==='chain'?!!v===!!q.goal[i]:v===q.goal[i])
 }
 function clue(q,a) {
  if(q.mode==='sort')return q.toys[a.length]?.paint?'pipSameColor':'pipSameShape'
  if(q.mode==='chain')return a.some((v,i)=>v&&!q.goal[i])?'pipHopLess':'pipHopMore'
  if(q.budget&&!a.includes(0))return a.filter(v=>v>0).length>q.budget?'pipFewer':'pipMore'
  if(q.mode==='share'&&a.some((v,i)=>v>q.goal[i]))return 'pipSwap'
  return q.hint
 }
 // Change just one constraint while leaving the materials familiar.
 // Offer at most one follow-up per puzzle, always with a working demo.
 function followUp(q,layout) {
  if(q.extra)return null
  if(q.mode==='sort'&&q.level===0){
   const toys=q.toys.map(toy=>({...toy,paint:true}))
   return {...q,toys,goal:toys.map(v=>v.color),prompt:'pipSortAgain',hint:'pipSameColor',extra:'By color'}
  }
  if(q.mode==='bridge'&&!q.budget){
   const used=layout.filter(v=>v>0).length
   function fill(n,count){
    if(!count)return n===0?[]:null
    for(const length of q.arg[1]){
     if(length>n)continue
     const tail=fill(n-length,count-1)
     if(tail)return [length,...Array(length-1).fill(-1),...tail]
    }
   }
   for(const budget of [2,3,4]){
    if(budget===used)continue
    const goal=fill(q.goal.length,budget)
    if(goal)return {...q,goal,budget,prompt:'pipRails'+budget,extra:budget+' rails',win:'pipBudgetWin'}
   }
  }
  if(q.mode==='free'&&q.route.exact<=8){
   const {width,height,walls}=q.route
   const open=(x,y)=>x>=0&&x<width&&y>=0&&y<height&&
    ![...walls,...layout].some(([a,b])=>a===x&&b===y)
   const direction=(dx,dy)=>dx>0?'R':dx<0?'L':dy>0?'D':'U'
   const moves=layout.slice(1).map(([x,y],j)=>direction(x-layout[j][0],y-layout[j][1]))
   for(let i=0;i<moves.length;i++){
    const [x,y]=layout[i],[u,v]=layout[i+1]
    for(const sign of [1,-1]){
     const dx=sign*(y-v),dy=sign*(u-x)
     if(!open(x+dx,y+dy)||!open(u+dx,v+dy))continue
     moves.splice(i,1,direction(dx,dy),moves[i],direction(-dx,-dy))
     const exact=moves.length,route={...q.route,exact,sample:moves.join('')}
     return {...q,route,prompt:'pipDetour'+exact,extra:'+2 steps',win:'pipLongerWin'}
    }
   }
  }
  return null
 }
 return {planets,followUp,profile,finish,levels,recommend,puzzle,moves,solved,clue}
})()
if(typeof module!=='undefined')module.exports=Galaxy
