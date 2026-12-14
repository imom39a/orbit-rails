// A challenge is a scratch design. It never owns a Marble Lab save slot.
const Challenges = (() => {
 const goals = {
  four:   ['4 pieces','pipFour','pipCountHint','pipPiecesWin',0],
  chain:  ['6 dominoes','pipChain','pipChainClue','pipChainWin',3],
  loop:   ['1 loop','pipLoop','pipLoopHint','labLoopWin',1],
  air:    ['1 landing','pipAir','pipJumpHint','labJumpWin',2],
  three:  ['3 dominoes','pipThree','pipDomHint','pipChainWin',0],
  six:    ['6 pieces','pipSix','pipCountHint','pipPiecesWin',0],
  down:   ['Ground level','pipDown','pipDownHint','pipGroundWin',5],
  high:   ['2 blocks up','pipUp','pipUpHint','pipHighWin',0],
  turns:  ['3 corners','pipTurns','pipTurnHint','pipTurnsWin',0],
  soft:   ['2-block jump','pipSoft','pipLowHint','labJumpWin',2],
  eight:  ['8 pieces · 2 turns','pipEight','pipTurnHint','pipTurnsWin',0],
  double: ['2 loops','pipDouble','pipLoopHint','pipLoopsWin',0],
  nine:   ['9 dominoes','pipNine','pipDomHint','pipChainWin',0],
  combo:  ['Loop + jump','pipCoaster','pipComboHint','pipCoasterWin',4]
 }
 const decks=[['four','chain','loop','air','three'],['six','down','high','turns','soft'],['eight','double','nine','combo']]
 function options(p,track,L) {
  const all=decks.flat()
  const i=all.indexOf(decks[p.level][p.round%decks[p.level].length])
  const list=all.slice(i).concat(all.slice(0,i))
  if(track?.path.length){
   // If the current experiment has stalled, keep the same toy in view.
   const result=L.simulate(track)
   const problem={labFall:track.path.some(([kind])=>kind==='jump')?'combo':'loop',labGap:'chain',labShort:'air',labFar:result.loops?'combo':'air'}[result.reason]
   if(problem&&onTrack(problem,track,L)){
    list.splice(list.indexOf(problem),1)
    list.unshift(problem)
   }
  }
  if(list[0]===p.last)list.push(list.shift())
  return list
 }
 function starter(id,L) {
  const design=L.fresh(goals[id][4])
  if(id==='air')design.height=1
  if(id==='soft')design.height=4
  if(id==='combo')design.height=4
  if(id==='double'){design.height=6;design.path=[['loop',0]]}
  if(id==='nine')design.path=[['domino',0]]
  if(id==='eight')design.path=[['flat',0],['flat',0]]
  return design
 }
 function meets(id,d,g,s) {
  if(!d.path.length||s.reason!=='labWin')return false
  const n=d.path.length, turns=g.spans.filter(a=>a.end.dir!==a.p.dir).length
  switch(id){
   case 'four': return n===4
   case 'six': return n===6
   case 'eight': return n===8&&turns>=2
   case 'turns': return turns>=3
   case 'chain': return s.tipped===6
   case 'three': return s.tipped===3
   case 'nine': return s.tipped===9
   case 'loop': return s.loops>=1
   case 'double': return s.loops>=2
   case 'combo': return s.loops>=1&&s.takeoff>0
   case 'air': return s.takeoff>0
   case 'soft': return s.takeoff>0&&d.height===2
   case 'down': return g.end.y===0 && d.path.some(([kind])=>kind==='down')
   case 'high': return g.end.y===1 && d.path.some(([kind])=>kind==='up')
  }
  return false
 }
 // Offer a variation on the child's own design only if a trial run proves
 // that it can be solved by changing height/spacing or adding a few rails.
 function onTrack(id,d,L) {
  if(!d.path.length)return false
  const n=({four:4,six:6,eight:8})[id]
  if(n&&d.path.length<n){
   const path=d.path.slice()
   while(path.length<n)path.push(['flat',path.at(-1)[1]])
   const example={...d,path},g=L.plan(example)
   return !g.error&&meets(id,example,g,L.simulate(example))
  }
  const g=L.geometry(d)
  if(meets(id,d,g,L.simulate(d,g)))return false
  for(const height of [2,3,5,6,4,1]){
   const test={...d,height,wide:0}
   if(meets(id,test,g,L.simulate(test)))return true
  }
  return false
 }
 function feedback(task,d,g,s) {
  const {id}=task
  if(meets(id,d,g,s))return goals[id][3]
  const previous=task.previous
  task.previous=s.reason
  task.misses++
  if(s.reason!=='labWin'){
   if(id==='combo'&&['labFall','labFar'].includes(previous)&&['labFall','labFar'].includes(s.reason)&&previous!==s.reason)
    return 'pipBoth'
   if(task.misses>=2){
    if(s.reason==='labGap')return 'pipChainClue'
    if(s.reason==='labFall'&&d.height<5)return 'pipRaise'
    if(id==='air'&&['labShort','labFar'].includes(s.reason))return 'pipNear'
    if(task.misses%2===0)return 'pipSlow'
   }
   return s.reason
  }
  const count=({four:4,six:6,eight:8})[id]
  if(count&&d.path.length!==count)return d.path.length<count?'pipCountOn':'pipShorten'
  if(id==='chain'&&s.tipped<6)return 'pipDomHint'
  return task.misses===1?goals[id][1]:goals[id][2]
 }
 return {goals,options,starter,meets,onTrack,feedback}
})()
if(typeof module!=='undefined')module.exports=Challenges
