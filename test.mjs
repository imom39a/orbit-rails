import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

// Use the same question generator as the offline page, without WebGL.
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
const source=html.slice(html.indexOf('const int='),html.indexOf('function speak'))
let seed=42
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
const puzzle=vm.runInNewContext(source+'\npuzzle',{random})
for(let l=0;l<12;l++)for(let k=0;k<5;k++)for(let i=0;i<200;i++){
 const {n,choices,ask,hint,solution,display}=puzzle(l,k)
 assert.equal(new Set(choices).size,3)
 assert.ok(choices.includes(n)&&choices.every(x=>Number.isInteger(x)&&x>=0))
 assert.ok(ask&&hint&&solution)
 if(l===0)assert.equal(n,display[0])
 if(l===1)assert.equal(n,(k%2?Math.min:Math.max)(...choices))
 if(l===2)assert.equal(n,display[0]+display[2])
 if(l===3)assert.equal(n,display[0]+display[1])
 if(l===4)assert.equal(n+display[0],Number(display[1].split('=')[1]))
 if(l===5){const [a,b,c]=display.split(/ +/).map(Number);assert.equal(n-c,b-a)}
 if(l===6)assert.equal(n,display.reduce((a,b)=>a+b))
 if(l>=7&&l<=10){
  const [a,b,c]=display.match(/\d+/g).map(Number)
  if(l===7)assert.equal(n*b,a)
  if(l===8)assert.equal(n-a+b,c)
  if(l===9)assert.equal(n,a*b)
  if(l===10)assert.equal(2*n+b,a)
 }
}
console.log('12,000 puzzle checks passed')
