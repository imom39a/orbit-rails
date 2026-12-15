// Navigation is a separate screen, so no hidden board can take a tap or run
// a simulation while an explorer is looking for their next activity.
function createAtlas({math,start,play,listen,mute,music,pickLesson,pickTrail,archive,trails,back}) {
 const sky=document.getElementById('sky')
 const icon=(name)=>'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+({
  play:'<use href="#play"/>', sound:'<use href="#sound"/>',
  music:'<path d="M8 5L21 2V17A4 3 0 1 1 18 14V7L11 9V19A4 3 0 1 1 8 16Z"/>',
  back:'<path d="M11 4L3 12L11 20M4 12H21" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  book:'<path d="M1 4Q6 2 11 5V21Q6 18 1 20ZM23 4Q18 2 13 5V21Q18 18 23 20Z"/>',
  medal:'<path d="M12 1L15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z" fill="#ffde39" stroke="#ffad23"/>',
  dice:'<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M7 7h.1M12 12h.1M17 17h.1M7 17h.1M17 7h.1" stroke="#ffca48" stroke-width="3.4" stroke-linecap="round"/>'
 })[name]+'</svg>'
 const logo=`<svg class="wordmark" viewBox="0 0 590 170" aria-label="Orbit Rails" role="img">
 <defs><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff794"/><stop offset=".6" stop-color="#ffdc41"/><stop offset="1" stop-color="#ffa01f"/></linearGradient>
 <linearGradient id="ice" x2="0" y2="1"><stop stop-color="white"/><stop offset=".58" stop-color="#fff"/><stop offset="1" stop-color="#8ae8ff"/></linearGradient>
 <g id="logoText" font-family="Fredoka,sans-serif" font-size="115" font-weight="600" letter-spacing="-3" transform="rotate(-5 290 80)" stroke-linejoin="round" paint-order="stroke">
 <text x="292" y="113" text-anchor="end" fill="url(#ice)">Orbit</text><text x="312" y="113" fill="url(#sun)">Rails</text></g></defs>
 <use href="#logoText" y="10" stroke="#0c113a" stroke-width="20"/>
 <use href="#logoText" y="7" stroke="#5842b9" stroke-width="13"/>
 <use href="#logoText" stroke="#15124e" stroke-width="12"/>
 <path d="M78 148Q197 174 419 127Q521 105 556 79Q546 101 427 134Q249 180 78 148Z" fill="#62deff"/>
 <path d="M61 46L66 60 79 65 66 69 61 84 56 69 42 65 56 60Z M524 7L527 17 537 20 527 23 524 33 520 23 510 20 520 17Z" fill="#ffec78"/>
 <circle cx="479" cy="115" r="13" fill="#e62f55"/><circle cx="478" cy="112" r="10" fill="#ff644d"/><circle cx="475" cy="109" r="4" fill="#fffbd2"/></svg>`
 const stars=Array.from({length:96},(_,i)=>`<i style="left:${(i*41.842)%100}%;top:${(i*i*13.89+3)%100}%;animation-delay:-${i%7}s"></i>`).join('')
 const ribbon='<svg class="ribbon" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-70 190C216 425 330 32 600 94S995 350 1260 105" stroke="#87d5ff88" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 13"/></svg>'
 const button=(id,title,inside,cls='')=>`<button data-action="${id}" class="${cls}" aria-label="${title}">${inside}</button>`
 const destination=(id,name,sub='',p)=>button(id,name,
  `<span class="planet">${Worlds.planet(id)}</span><strong>${name}${p?'':icon('play')}</strong>`+
  (p?`<small>${sub}</small><span class="steps" aria-label="${Galaxy.levels[p.level]}">${[0,1,2].map(i=>i<=p.level?'●':'○').join(' ')}</span>`:''),'destination '+id)
 function render(page,info) {
  const {count,muted,musicOn,book,resume,done,trips}=info
  const isHome=page==='home',isMath=page==='math'
  let body='',actions={}
  const title={math:'Math Galaxy',archive:'All lessons',trails:'Rail Trails'}[page]
  const pip=button('listen','Listen to Pip',Worlds.mascot+'<span>'+icon('sound')+'</span>','spacePip')
  if(isHome){
   body=logo+ribbon+'<div class="destinations">'+destination('factory','Marble Factory')+destination('build','Marble Lab')+destination('math','Math Galaxy')+destination('train','Rail Trails')+'</div>'+
    '<div class="dock">'+pip+button('start',resume?'Continue':'Play with Pip',icon('play')+'<span>'+(resume?'Continue<small>'+resume+'</small>':'Play with Pip')+'</span>','sunButton')+'</div>'
   actions={factory:()=>play('factory'),build:()=>play('build'),train:trails,math}
  }else if(isMath){
   const tiles=Object.entries(Galaxy.planets).map(([key,[name,sub]])=>{
    actions[key]=()=>play(key)
    return destination(key,name,sub,Galaxy.profile(book,key))
   })
   body='<div class="destinations">'+tiles.join('')+'</div><div class="dock">'+pip+
    button('mix','Pip’s pick',icon('dice')+'Pip’s pick','sunButton')+button('library','All lessons',icon('book')+'All lessons','library')+'</div>'
   actions.library=archive;actions.mix=()=>play('mix')
  }else if(page==='archive'){
   body='<div class="libraryList">'+worlds.map(([world,color,desc],w)=>{
    const ids=info.worlds[w]
    return '<article style="--tint:'+color+'"><h2>'+world+'</h2><p>'+desc+'</p>'+
     ids.map(i=>{
      actions['l'+i]=()=>pickLesson(i)
      return button('l'+i,missions[i][1],(done.includes(i)?'✓':icon('play'))+missions[i][1],done.includes(i)?'finished':'')
     }).join('')+'</article>'
   }).join('')+'</div>'
  }else{
   body='<div class="routes">'+routes.map((r,i)=>{
    actions['r'+i]=()=>pickTrail(i)
    const rock=(x,y)=>r.walls?.some(([a,b])=>a===x&&b===y)
    const svg='<svg aria-hidden="true" viewBox="-6 -6 108 60">'+Array.from({length:r.height||5},(_,y)=>Array.from({length:r.width||7},(_,x)=>{
     const on=p=>p[0]===x&&p[1]===y,star=r.stars.some(on)
     const color=on(r.start)?'#ff5049':star?'#ffdb30':on(r.end)?'#fff':rock(x,y)?'#101335':'#7077cb'
     return `<circle cx="${96*x/((r.width||7)-1)}" cy="${48*y/((r.height||5)-1)}" r="${on(r.start)||on(r.end)||star?5:rock(x,y)?5:2.2}" fill="${color}"/>`
    }).join('')).join('')+'</svg>'
    return button('r'+i,r.title,svg+'<span>'+(trips.includes(i)?'✓ ':'')+r.title+'</span>')
   }).join('')+'</div>'
  }
  const controls=button('music','Music',icon('music'),musicOn?'':'off')+button('sound','Sound',icon('sound'),muted?'off':'')
  const left=isHome?'<span class="points">'+icon('medal')+count+'</span>':button('back','Back',icon('back'))
  sky.className=page
  sky.innerHTML='<div class="stars">'+stars+'</div><div class="rim"></div><div class="spacebar">'+left+
   (title?'<h1>'+title+'</h1>':'')+'<div>'+controls+'</div></div>'+body
  const handlers={back,start,listen,sound:mute,music,...actions}
  for(const el of sky.querySelectorAll('button'))el.onclick=handlers[el.dataset.action]
  sky.hidden=false
  sky.scrollTop=0
 }
 return render
}
