import {create} from 'zustand'
import * as THREE from 'three'
import {resolveMove,SNAKES,LADDERS} from '../game/logic.js'
import {CHARACTERS} from '../game/characters.js'
import {cellPoint,snakeCurve,ladderCurve} from '../three/paths.js'

let ctx
export function beep(freq,ms=90){
  if(!useGame.getState().sound) return
  ctx??=new AudioContext()
  const o=ctx.createOscillator(), g=ctx.createGain()
  o.frequency.value=freq; g.gain.setValueAtTime(.08,ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+ms/1000)
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+ms/1000)
}
const wait=ms=>new Promise(r=>setTimeout(r,ms))

const SAVE_KEY='snakes_ladders_state_v1'
const loadState=()=>{
  try{
    const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null')
    if(!d||typeof d!=='object') return {}
    if(d.screen==='game'&&(!Array.isArray(d.players)||!d.players.length)) d.screen='home'
    return {
      screen:d.screen||'home',
      players:Array.isArray(d.players)?d.players:[],
      turn:Number.isInteger(d.turn)?d.turn:0,
      dice:Number.isInteger(d.dice)?d.dice:1,
      winner:d.winner??null,
      moves:Number.isInteger(d.moves)?d.moves:0,
      sound:d.sound??true,
      sixAgain:d.sixAgain??true,
      pieceStyle:d.pieceStyle||'token',
      selectedChar:Number.isInteger(d.selectedChar)?d.selectedChar:0,
      coins:Number.isInteger(d.coins)?d.coins:1000,
    }
  }catch{return {}}
}
const saved=loadState()

export const useGame=create((set,get)=>({
  screen:'home', players:[], turn:0, dice:1, busy:false, winner:null, moves:0, id:0,
  sound:true, sixAgain:true, paused:false, pieceStyle:'token', jumpType:null, swallow:null, selectedChar:0, coins:1000,
  ...saved,
  start(count,ai){
    const pick=get().selectedChar
    set(s=>({screen:'game',turn:0,dice:1,busy:false,winner:null,moves:0,paused:false,jumpType:null,swallow:null,id:s.id+1,
      players:Array.from({length:count},(_,i)=>{
        const isBot=Array.isArray(ai)?!!ai[i]:(ai&&i>0)
        const charIdx=(pick+i)%CHARACTERS.length
        const [bx,by,bz]=cellPoint(0).toArray()
        return {name:isBot?`Bot ${i}`:`Player ${i+1}`,ai:isBot,charIdx,pos:0,at:[bx+i*0.72,by,bz+(i%2?.08:-.06)]}
      })}))
  },
  home:()=>set(s=>({screen:'home',jumpType:null,swallow:null,id:s.id+1})),
  async roll(){
    const s=get(); if(s.busy||s.paused||s.winner!==null) return
    const {id,turn}=s, roll=1+Math.floor(Math.random()*6)
    const alive=()=>get().id===id
    const patch=p=>set(st=>({players:st.players.map((q,i)=>i===turn?{...q,...p}:q)}))
    const tween=async(point,ms,hop=0)=>{
      for(let f=1,n=Math.ceil(ms/16);f<=n;f++){
        while(get().paused&&alive()) await wait(100)
        if(!alive()) return
        const p=point(f/n); p.y+=Math.sin(Math.PI*f/n)*hop
        patch({at:p.toArray()}); await wait(16)
      }
    }
    set({busy:true,dice:roll,moves:s.moves+1}); beep(220,300); await wait(800)
    if(!alive()) return
    const from=s.players[turn].pos, move=resolveMove(from,roll)
    let here=from
    for(const n of move.steps){
      const a=here===0?new THREE.Vector3(...get().players[turn].at):cellPoint(here), b=cellPoint(n)
      const hop=get().pieceStyle==='character'?.05:.55
      await tween(t=>a.clone().lerp(b,t),260,hop); here=n
      if(!alive()) return
      patch({pos:n}); beep(500+n*3)
      await wait(80)
      if(!alive()) return
    }
    if(move.jump){
      await wait(180)
      if(!alive()) return
      const isSnake=!!SNAKES[here]
      const curve=isSnake?snakeCurve(here):ladderCurve(here,LADDERS[here])
      set({jumpType:isSnake?'snake':'ladder'})
      beep(isSnake?140:880,500)
      if(isSnake&&get().pieceStyle==='token'){
        // Token gets swallowed at the snake head, travels inside the belly, and pops out at the tail
        const headPt=curve.getPoint(0)
        await tween(t=>cellPoint(here).lerp(headPt,t),180,.2)
        await tween(t=>{
          set({swallow:{head:here,t}})
          return curve.getPoint(t)
        },1000)
        set({swallow:null})
        const tailPt=curve.getPoint(1)
        await tween(t=>tailPt.clone().lerp(cellPoint(move.end),t),220,.35)
      }else{
        await tween(t=>curve.getPoint(t),1100)
        await tween(()=>cellPoint(move.end),16)
      }
      set({jumpType:null})
    }
    if(!alive()) return
    patch({pos:move.end})
    if(move.end===100){
      beep(1040,800)
      const bonus=s.players[turn].ai?0:250
      return set(st=>({winner:turn,busy:false,coins:st.coins+bonus}))
    }
    const again=get().sixAgain&&roll===6
    set({busy:false,turn:again?turn:(turn+1)%get().players.length})
  }
}))

useGame.subscribe(s=>{
  try{
    localStorage.setItem(SAVE_KEY,JSON.stringify({
      screen:s.screen, players:s.players, turn:s.turn, dice:s.dice,
      winner:s.winner, moves:s.moves, sound:s.sound, sixAgain:s.sixAgain,
      pieceStyle:s.pieceStyle, selectedChar:s.selectedChar, coins:s.coins,
    }))
  }catch{}
})
