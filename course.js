// Each expedition describes a toy, its starting state and the actions Pip models.
const worlds = [
 ['Sprout Moon','#74e26e','Counting & order'],
 ['Sunset Station','#ff9255','Adding & taking away'],
 ['Prism Peaks','#be89ff','Patterns & symmetry'],
 ['Gear Galaxy','#56dcff','Length & measurement'],
 ['Crystal Caves','#54e9bc','Comparing & grouping'],
 ['Luna Lagoon','#859aff','Sharing & fractions'],
 ['Vector Valley','#ffc356','Shapes & directions'],
 ['Orbit City','#ff86ba','Time, money & place value'],
 ['Eclipse Reef','#a88cff','Logic & problem solving']
]
const missions = [
 // mode, name, configuration, invitation, demonstration, discovery
 ['chain','First launch','___','Tap the three glowing spots to build a domino chain.','One domino goes on each spot. Count along with me.','One, two, three! Three dominoes make one chain.'],
 ['chain','One more','1111_','Add one domino to the four that are standing.','Start at four. One more takes us to the next number.','Four and one more make five.'],
 ['chain','Fill the gaps','1_1_1_','Fill every gap so the dominoes can reach the rocket.','Count every domino, even the ones that were already here.','Three were standing. Three more make six.'],
 ['chain','Countdown','________','Build eight dominoes. Start at the rocket and go backwards.','The last spot is eight. Now watch the numbers count down.','Eight is still eight, even when we count backwards!'],
 ['chain','Zero gravity','11111','Clear the runway. Tap each domino to take it away.','Start with five. Each tap takes one away.','Zero means none are left. Now the marble can roll straight through!'],
 ['chain','Two join three','111__','Add two orange dominoes to the three blue ones.','Keep the first three. Count on, four, five.','Three plus two makes five.'],
 ['chain','Seven on deck','1111___','Extend this chain of four until it reaches seven.','Count how many empty places there are after four.','Four plus three makes seven.'],
 ['chain','Shorten the runway','111111','Keep four dominoes. Remove the last two.','Taking away makes a group smaller. Start at six and count back.','Six minus two leaves four.'],
 ['chain','Make ten','111111____','Build a chain of ten from these six.','Find the missing part. Count the empty spots from six up to ten.','Six and four are partners that make ten.'],
 ['chain','Middle link','11___111','Connect the two ends to make eight.','Two on the left and three on the right make five. Build the missing middle.','Five plus three makes eight, wherever the three go.'],
 ['paint','Day and night','121212','Build the rest of the blue, orange pattern.','Two colors take turns. Copy the first pair over and over.','Blue, orange. The same pair repeats three times.'],
 ['paint','Twin suns','112112112','Continue two blues, then one orange.','Look for the little group that repeats. Here it has three dominoes.','Three copies of three make nine.'],
 ['paint','Rainbow signal','123123123','Repeat the three colors to send a signal.','Copy blue, orange, green, in that order.','When we know the repeating part, we can predict what comes next.'],
 ['paint','Mirror lake','123321','Make the right side a mirror of the left.','Start in the middle. Match the two nearest colors, then move out.','Each pair is the same distance from the middle. That is symmetry!'],
 ['paint','Secret reflection','21311312','Reflect the four colors across the middle.','Read the first four backwards to build their reflection.','A reflection flips the order.'],
 ['bridge','Little bridges',[4,[1]],'Cover the gap with short rails.','Each short rail covers one space. Join them end to end.','Four equal spaces give us a length of four.'],
 ['bridge','Double tracks',[6,[2]],'Use double rails to cross six spaces.','Each rail is two spaces long. Count by twos.','Two, four, six! Three doubles reach six.'],
 ['bridge','Mix and match',[5,[3,2]],'Use both rail sizes to reach the other side.','Fit a long rail and a shorter one together. Leave no gaps.','Three and two make five. Two and three work too!'],
 ['bridge','Long jump',[8,[2,4]],'Cross eight spaces with just two rails.','Try the longest pieces. Compare their ends to the marks.','Two lengths of four are as long as eight little pieces.'],
 ['bridge','Halfway home',[10,[2,3,5]],'Build two equal halves of a ten space bridge.','The middle mark splits the bridge into equal lengths.','Five is half of ten. Five plus five brings us home.'],
 // trays: starting counts, target counts, unit values
 ['bins','Side by side',[[3,0],[3,3]],'Give the empty pod as many marbles as its neighbor.','Pair each marble with one across the way.','Three on each side. Equal means the same amount.'],
 ['bins','A little bigger',[[2,0],[2,3]],'Give the right pod one more than the left.','Make the groups equal first. Then add one more on the right.','Three is greater than two by one.'],
 ['bins','Triplets',[[0,0,0],[2,2,2]],'Put two marbles in each of the three pods.','Build three equal groups. Count two more for every pod.','Three groups of two make six. That is three times two.'],
 ['bins','Square garden',[[0,0,0],[3,3,3]],'Make three groups of three.','Add three, then three more, then another three.','Three times three is nine.'],
 ['bins','Tens engine',[[0,0],[5,5]],'Build ten with two equal groups.','Give each pod one marble at a time until you have ten.','Two groups of five make ten.'],
 ['share','Fair flight',[[0,0],[2,2]],'Share four marbles equally between two pods.','Give one to each pod. Keep taking turns until there are none left.','Four shared by two gives two each.'],
 ['share','Three crews',[[0,0,0],[2,2,2]],'Share six marbles fairly with three crews.','Take turns giving each crew one marble.','Six divided by three is two.'],
 ['share','Half a shipment',[[0,0],[4,4]],'Give each pod half of eight marbles.','Split the whole cargo into two equal parts. Each part is one half.','Four is one half of eight.'],
 ['share','Quarter moon',[[0,0,0,0],[2,2,2,2]],'Split eight into four equal parts.','Each of four equal groups is one quarter of the whole.','One quarter of eight is two. Two quarters make half.'],
 ['share','Third of a dozen',[[0,0,0],[4,4,4]],'Make three equal shares of twelve.','Keep the pods level as you deal out the marbles.','One third of twelve is four.'],
 ['trace','Triangle trail',[[0,1],[-2,-1],[2,-1]],'Join the beacons to build a triangle. Return to the start.','A triangle has three straight sides. The last side closes the trail.','Three sides and three corners make a triangle.'],
 ['trace','Square circuit',[[-1,1],[-1,-1],[1,-1],[1,1]],'Build a closed square with four equal sides.','Go up, right, down, then left to get home.','Four equal sides and four square corners make a square.'],
 ['trace','Wide orbit',[[-2,1],[-2,-1],[2,-1],[2,1]],'Build a rectangle along the outside beacons.','Notice the short sides face each other. So do the long sides.','Opposite sides of a rectangle have the same length.'],
 ['trace','Pentagon port',[[0,-1.4],[2,-.4],[1.4,1.2],[-1.4,1.2],[-2,-.4]],'Make a five sided loop.','Trace the outside. Count one side for each connection.','A five sided shape is called a pentagon.'],
 ['trace','Honeycomb',[[-2,0],[-1,-1.3],[1,-1.3],[2,0],[1,1.3],[-1,1.3]],'Build a six sided launch ring.','Connect each beacon to its neighbor, then close the loop.','A hexagon has six sides. Bees build them too!'],
 ['clock','Morning shift',[1,3,0],'Set launch time to three o’clock. Tap the hour hand.','The short hand counts hours. At three o’clock the long hand points straight up.','The short hand points to three. The long hand points to twelve.'],
 ['clock','Half past',[3,3,30],'Move the minute hand to half past three.','The long hand counts minutes. Halfway around the clock is thirty minutes.','Half past three means three thirty.'],
 ['clock','Quarter turn',[4,4,15],'Set the clock to a quarter past four.','Move the long hand a quarter turn. Count five minutes per step.','A quarter of an hour is fifteen minutes.'],
 ['value','Moon market',[[0,0],[1,3],[5,1]],'Pay eight cents with one nickel and some pennies.','A nickel is worth five cents. Each penny adds one more.','Five cents and three pennies make eight cents.'],
 ['value','Tens and ones',[[0,0],[2,4],[10,1]],'Build twenty four with tens and ones.','Use two bundles of ten. Then add four single marbles.','Two tens and four ones make twenty four.'],
 ['value','Binary stars',[[0,0],[3,5],[10,1]],'Build thirty five with tens and ones.','The first digit tells us how many tens. The second counts the ones.','Three tens plus five ones make thirty five.'],
 ['bridge','Odd crossing',[7,[2,3]],'Cross seven spaces with twos and threes.','Pairs always make an even length. Use a three to reach an odd length.','Three plus two plus two makes seven.'],
 ['share','Heavy cargo',[[0,0],[3,5]],'Share eight so the right pod has two more.','Split eight equally. Move one from the left to the right.','Moving one changes the difference by two. Three and five work!'],
 ['share','Staircase',[[0,0,0],[2,3,4]],'Make a rising staircase with nine. Each pod gets one more.','Make three equal groups. Move one from the first to the last.','Two, three, four. The total is still nine.'],
 ['bridge','Black hole bridge',[11,[2,3,4]],'Cross eleven spaces with just three rails.','Three fours would go one space too far. Shorten just one.','Two fours and a three reach eleven exactly.'],
 ['share','Hidden balance',[[0,0,0],[2,4,6]],'Split twelve into a staircase that grows by two each time.','Share twelve evenly. Move two from the first pod to the last.','Two, four, six. The middle number is also the fair share.']
]
worlds.push(['Cargo Bay','#ffcf6d','Weight & capacity'],['Discovery Dome','#6cdfff','Solids, data & cycles'])
missions.push(
 ['balance','Balancing act',[[1,0],[1,2],[2,1]],'Balance one heavy block with little blocks.','The heavier side goes down. Add little blocks to lift it back up.','Two little blocks weigh as much as one big block.'],
 ['balance','Heavy lifting',[[2,0],[2,4],[2,1]],'Balance two big blocks with little blocks.','Each big block weighs two units. Count by twos on the left.','Two plus two weighs the same as four.'],
 ['balance','Level up',[[1,3],[1,2],[2,1]],'Remove little blocks until both sides are level.','Find the lower side. Take away a little block to make it lighter.','Taking one away changed three to two. Now the weights match.'],
 ['water','Fuel tanks',[[2,0],[2,4],[2,1]],'Fill the narrow tank with the same amount as the wide one.','The wide tank has two big pours. Each big pour holds two little scoops.','Both tanks hold four scoops. The narrow one needed four little pours.'],
 ['water','Double capacity',[[0,4],[2,4],[2,1]],'Use big pours on the left to match four little pours.','Each big pour holds two little scoops. Compare the amounts, not just the water lines.','Two double pours and four single pours hold the same amount.'],
 ['sort','Rovers and rocks',[0,1,0,1],'Sort the cargo. Send spheres left and cubes right.','A sphere is round all over. A cube has six flat square faces.','Two spheres and two cubes. Both groups have the same number.'],
 ['sort','Moon samples',[2,0,2,1,0,2],'Sort the samples by shape, ignoring color.','A cylinder has two flat circles and a curved side. Match it to the cylinder.','Three cylinders, two spheres, and one cube. The tallest stack has the most.'],
 ['bins','Rocket survey',[[0,0,0],[2,4,1]],'Record two blue, four orange and one green flight.','Add one marble for each flight. Compare the counts for each color.','Orange had the most flights. Twice as many as blue!'],
 ['week','A week in orbit',[0,3],'Move the moon three days forward from Monday.','Take one step for each day. Start counting on Tuesday.','Tuesday, Wednesday, Thursday. Three days after Monday is Thursday.'],
 ['week','Weekend trip',[5,1],'Travel three days forward from Saturday.','A week repeats every seven days. After Sunday comes Monday.','Sunday, Monday, Tuesday. We crossed into a new week!'],
 ['value','Count to a hundred',[[0,0],[5,0],[20,1]],'Build a hundred with bundles of twenty.','A bundle of twenty is two tens. Count twenty, forty, sixty, eighty, one hundred.','Five twenties make a hundred. That is ten tens!']
)

worlds.push(['Decimal Dock','#71f7f0','Decimals & tenths'])
// A fully charged rail is one whole. Keep measurements in integer tenths.
missions.push(
 ['decimal','One tenth',[0,1],'Tap one piece to light up one tenth of the rail.','The rail has ten equal pieces. Each piece is one tenth. Watch the number change.','One tenth is zero point one. The one after the dot counts tenths.'],
 ['decimal','Half a rail',[0,5],'Light up half the rail. Stop at the middle stripe.','Count five pieces from the left. Five more would fill the other half.','Five tenths is zero point five. That is half of one whole!'],
 ['decimal','More power',[3,7],'Three tenths are glowing. Light four more.','Keep the three blue pieces. Add four more, one at a time.','Three tenths plus four tenths makes seven tenths. Zero point seven!'],
 ['decimal','Save some fuel',[8,6],'Eight tenths are glowing. Tap two lit pieces to switch them off.','Each piece you turn off takes away one tenth. Count down from eight to six.','Zero point eight minus zero point two leaves zero point six.'],
 ['decimal','One whole',[7,10],'Complete the rail. Light every piece to make one whole.','Seven tenths are lit. Fill the three dark spaces and watch what happens at ten.','Ten tenths make one whole! One point zero is the same as one.']
)

const lines={
 intro:'Hi, I’m Pip! Let’s build a track and send our little rocket into space.',
 ready:'Ready! Tap the green button to roll the marble.',
 miss:'Watch where the marble stopped. Let’s try a change.',
 retry:'Try moving the pieces. Tap my play button and I’ll show you how.',
 demo:'Now you try!',
 free:'Tap neighboring tiles to lay track. Turn corners, add dominoes, then roll your marble!',
 end:'We did it! You explored all twelve worlds. Let’s build a new track together.'
}
missions.forEach((m,i)=>['start','teach','win'].forEach((key,j)=>lines[i+key]=m[3+j]))
;['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'].forEach((v,i)=>lines[i]=v+'!')
if(typeof module!=='undefined')module.exports={missions,worlds,lines}
function tenths(n){return Array.from({length:10},(_,j)=>Number(j<n))}
function initial(i){
 const [mode,,arg]=missions[i]
 if(mode==='decimal')return tenths(arg[0])
 if(mode==='chain')return Array.from(arg,Number).map(x=>x||0)
 if(mode==='paint')return Array.from(arg,(x,j)=>j<([2,3,3,3,4][i-10])?+x:0)
 if(mode==='bridge')return Array(arg[0]).fill(0)
 if(mode==='sort')return []
 if(mode==='week')return [arg[0]]
 if(mode==='trace')return [0]
 if(mode==='clock')return [arg[0],0]
 return [...arg[0]]
}
function goal(i){
 const [mode,,arg]=missions[i]
 if(mode==='decimal')return tenths(arg[1])
 if(mode==='chain')return Array.from(arg,(v,j)=>i===4||i===7&&j>=4?0:1)
 if(mode==='paint')return Array.from(arg,Number)
 if(mode==='bridge')return [[1,1,1,1],[2,2,2],[3,2],[4,4],[5,5],[3,2,2],[4,4,3]][[15,16,17,18,19,41,44].indexOf(i)].flatMap(n=>[n,...Array(n-1).fill(-1)])
 if(mode==='sort')return [...arg]
 if(mode==='week')return [arg[1]]
 if(mode==='trace')return [...arg.keys(),0]
 if(mode==='clock')return arg.slice(1)
 return [...arg[1]]
}
const sum=a=>a.reduce((x,y)=>x+y,0)
function complete(i,a){
 const mode=missions[i][0],g=goal(i)
 if(mode==='trace')return a.length===g.length&&a.at(-1)===0&&new Set(a).size===g.length-1
 if(mode==='decimal')return sum(a)===sum(g)
 if(mode==='bridge')return !a.includes(0)&&(![18,19,44].includes(i)||a.filter(x=>x>0).length===g.filter(x=>x>0).length)
 if(mode==='chain')return a.every((x,j)=>!!x===!!g[j])
 return g.length===a.length&&g.every((x,j)=>x===a[j])
}
// Each demonstration action goes through the same rule as a child's tap.
function change(i,a,j,tool){
 const [mode,,arg]=missions[i]
 return movePiece(mode,arg,a,j,tool,i)
}
function movePiece(mode,arg,a,j,tool,i){
 const b=[...a]
 switch(mode){
 case 'decimal':b[j]=1-a[j];break
 case 'sort':if(j===arg[a.length])b.push(j);break
 case 'week':b[0]=(a[0]+1)%7;break
 case 'balance':case 'water':
  if(i===50?j===0:j===1)b[j]=Math.max(0,Math.min(5,b[j]+tool))
  break
 case 'chain':b[j]=b[j]?0:2;break
 case 'paint':b[j]=b[j]===tool?0:tool;break
 case 'bridge':
  if(b[j]){
   while(b[j]===-1)j--
   b.fill(0,j,j+b[j])
  }else if(j+tool<=b.length&&!b.slice(j,j+tool).some(Boolean)){
   b.fill(-1,j,j+tool);b[j]=tool
  }
  break
 case 'clock':b[j]=j?(a[j]+5)%60:a[j]%12+1;break
 case 'trace':{
  const distance=Math.abs(a.at(-1)-j)
  if((distance===1||distance===arg.length-1)&&(!a.includes(j)||(j===0&&a.length===arg.length)))b.push(j)
  break
 }
 default:
  if(tool===-1)b[j]=Math.max(0,b[j]-1)
  else if(a[j]<6&&(mode!=='share'||sum(a)<sum(arg[1])))b[j]++
 }
 return b
}
function lesson(i){
 let a=initial(i),g=goal(i),mode=missions[i][0],moves=[]
 function doIt(j,t=1){moves.push([j,t]);a=change(i,a,j,t)}
 if(mode==='sort')g.forEach(j=>doIt(j))
 else if(mode==='week'){for(let k=0;k<3;k++)doIt(0)}
 else if(['balance','water'].includes(mode))g.forEach((v,j)=>{for(let k=0;k<6&&a[j]!==v;k++)doIt(j,Math.sign(v-a[j]))})
 else if(mode==='trace')g.slice(1).forEach(j=>doIt(j))
 else if(mode==='clock'){for(let k=0;k<15&&!complete(i,a);k++)doIt(a[0]===g[0]?1:0)}
 else if(mode==='share'){
  const n=sum(g)
  for(let j=0;j<n;j++)doIt(j%a.length)
  g.forEach((v,j)=>{while(a[j]>v)doIt(j,-1)})
  g.forEach((v,j)=>{while(a[j]<v)doIt(j)})
 }else if(['value','bins'].includes(mode)){
  for(let k=1;k<=6;k++)g.forEach((v,j)=>{if(v>=k&&a[j]<k)doIt(j)})
 }else{
  const order=[...a.keys()]
  if([3,4,7].includes(i)||mode==='decimal'&&sum(a)>sum(g))order.reverse()
  order.forEach(j=>{if(g[j]!==a[j])doIt(j,g[j])})
 }
 return moves
}
if(typeof module!=='undefined')Object.assign(module.exports,{initial,goal,change,movePiece,lesson,complete})

// Grid coordinates count right and down from the top left corner.
// Routes are demonstrations, not the only paths accepted by the verifier.
const routes=[
 {title:'First delivery',start:[0,1],end:[4,1],width:5,height:3,stars:[[2,1]],sample:'RRRR',
  intro:'Start at the red marble. Tap the glowing squares to reach the checkered flag. Pick up the star!',
  win:'Four steps! The star is halfway. Two steps before it, and two more after it.'},
 {title:'Around the crater',start:[0,2],end:[6,2],walls:[[3,2],[3,3]],stars:[[3,1]],sample:'RRURRRRD',
  intro:'Go around the rocks. Collect the star and reach the flag.',
  win:'The detour adds steps. Going up one row means coming back down again.'},
 {title:'Two star rescue',start:[0,4],end:[6,0],stars:[[1,2],[5,1]],walls:[[2,3],[3,3],[4,2],[5,3]],sample:'RUURRURRRU',
  intro:'Rescue both stars on the way to the flag. Look for a route through the rocks.',
  win:'Two stars rescued! You can reach the same place by taking different paths.'},
 {title:'Countdown gates',start:[0,3],end:[6,1],order:true,stars:[[1,1],[3,3],[5,1]],sample:'RUURRDDRRUUR',
  intro:'Take the stars in order. One, two, three, then the flag.',
  win:'One came first, two came next, and three came last. That order opened the gate.'},
 {title:'The short way',start:[0,3],end:[6,1],stars:[[3,2]],limit:8,walls:[[2,3],[4,1]],sample:'RURRRRRU',
  intro:'You have eight rails. Pick up the star and reach the flag before the rails run out.',
  win:'Six steps across and two steps up make eight. Every step took you closer.'},
 {title:'Long way home',start:[0,2],end:[6,2],exact:10,stars:[[3,2]],walls:[[4,1]],sample:'UURRRDDRRR',
  intro:'Use exactly ten rails. Take the star to the flag. Try adding a bend to make the trip longer.',
  win:'You stretched a six step trip into ten! Every step away needs a step back.'},
 {title:'Domino relay',start:[0,2],end:[6,2],stars:[[3,2]],dominoes:3,sample:'RRRRRR',
  intro:'Put a domino on every second step. Count one, two. One, two. Reach the flag.',
  win:'The dominoes fell on steps two, four, and six. Three pairs make six.'},
 {title:'Your own railway',start:[0,2],end:[8,2],width:9,stars:[],sandbox:true,sample:'RRRRRRRR',
  intro:'Design a ride to the flag. Add dominoes or speed rings. Try beating your own shortest route.',
  win:'You made it! Change the bends and see how the number of steps changes.'}
]
const sameCell=(a,b)=>a[0]===b[0]&&a[1]===b[1]
function routeSample(r){
 let [x,y]=r.start
 return [...r.sample].map((v,i)=>{
  x+=(v==='R')-(v==='L');y+=(v==='D')-(v==='U')
  return [[x,y],r.dominoes&&i%2?1:0]
 })
}
function routeStep(r,path,[x,y],tool){
 const prior=path.findIndex(p=>sameCell(p,[x,y]))
 if(prior>=0)return prior===path.length-1?path:path.slice(0,prior+1)
 const last=path.at(-1)
 if(sameCell(last,r.end)||x<0||y<0||x>=(r.width||7)||y>=(r.height||5)||
    Math.abs(x-last[0])+Math.abs(y-last[1])!==1||r.walls?.some(p=>sameCell(p,[x,y])))return path
 return [...path,[x,y,tool]]
}
function survey(r,path){
 const length=path.length-1,stars=path.map(p=>r.stars.findIndex(q=>sameCell(p,q))).filter(n=>n>=0)
 const atEnd=sameCell(path.at(-1),r.end)
 let issue=''
 if(r.order&&stars.some((v,i)=>v!==i))issue='sequence'
 else if(r.dominoes&&path.some((p,i)=>i&&p[2]!==Number(i%2===0)))issue='pairs'
 else if(length>(r.limit||r.exact||Infinity)||r.dominoes&&length>6)issue='long'
 else if(!atEnd)issue='extend'
 else if(stars.length<r.stars.length)issue='missing'
 else if(r.exact&&length<r.exact)issue='short'
 return {length,stars,atEnd,issue}
}
const guidance={
 arrive0long:'You took a detour! Try going straight across in just four steps.',
 countBack:'Start at eight, by the rocket. Add the next domino to the left.',
 turn:'That path ends here. Tap an earlier step to try a different turn.',
 testEmpty:'Tap a glowing plus sign next to the red marble to begin.',
 bridgeSize:'Try a longer rail. Look at how many spaces are still empty.',
 tooMany:'The bridge fits, but it has too many pieces. Replace two short ones with a longer one.',
 bundle:'Every blue strip is a bundle. Count the dots in one strip before you add another.',
 missingLink:'Start at the first gap and count how many more you need.',
 tryTransfer:'Drag a marble from a full plate to another crew. The total stays the same.',
 shortCut:'Tap an earlier step to remove the track after it. Then try a shorter path.',
 playTune:'Listen to the colors. Blue, orange, and green each have their own sound.',

 extend:'Keep going from the end of your track. Follow the glowing plus signs.',
 missing:'We missed a star! Tap an earlier rail to cut back, then turn toward the star.',
 sequence:'Find star one first. Then two, then three. Tap an earlier rail to change your route.',
 pairs:'Start with a plain rail. Then a domino. Keep taking turns.',
 long:'That path is too long. Try undoing a bend to save rails.',
 short:'We need more steps. Go out of your way and come back.',
 wall:'A rock blocks that way. Turn a corner to go around it.',
 test:'Time to test the track. Watch the marble pick up the stars.',
 replay:'Try a different route or move on to the next adventure.',
 shareMore:'No marbles left? Tap minus to take one back, then give it to a different crew.',
 gap:'The chain stopped at a gap. Put a domino there so the next one can fall.',
 cross:'The rover needs a solid bridge. Cover each empty space with a rail.',
 listen:'Listen for the note that breaks the pattern. Change its color and play again.',
 edge:'Connect the nearest corners along the edge. You can go either way.',
 retryMove:'Try a smaller change. Watch what happens to the numbers.',
}
routes.forEach((r,i)=>{lines['route'+i]=r.intro;lines['arrive'+i]=r.win})
Object.assign(lines,guidance)
if(typeof module!=='undefined')Object.assign(module.exports,{routes,routeSample,routeStep,survey})
