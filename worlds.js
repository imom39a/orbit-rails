// Tiny illustrated worlds for the navigation screen. Unique paint IDs let
// several different planets share a single sky without leaking SVG styles.
const Worlds=(()=>{
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const g=(x,y,angle,body,s=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const path=(d,c,w)=>`<path d="${d}" ${w?`stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"`:`fill="${c}"`}/>`
 const star=(x,y,s)=>g(x,y,8,path('M0-16L5-6 16-4 8 4 10 15 0 10-10 15-8 4-16-4-5-6Z','#ee7622')+path('M0-19L5-9 16-7 8 1 10 12 0 7-10 12-8 1-16-7-5-9Z','#ffdc46')+path('M0-19L0 0-16-7-5-9Z','#fff9ac'),s)
 const blue=['#81fff5','#40ceff','#3975de','#172482']
 const purple=['#ffb9f5','#b387fc','#7748dc','#311065']
 const green=['#fbff94','#92f664','#12c69d','#055280']
 const orange=['#fff791','#ffbd44','#ff7537','#9e245b']
 const pink=['#ffc6d9','#ff7fbb','#dd4299','#652389']
 const palettes={factory:blue,math:green,build:purple,train:orange,bridge:blue,song:pink,share:purple,hop:green,path:orange,sort:blue}
 const stops=colors=>colors.map((col,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${col}"/>`).join('')
 const cube=(x,y,a,text,c1,c2,s=1)=>g(x,y,a,
  rect(-30,-26,64,64,12,'#25146855')+rect(-31,-31,63,64,12,c2)+rect(-31,-34,60,59,11,c1)+
  path('M-25-13V-20Q-25-28-16-28H9','#fff8',4)+
  `<text x="-1" y="13" text-anchor="middle" style="font:600 52px Fredoka,sans-serif;paint-order:stroke;stroke-width:2" stroke="${c2}" fill="#fff">${text}</text>`,s)
 const orb=(x,y,r,col='red')=>circle(x,y,r,'url(#'+col+')')+g(x-r*.38,y-r*.48,-28,'<ellipse rx="'+r*.32+'" ry="'+r*.16+'" fill="white" opacity=".94"/>')
 const rail=(d,w)=>path(d,'#302269',w+6)+path(d,'#c65919',w+2)+path(d,'#ffbd21',w)+path(d,'#ffef86',w*.42)
 const tree=(x,y,a,s)=>g(x,y,a,rect(-3,-15,6,17,3,'#69316d')+path('M-13-10Q-18-10-15-15L-2-47Q0-52 3-47L16-15Q18-10 13-10Z','#007e87')+path('M-14-16L0-47V-18Z','#2cd99d')+path('M-11-29L0-55 11-29Z','#5cf9a6'),s)
 const crystal=(x,y,a,s)=>g(x,y,a,path('M-11 0L-15-32 0-55 14-32 11 0Z','#37bef6')+path('M-15-32L0-55-3-27-11 0Z','#bafcff')+path('M-3-27L14-32 11 0-11 0Z','#5771ef')+path('M-3-27L14-32 11 0Z','#8834be'),s)
 function motif(name){
  switch(name){
   case 'factory':return crystal(52,119,-46,.9)+crystal(249,123,53,1)+
    g(145,93,-6,
     rect(-95,-17,188,69,15,'#4b2989')+rect(-92,-23,182,68,13,'#ff8444')+
     rect(-99,-27,198,15,7,'#ffe461')+rect(-93,25,181,14,6,'#dc4257')+
     rect(-65,-72,61,49,12,'#b8faff')+rect(-59,-66,49,41,8,'#5070cc')+
     orb(-46,-42,14,'gold')+orb(-23,-41,14)+orb(-36,-62,13)+
     rect(-72,-78,76,11,5,'#fff9b8')+rect(-68,-71,7,37,3,'#fff9')+
     rect(30,-57,30,34,5,'#5b46c3')+rect(23,-65,44,13,6,'#ffce20')+
     circle(51,-80,9,'#a5efff')+circle(67,-90,14,'#ecffff')+circle(86,-95,9,'#ecffff')+
     rect(-78,-5,102,30,15,'#2a2264')+orb(-61,10,12)+orb(-30,10,12,'gold')+orb(1,10,12)+
     g(61,10,0,seq(8,i=>g(0,0,i*45,rect(-7,-40,14,20,2,'#fff7ab')))+circle(0,0,32,'#ffef75')+circle(0,0,20,'#ff9525')+circle(0,0,13,'#6130b5'))
    )+star(40,37,.76)+star(267,81,.55)
   case 'math': return tree(62,112,-44,1)+tree(38,139,-67,.7)+tree(230,110,42,1.2)+tree(249,136,58,.81)+
    cube(149,59,6,'2','#ffb520','#e96a20',1.12)+cube(110,107,-12,'1','#418dff','#3341ac',1.07)+cube(183,106,12,'3','#ff635f','#c32c68',1.07)+
    g(56,48,-17,path('M-10 0H10M0-10V10','#ffde42',9))+
    g(231,39,13,path('M-11 0H11','#ff85ab',9))+star(266,82,.72)+star(85,19,.59)
   case 'build':return crystal(58,111,-53,.85)+crystal(75,105,-38,1.2)+crystal(235,106,31,.88)+
    path('M86 149L123 99M178 101L214 151','#552d97',10)+
    rail('M38 90C51 132 117 149 151 147C236 142 216 20 154 20C93 20 93 125 158 135C192 140 234 120 263 84',17)+
    path('M43 90C69 131 120 137 147 137C215 135 212 29 154 29C107 29 101 116 160 126C197 131 233 110 258 80','#81eaff',4)+
    orb(204,58,27)+star(74,47,.92)+star(257,121,.51)
   case 'train':return tree(70,119,-49,1)+tree(223,98,39,.9)+tree(240,117,48,.67)+
    circle(143,19,10,'#aecaff')+circle(158,10,15,'#c3e5ff')+circle(179,4,18,'#edfdff')+
    g(145,75,9,rect(-82,-46,68,74,10,'#3a3381')+rect(-78,-47,60,65,8,'#ff4249')+rect(-67,-36,36,29,6,'#6af0ff')+
    path('M-62-28H-42L-61-14Z','#dfffff')+rect(-87,-53,77,13,6,'#5a4bcd')+rect(-84,-55,71,5,2,'#aaaaff')+
    rect(-25,-24,92,49,10,'#1764c6')+rect(-23,-19,82,12,6,'#45cdff')+rect(23,-43,19,23,6,'#4b3d8c')+rect(16,-50,33,12,4,'#fe6242')+
    rect(46,-29,20,54,5,'#ffcb23')+circle(65,-8,12,'#ff762e')+circle(67,-10,8,'#fff7ba')+
    rect(-85,14,164,13,6,'#cd214a')+path('M62 23L87 44H61Z','#ff4f40')+
    [-53,-4,39].map((x,i)=>circle(x,32,i?18:23,'#2b255b')+circle(x,32,i?12:17,'#88aafb')+circle(x,32,7,'#344893')).join('')+
    path('M-52 34L38 34','#ffeeae',6),1.11)+star(46,45,.67)
   case 'hop':return seq(3,i=>g(75+61*i,85,-23+10*i,rect(-23,-45,55,100,10,'#422492')+rect(-26,-50,51,96,9,['#4074ff','#fa4659','#ffad16'][i])+path('M-19-3H17','#fff7',3)+seq(i+1,j=>circle(0,-24+(2*j-i)*10,6,'white'))+circle(0,23,7,'white')))+star(238,43,1.32)
   case 'song':return seq(5,i=>g(63+43*i,92,-19+i*9,rect(-21,-34-i*6,41,80+i*6,10,'#4e2185')+rect(-21,-40-i*6,40,81+i*6,9,['#339aff','#ff9031','#14e6af'][i%3])+circle(0,-23-i*6,6,'#fffd')))+g(74,25,-12,path('M0 19V-11L38-20V9','#fff4ac',9)+circle(-8,18,12,'#fff4ac')+circle(30,11,12,'#fff4ac'))
   case 'bridge':return path('M66 119V46M234 119V46','#f44f45',15)+path('M35 111L66 46Q150 139 234 46L267 111','#f44f45',7)+path('M33 123H267','#58285a',23)+path('M33 117H267','#ffb22e',13)+rect(105,68,90,32,10,'#ff5666')+rect(144,39,42,43,10,'#fff')+rect(151,44,29,23,6,'#27acf9')+circle(123,96,16,'#30246d')+circle(179,96,16,'#30246d')+circle(123,96,8,'#edeaff')+circle(179,96,8,'#edeaff')+star(202,28,.9)
   case 'share':return [95,205].map(x=>orb(x-20,84,23,'gold')+orb(x+20,84,23,'gold')+orb(x,49,23,'gold')+path(`M${x-49} 85h98q-4 54-49 54t-49-54`,'#5b51df')+rect(x-50,86,100,15,7,'#ffdfff')+circle(x,115,7,'#fff')).join('')+star(148,26,.7)
   case 'sort':return cube(95,94,-12,'','#29ce91','#127499',1.2)+orb(137,47,36,'red')+g(202,84,15,rect(-35,-32,70,76,19,'#f39a1c')+'<ellipse cy="-25" rx="35" ry="17" fill="#ffe963"/>')
   case 'path':return path('M58 130H115V59H179V116H248','#404391',22)+path('M58 130H115V59H179V116H248','#87faff',9)+orb(55,116,25)+star(119,46,1.6)+star(180,103,1.45)+path('M235 109V16','#fff',7)+seq(12,i=>rect(238+i%4*12,15+Math.floor(i/4)*12,12,12,0,(i+Math.floor(i/4))%2?'white':'#322c70'))
  }
 }
 let serial=0
 function planet(name) {
  const prefix='p'+serial+++'-', colors=palettes[name]
  const ring=name==='factory'||name==='math'||name==='train'||name==='build'
  const angle=name==='train'?14:-14
  const arc=(front)=>g(150,154,angle,
   [139,150].map((r,i)=>path(`M-${r} 0A${r} ${r*.29} 0 0 ${front?0:1} ${r} 0`,i?'#fff19d':'#ffc432',i?2:11)).join('')+
   path(`M-139 0A139 40 0 0 ${front?0:1} 139 0`,'#fff3b4',3))
  const sphere=`<defs>
    <radialGradient id="body" cx=".31" cy=".18" r=".84">${stops(colors)}</radialGradient>
    <radialGradient id="red" cx=".3" cy=".2" r=".85">${stops(['#ffb88b','#ff4c35','#f61f49','#931552'])}</radialGradient>
    <radialGradient id="gold" cx=".3" cy=".2" r=".85">${stops(['#ffffcb','#ffe043','#ff9714','#d44d1e'])}</radialGradient>
    <clipPath id="clip"><circle cx="150" cy="149" r="104"/></clipPath></defs>`+
   circle(150,149,106,colors[1])+circle(150,149,104,'url(#body)')+
   '<g clip-path="url(#clip)">'+g(150,150,angle,
   path('M-120 0Q-80 32-48 16T20 16T114-7V-40H-130Z','#fff2')+
   path('M-110 9Q-12 61 115 15V27Q0 77-110 19Z','#201e7026')+
   (['math','hop'].includes(name)?path('M-100-63Q-93-12-51 2T5-8Q18 20 43 12T98-4L110-100H-96Z','#a0f440')+
    path('M-8 68Q6 48 25 63T66 57L62 89L26 103Q-15 93-8 68Z','#36e29b'):'')+
   [[-55,57,16],[17,19,12],[47,62,10],[-16,71,7],[-85,-2,12],[82,15,9],[4,80,4]].map(([x,y,r])=>g(x,y,-x*.42,`<ellipse cy="3" rx="${r}" ry="${r*.62}" fill="#fffa"/><ellipse rx="${r}" ry="${r*.62}" fill="${colors[2]}"/><ellipse rx="${r}" ry="${r*.62}" fill="#30196363"/>`)).join(''))+
   path('M61 104C64 76 125 25 190 58','#fff6',8)+path('M55 162C100 249 213 239 261 123L245 264H28Z','#311d8129')+'</g>'
  const svg=(ring?arc(false):'')+sphere+motif(name)+(ring?arc(true):'')+star(29,197,.6)+star(252,210,.88)
  return '<svg aria-hidden="true" viewBox="-8 -18 316 285">'+svg.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)+'</svg>'
 }
 const mascot=`<svg viewBox="-8 -5 148 151" aria-hidden="true">
 <defs><linearGradient id="bodyP" x2="0" y2="1">${stops(['#fff','#f1f7ff','#c6deff','#8399ea'])}</linearGradient></defs>
 ${g(61,73,-9,rect(-32,16,64,48,22,'url(#bodyP)')+rect(-21,32,42,19,9,'#434ba7')+star(0,42,.55)+
 g(44,32,32,rect(-12,-15,27,41,13,'url(#bodyP)'))+g(-49,20,-23,rect(-11,-22,25,41,12,'url(#bodyP)'))+
 path('M0-30V-57','#a3abea',7)+circle(0,-58,10,'#ffab22')+circle(-2,-61,5,'#fffb95')+rect(-61,-21,122,38,15,'#ff9a20')+
 rect(-53,-40,106,80,32,'url(#bodyP)')+rect(-44,-30,88,57,23,'#716fe4')+rect(-43,-27,86,54,22,'#141944')+
 path('M-32-14Q-25-22-9-21','#63a4ff66',5)+'<g class="eyes">'+[-21,21].map(x=>rect(x-6,-12,12,22,6,'#54f9ff')).join('')+'</g>'+
 path('M-6 11Q0 18 6 11','#69faff',4)+circle(32,11,4,'#ff78af')+circle(-32,11,4,'#ff78af'))}</svg>`
 return {planet,mascot}
})()
