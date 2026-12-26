export const LADDERS={4:14,9:31,21:42,28:84,51:67,72:91,80:99}
export const SNAKES={17:7,54:34,62:19,64:60,87:24,93:73,95:75,98:79}
export const COLORS=['#e5383b','#2176ff','#2a9d4b','#ffca0a']
// Roll a 6 to enter box 1; exact roll needed to finish at 100.
export function resolveMove(from,roll){
  if(from===0) return roll===6?{steps:[1],jump:null,end:1}:{steps:[],jump:null,end:0}
  if(from+roll>100) return {steps:[],jump:null,end:from}
  const steps=Array.from({length:roll},(_,i)=>from+i+1)
  const at=from+roll, jump=LADDERS[at]??SNAKES[at]??null
  return {steps,jump,end:jump??at}
}
// Zigzag: row 0 runs left to right, row 1 right to left, and so on.
export function cellXZ(n){
  if(n<1) return [-4.2,5.95]
  const r=Math.floor((n-1)/10), c=(n-1)%10
  return [(r%2?9-c:c)-4.5, 4.5-r]
}
