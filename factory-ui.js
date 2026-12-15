// Independent controller for the factory. The game loop supplies elapsed time
// and audio. Only committed designs and job history go into the save.
function createFactoryUI({book,save,home,muted,toggle,musicOn,toggleMusic,$,wasPressed,voice,sound,graphics}){
 const F=Factory,root=$('factory'),names=['Sky','Sunny','Sprout']
 const icons={
  home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
  jobs:'M12 2l3.1 6.4 7 1-5 5 1.2 7L12 18l-6.3 3.4 1.2-7-5-5 7-1Z',
  tools:'M14 6a5 5 0 0 0-5.9 6l-5.4 5.3a2.8 2.8 0 0 0 4 4l5.3-5.4a6.3 6.3 0 0 0 8-7.7l-4 4-3.7-3.8 3.8-3.8Z',
  music:'M9 18V5l11-2v13M9 9l11-2M9 18a3.3 2.7 0 1 1-6.6 0 3.3 2.7 0 1 1 6.6 0M20 16a3.3 2.7 0 1 1-6.6 0 3.3 2.7 0 1 1 6.6 0',
  undo:'M9 4 2 11l7 7M3 11h10q8 0 8 9',
  cut:'M3 14 14 3q1-1 2 0l5 5q1 1 0 2L10 21H8l-5-5q-1-1 0-2M8 9l7 7M10 21h11',
  clear:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4',
  watch:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  plus:'M12 4v16M4 12h16',minus:'M4 12h16',close:'M5 5l14 14M5 19 19 5',
  arrow:'M3 12h17m-7-7 7 7-7 7',check:'M3 12l6 6L21 5',fork:'M12 21v-7L4 6m8 8 8-8M4 12V5h7M20 12V5h-7',
  stop:'M5 5h14v14H5Z',back:'M21 12H3m8-8-8 8 8 8'
 }
 function icon(name){
  const use=name==='play'||name==='sound'
  return '<svg aria-hidden="true" viewBox="0 0 24 24">'+(use?'<use href="#'+name+'"/>':
   '<path d="'+icons[name]+'" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="'+(['stop','jobs'].includes(name)?'currentColor':'none')+'"/>')+'</svg>'
 }
 const button=(id,i,label,show=false)=>'<button id="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(i)+(show?'<span>'+label+'</span>':'')+'</button>'
 const dot=(c,cls='')=>'<i class="fDot '+c+' '+cls+'"></i>'
 const arrow=dir=>'<i class="fArrow '+dir+'">'+icon('arrow')+'</i>'
 root.innerHTML=`
  <div class="fBar">
   ${button('fHome','home','Home')}
   <div class="fTitle"><small>Marble Factory</small><strong id="fName"></strong></div>
   <div class="fSpace"></div>
   ${button('fJobs','jobs','Jobs',true)}
   ${button('fFree','tools','My factory',true)}
   ${button('fAudio','sound','Sound')}${button('fMusic','music','Music')}
  </div>
  <div id="fStage"><div id="fGrid"></div><div id="fCounts"></div></div>
  <div class="fTools">
   ${button('fUndo','undo','Undo')}${button('fCut','cut','Erase',true)}${button('fClear','clear','Clear')}
   <button id="fFeed"></button><span id="fCost"></span>
   ${button('fHint','hint','Hint',true)}${button('fWatch','watch','Show me',true)}
  </div>
  <div class="fDock">
   <button id="fPip" aria-label="Listen to Pip">${Worlds.mascot}<span>${icon('sound')}</span></button>
   <div id="fSpeech" aria-live="polite"></div>
   <div class="fSpace"></div>
   <div class="fActions">
    <button id="fOne" aria-label="Send one marble">${dot('g')}<span>One</span></button>
    <button id="fRun"></button><button id="fNext">Next ${icon('arrow')}</button>
    <button id="fReturn">${icon('back')} My track</button>
   </div>
  </div>
  <div id="fShade" hidden><section role="dialog" aria-modal="true" aria-labelledby="fPanelTitle">
   <div class="bar"><h1 id="fPanelTitle"></h1>${button('fClose','close','Close')}</div>
   <div id="fPanel"></div>
  </section></div>`
 const view=createFactoryView($('fStage'),graphics),grid=$('fGrid'),panel=$('fPanel')
 const cards=F.jobs.filter(j=>!j.free)
 const tiles=Array.from({length:F.cols*F.rows},(_,n)=>{
  const el=document.createElement('button')
  el.className='fCell';el.dataset.cell=n
  el.onclick=e=>{if(e.detail===0)tap(n)}
  grid.append(el)
  return el
 })
 let job,plan,undo=[],selected,erasing=false,drag=null,clip,lesson=false,active=false
 let round=0,batch,sent=0,motion=null,arrived=[],visits={},complete=false,done=false
 let bubbles=[],panelFocus,restoreFocus,viewport
 const isHouse=n=>F.ports(job).includes(n)
 const prompt=()=>'mill'+job.id[0].toUpperCase()+job.id.slice(1)
 function say(key,play=true){
  clip=key;$('fSpeech').textContent=FactoryLines[key]
  if(play)voice(key)
 }
 function audioButtons(){
  $('fAudio').classList.toggle('off',muted())
  $('fMusic').classList.toggle('off',!musicOn())
 }
 function dots(feed){return [...feed].map(c=>dot(c)).join('')}
 function controls(){
  const running=!!motion,free=job.free
  $('fOne').firstElementChild.className='fDot '+(batch.feed[sent]||batch.feed[0])
  $('fName').textContent=job.title
  $('fJobs').lastElementChild.textContent='Jobs '+book.done.length+'/'+cards.length
  $('fFree').classList.toggle('chosen',!!free)
  $('fFree').setAttribute('aria-pressed',String(!!free))
  $('fCut').classList.toggle('chosen',erasing)
  $('fCut').setAttribute('aria-pressed',String(erasing))
  $('fUndo').disabled=running||!undo.length
  $('fClear').disabled=$('fCut').disabled=running||!F.length(plan)
  $('fHint').disabled=$('fWatch').disabled=running
  $('fWatch').hidden=!!free
  $('fOne').disabled=running
  $('fOne').hidden=complete&&!free
  $('fRun').innerHTML=running?icon('stop')+'Stop':icon('play')+(done?'Again':'Run')
  $('fRun').classList.toggle('stopping',running)
  $('fNext').hidden=!complete||!!free
  $('fReturn').hidden=!lesson
  root.classList.toggle('fLesson',lesson)
  root.classList.toggle('fMoving',running)
  $('fFeed').disabled=running||!free
  $('fFeed').setAttribute('aria-label',free?'Change marbles':batch.feed.length+' marbles')
  $('fFeed').innerHTML=(free?icon('plus'):'')+'<b>'+batch.feed.length+'</b>'+dots(batch.feed)
  $('fFeed').classList.toggle('long',batch.feed.length>7)
  $('fCost').hidden=!job.limit&&!job.batches
  if(job.limit)$('fCost').textContent=F.length(plan)+' / '+job.limit+' rails'
  if(job.batches)$('fCost').textContent='Load '+(round+1)+' / '+job.batches.length
  if(done&&job.batches&&!batch.issue&&!complete)$('fRun').innerHTML=icon('play')+'Run'
  $('fCost').classList.toggle('over',!!job.limit&&F.length(plan)>job.limit)
  audioButtons();feedUpdate()
 }
 function feedUpdate(){
  for(const [i,el] of Array.from($('fFeed').querySelectorAll('.fDot')).entries()){
   el.classList.toggle('sent',i<sent)
  }
 }
 function count(i){
  const el=bubbles[i],bin=arrived[i],target=job.want[i],n=bin.length
  const match=!job.colors||bin.every(c=>c==='bg'[i])
  const ok=job.free?!!n:target===n&&match
  el.classList.toggle('full',ok)
  el.classList.toggle('wrong',!match||!job.free&&n>target)
  el.innerHTML='<span>'+(job.colors?dot('bg'[i]):'')+n+(job.free?'':' / '+target)+(ok?icon('check'):'')+'</span>'+
   '<div>'+bin.map(c=>dot(c)).join('')+Array.from({length:Math.max(0,target-n)},()=>dot('empty')).join('')+'</div>'
  el.setAttribute('aria-label',names[i]+' received '+n+(job.free?'':' of '+target))
  view.delivery(i,ok,bin)
 }
 function counts(){
  $('fCounts').replaceChildren()
  bubbles=F.ports(job).map((_,i)=>{
   const el=document.createElement('div')
   el.className='fBin bin'+i
   $('fCounts').append(el);return el
  })
  bubbles.forEach((_,i)=>count(i))
  if(book.done.includes(job.id)&&!sent&&!lesson)view.lightAll(true)
 }
 function resetBatch(){
  motion=null;done=complete=false;sent=0;visits={}
  arrived=job.want.map(()=>[])
  batch=F.batch(plan,job,round)
  view.balls(batch.runs)
 }
 function aim(n){
  const options=F.neighbors(n).filter(a=>F.canAdd(plan,job,a,n))
  if(options.includes(selected))return selected
  return options.find(a=>!F.next(plan,a).length)??options[0]
 }
 function gate(n){
  const outs=F.next(plan,n),rule=plan.rules[n]
  const k=visits[n]||0
  const upcoming=batch.runs.filter(r=>r.path.includes(n))[k]
  const index=F.choose(rule,upcoming?.color||batch.feed[0],k)
  tiles[n].innerHTML='<span class="fGate">'+arrow(view.vector(n,outs[index]))+
   '<small>'+(rule.length>1&&isNaN(Number(rule))?dot(rule[0]):icon('fork'))+'</small></span>'
 }
 function markers(){
  const idle=n=>F.has(plan,n)&&!F.next(plan,n).length&&!isHouse(n)
  const nextFork=selected===null&&!tiles.some((_,i)=>idle(i))&&!F.connected(plan,job)&&
   !job.free&&[17,18,16].find(n=>F.canAdd(plan,job,n,n+7))
  const first=job.id==='wake'&&F.has(plan,32)&&!F.has(plan,33)&&!F.has(plan,34)
  tiles.forEach((el,n)=>{
   const occupied=F.has(plan,n),outs=F.next(plan,n),bin=F.ports(job).indexOf(n)
   const a=occupied?undefined:aim(n)
   const canBuild=a!==undefined&&(a===selected||!F.next(plan,a).length)
   const branch=nextFork!==false&&nextFork!==undefined&&n===nextFork+7
   const plus=branch||canBuild&&(!first||n===33||selected!==null)
   el.className='fCell'+(occupied?' rail':'')+(n===selected?' selected':'')
   el.innerHTML=''
   let label
   if(erasing&&occupied&&n!==F.inlet){
    el.innerHTML='<span class="fMinus">'+icon('minus')+'</span>';label='Erase'
   }else if(outs.length===2){
    gate(n);label='Change switch'
   }else if(plus&&!erasing){
    el.innerHTML='<span class="fPlus">'+icon('plus')+'</span>';label='Add rail'
    if(branch||first&&n===33||batch.lost.includes(a)&&done)el.classList.add('guide')
   }else if(n===F.inlet)label='Marble machine'
   else if(bin>=0)label=names[bin]
   else label=occupied?'Select rail':'Build rail'
   if(done&&batch.lost.includes(n))el.classList.add('fallen')
   el.setAttribute('aria-label',label+' '+n)
  })
 }
 function position(){
  tiles.forEach((el,n)=>view.place(el,n))
  bubbles.forEach((el,i)=>view.place(el,F.ports(job)[i],view.vertical()?1.12:1.27))
  root.classList.toggle('fVertical',view.vertical())
  viewport=[innerWidth,innerHeight].join()
 }
 function draw(){
  view.setBoard(job,plan)
  view.power(book.done.length)
  resetBatch();counts();controls();markers();position()
 }
 function load(j,previous){
  closePanel()
  lesson=erasing=false;undo=[];drag=null;round=0;selected=null
  $('fHint').classList.remove('guide')
  job=j;book.id=j.id
  plan=book.plans[j.id]??=F.start(j,previous)
  save();draw()
  if(j.id==='wake'&&F.connected(plan,j))say('millConnected')
  else if(j.id==='wake'&&!F.has(plan,32))say('millDraw')
  else say(prompt())
 }
 function commit(p,message){
  if(p===plan||motion||lesson)return
  if(!drag?.recorded){
   undo.push(plan)
   if(undo.length>60)undo.shift()
   if(drag)drag.recorded=true
  }
  plan=book.plans[job.id]=p
  round=0;save();draw()
  if(message)say(message)
  else if(F.connected(plan,job)&&!job.free)say('millConnected')
  else say(prompt(),false)
 }
 function undoLast(){
  if(!undo.length||motion||lesson)return
  plan=book.plans[job.id]=undo.pop()
  round=0;selected=null;erasing=false;save();draw();say(prompt(),false)
 }
 function extend(a,b,auto){
  let next=F.add(plan,job,a,b)
  if(plan===next)return false
  // Tap-to-snap across the last square. Dragging can pass by a home.
  if(auto&&isHouse(b+1)&&b%7===5)next=F.add(next,job,b,b+1)
  selected=null
  commit(next)
  sound(440+(F.length(plan)%8)*40,.13,'sine',680,.12)
  return true
 }
 function tap(n){
  if(motion||lesson||!$('fShade').hidden)return
  if(erasing){
   erasing=false;selected=null;commit(F.cut(plan,n));markers();controls();return
  }
  if(!F.has(plan,n)){
   const a=aim(n)
   if(a!==undefined)extend(a,n,true)
   else say('millDraw')
  }else if(F.next(plan,n).length===2)editSwitch(n)
  else if(isHouse(n))say(prompt())
  else{
   selected=selected===n?null:n;markers()
   if(F.next(plan,n).length)say('millBranch')
  }
 }
 grid.onpointerdown=e=>{
  const el=e.target.closest('[data-cell]')
  if(!el||motion||lesson||drag||e.button!==0)return
  grid.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,from:+el.dataset.cell,x:e.clientX,y:e.clientY}
 }
 function stroke(e){
  if(e.pointerId!==drag?.id||erasing)return
  const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]')
  if(!cell)return
  const n=+cell.dataset.cell
  if(n===drag.from||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
  if(!drag.moved&&!F.has(plan,drag.from)){
   const a=aim(drag.from)
   if(a===undefined||!extend(a,drag.from,false))return
  }
  drag.moved=true
  // Fill skipped cells on straight strokes, without cutting diagonal corners.
  const a=drag.from,dx=n%7-a%7,dy=Math.floor(n/7)-Math.floor(a/7)
  if(dx&&dy)return
  const step=Math.sign(dx)||Math.sign(dy)*7
  for(let i=a;i!==n;i+=step){
   if(!F.next(plan,i).includes(i+step)&&!extend(i,i+step,false))break
   drag.from=i+step
  }
 }
 grid.onpointermove=stroke
 grid.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  stroke(e)
  const {moved,from}=drag;drag=null
  if(!moved)tap(from)
  else if(isHouse(from+1)&&from%7===5&&!F.has(plan,from+1)&&!F.next(plan,from).length){
   drag={recorded:true};extend(from,from+1,false);drag=null
  }
 }
 grid.onlostpointercapture=grid.onpointercancel=()=>{drag=null}

 function closePanel(){
  panelFocus=null
  $('fShade').hidden=true
  for(const el of root.children)el.inert=false
  if(restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true})
  restoreFocus=null
 }
 function openPanel(title,line){
  if(!panelFocus)restoreFocus=document.activeElement
  panelFocus=title
  $('fPanelTitle').textContent=title
  panel.replaceChildren()
  for(const el of root.children)el.inert=el.id!=='fShade'
  $('fShade').hidden=false
  $('fClose').focus({preventScroll:true})
  voice(line)
 }
 function action(el,label,body,fn,cls=''){
  const b=document.createElement('button')
  b.setAttribute('aria-label',label);b.innerHTML=body;b.className=cls
  b.onclick=fn;el.append(b)
  return b
 }
 function jobs(){
  openPanel('Factory jobs','millMap')
  const list=document.createElement('div')
  list.className='fJobs';panel.append(list)
  for(const [i,j] of cards.entries()){
   const clear=book.done.includes(j.id)
   const row=j.want.map((n,k)=>'<span class="fNeed bin'+k+'">'+n+'</span>').join('')
   const badge='<b>'+(clear?icon('jobs'):i+1)+'</b>'
   action(list,j.title,badge+'<strong>'+j.title+'</strong><div>'+row+'</div>',()=>load(j),
    (clear?'earned ':'')+(job===j?'chosen':''))
  }
  action(panel,'My factory',icon('tools')+' My factory',()=>load(F.jobFor('free')),'fWide')
 }
 function editSwitch(n){
  const outs=F.next(plan,n)
  openPanel('Set the switch','millFork')
  const slots=outs.map(o=>arrow(view.vector(n,o)))
  let sequence=plan.rules[n]
  if(isNaN(Number(sequence)))sequence='01'
  const list=document.createElement('div')
  list.className='fRules';panel.append(list)
  function apply(rule,key){
   closePanel();selected=null
   commit(F.switchTo(plan,n,rule),key)
  }
  for(const [rule,label,key] of [
   ['0','This way','millFirst'],['1','That way','millOther'],['01','Take turns','millTurns'],
   ['001','Two & one','millTwo'],['blue','By color','millByColor'],['gold','Swap colors','millSwap']]){
   const graphic=rule==='blue'||rule==='gold'?dot(rule[0])+slots[0]+dot(rule==='blue'?'g':'b')+slots[1]:
    [...rule].map(i=>slots[i]).join('')
   action(list,label,'<div>'+graphic+'</div>'+label,()=>apply(rule,key),plan.rules[n]===rule?'chosen':'')
  }
  const pad=document.createElement('div')
  pad.className='fProgram';panel.append(pad)
  function render(){
   pad.innerHTML='<small>Tap arrows to make a pattern</small>'
   const strip=document.createElement('div');pad.append(strip)
   action(strip,'Remove arrow',icon('minus'),()=>{sequence=sequence.slice(0,-1);render()}).disabled=sequence.length===1
   ;[...sequence].forEach((v,i)=>action(strip,'Flip arrow '+(i+1),slots[v],()=>{
    sequence=sequence.slice(0,i)+(v==='0'?'1':'0')+sequence.slice(i+1)
    render();sound(510,.12,'sine')
   }))
   action(strip,'Add arrow',icon('plus'),()=>{sequence+='0';render()}).disabled=sequence.length===12
   action(pad,'Use pattern',icon('check')+' Use pattern',()=>apply(sequence,'millProgram'),'fAccept')
  }
  render()
 }
 function editFeed(){
  openPanel('My marbles','millFeed')
  let feed=plan.feed
  function render(){
   panel.innerHTML='<div class="fMix"></div>'
   const strip=panel.firstChild
   ;[...feed].forEach((c,i)=>action(strip,'Change marble '+(i+1),dot(c),()=>{
    feed=feed.slice(0,i)+(c==='b'?'g':'b')+feed.slice(i+1)
    sound(640,.11,'sine');render()
   }))
   const controls=document.createElement('div')
   controls.className='fQuantity';panel.append(controls)
   action(controls,'Remove marble',icon('minus'),()=>{feed=feed.slice(0,-1);render()}).disabled=feed.length===1
   controls.append(String(feed.length))
   action(controls,'Add marble',icon('plus'),()=>{feed+=feed.at(-1)==='g'?'b':'g';render()}).disabled=feed.length===12
   action(panel,'Use marbles',icon('check')+' Use marbles',()=>{
    closePanel();commit({...plan,feed},'millFree')
   },'fAccept')
  }
  render()
 }
 // Stepping and continuous running use the very same precomputed journeys.
 // Gates advance on arrival at the junction, never when a ball leaves the feed.
 function send(one=false){
  if(lesson||panelFocus)return
  if(motion){resetBatch();counts();controls();markers();say(prompt(),false);return}
  if(done){
   if(job.batches&&!complete&&!batch.issue)round++
   else round=0
   resetBatch();counts();markers()
  }
  if(!F.length(plan)){say('millDraw');return}
  drag=null;erasing=false;selected=null;markers()
  const list=batch.runs.slice(sent,one?sent+1:undefined)
  motion={time:0,list:list.map((run,j)=>({run,start:j*2.16,index:0,launched:false,ended:false}))}
  controls()
  sound(325,.23,'sine',640)
 }
 function tick(dt){
  motion.time+=dt*3.06
  for(const item of motion.list){
   const r=item.run,t=motion.time-item.start
   if(item.ended||t<0)continue
   if(!item.launched){item.launched=true;sent++;feedUpdate();sound(325,.13,'sine',480,.07)}
   while(item.index<r.path.length&&t>=item.index){
    const n=r.path[item.index++]
    if(F.next(plan,n).length===2){
     visits[n]=(visits[n]||0)+1;gate(n)
     sound(510,.11,'triangle',745,.08)
    }
   }
   view.roll(r.i,r.path,t,r.bin<0)
   if(t>=r.path.length-.38){
    item.ended=true
    if(r.bin>=0){
     arrived[r.bin].push(r.color);count(r.bin)
     sound([523,659,784][r.bin],.32,'sine',undefined,.16)
    }else{
     sound(310,.32,'sine',129,.09)
     tiles[r.path.at(-1)].classList.add('fallen')
    }
   }
  }
  if(!motion.list.every(m=>m.ended))return
  motion=null
  if(sent===batch.runs.length)finish()
  else {controls();say('millStep',sent===1)}
 }
 function finish(){
  done=true
  if(lesson){controls();say('millWatch',false);return}
  if(batch.issue){
   book.tries[job.id]=(book.tries[job.id]||0)+1
   const problem=batch.issue==='millWrong'&&!F.forks(plan).length?'millBranch':batch.issue
   say(book.tries[job.id]%2===0?F.hint(plan,job):problem)
   if(book.tries[job.id]>=2)$('fHint').classList.add('guide')
   markers()
  }else if(job.batches&&round<job.batches.length-1){
   say('millAgain')
  }else{
   complete=true
   if(!job.free&&!book.done.includes(job.id))book.done.push(job.id)
   view.power(book.done.length);view.celebrate();say(prompt()+'Win')
   sound(880,.5,'triangle',1050,.1)
  }
  save();controls()
 }
 function preview(){
  if(job.free||motion)return
  plan=F.example(job);round=0;erasing=false;selected=null
  draw();send();lesson=true;controls();say('millWatch')
 }
 function back(){
  lesson=false;round=0;plan=book.plans[job.id]
  draw();say('millBack')
 }
 function nextJob(){
  const n=cards.indexOf(job)
  const next=cards.slice(n+1).concat(cards.slice(0,n)).find(j=>!book.done.includes(j.id))
  if(next)load(next,cards[n+1]===next?plan:null)
  else {load(F.jobFor('free'));say('millAll')}
 }
 $('fPip').onclick=()=>voice(clip)
 $('fHome').onclick=home
 $('fClose').onclick=closePanel
 $('fShade').onclick=e=>{if(e.target===$('fShade'))closePanel()}
 $('fAudio').onclick=()=>{toggle();audioButtons();if(!muted())voice(clip)}
 $('fMusic').onclick=()=>{toggleMusic();audioButtons()}
 $('fRun').onclick=()=>send()
 $('fOne').onclick=()=>send(true)
 $('fFeed').onclick=editFeed
 $('fJobs').onclick=jobs
 $('fFree').onclick=()=>job.free?jobs():load(F.jobFor('free'))
 $('fUndo').onclick=undoLast
 $('fCut').onclick=()=>{
  erasing=!erasing;selected=null;markers();controls();say(erasing?'millCut':prompt(),erasing)
 }
 $('fClear').onclick=()=>{
  selected=null;erasing=false
  commit({...F.blank(job),feed:plan.feed},'millFresh')
 }
 $('fNext').onclick=nextJob
 $('fHint').onclick=()=>say(F.hint(plan,job))
 $('fWatch').onclick=preview
 $('fReturn').onclick=back
 function enter(){
  active=true;load(F.jobFor(book.id))
 }
 function leave(){
  active=false;drag=null;motion=null
  closePanel()
  graphics.renderer.shadowMap.needsUpdate=true
 }
 function reflow(){
  if(!active)return
  const before=view.vertical()
  if(!view.layout())return
  position();markers()
  if(view.vertical()!==before){
   view.power(book.done.length)
   bubbles.forEach((_,i)=>count(i))
   // Directions in the switch picker refer to the orientation on screen.
   if(panelFocus==='Set the switch')closePanel()
  }
 }
 new ResizeObserver(reflow).observe($('fStage'))
 function frame(dt){
  if(wasPressed('pause')){
   if(panelFocus)closePanel()
   else if(lesson)back()
   else home()
   return
  }
  if(wasPressed('mute')){audioButtons();if(muted())voice(clip)}
  if(!panelFocus){
   if(wasPressed('action'))send()
   if(wasPressed('undo'))undoLast()
   if(motion)tick(dt)
  }
  if(viewport!==[innerWidth,innerHeight].join())reflow()
  view.draw(panelFocus?0:dt,!!motion)
 }
 return {enter,leave,frame}
}
