import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {useGame} from './store/game.js'
import {COLORS} from './game/logic.js'
import {CHARACTERS} from './game/characters.js'
import {BoardScene,DiceScene,CharacterPreviewScene} from './three/Scene.js'
import bgImage from './assets/images/Dreamy Castle Sky Island.png'
import lobbyBgImage from './assets/images/LOBBYBG.png'
import logoImage from './assets/images/Colourful Snakes & Ladders Logo.png'
import './index.css'

const Btn=p=><button {...p} className="wood-btn"/>

function GearIcon(){
  return <svg className="h-6 w-6 text-[#fce4a6] drop-shadow" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.61.22l2.39-.96c.49.38 1.03.7 1.62.94l.36 2.54c.04.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.09.49 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
  </svg>
}

const TokenIcon=()=>(
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="6" r="3.5"/>
    <path d="M9 11h6l2 8H7l2-8zM5 20h14v2H5z"/>
  </svg>
)

const CharacterIcon=()=>(
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="6.5" r="3.5"/>
    <path d="M6 21v-2c0-3.3 2.7-6 6-6s6 2.7 6 6v2H6z"/>
  </svg>
)

const FootstepsIcon=()=>(
  <svg className="h-4 w-4 shrink-0 text-[#ffd60a]" viewBox="0 0 24 24" fill="currentColor">
    <ellipse cx="8.5" cy="9" rx="2.6" ry="4.2" transform="rotate(-12 8.5 9)"/>
    <circle cx="8.5" cy="15.5" r="1.8"/>
    <ellipse cx="15.5" cy="12" rx="2.6" ry="4.2" transform="rotate(12 15.5 12)"/>
    <circle cx="15.5" cy="18.5" r="1.8"/>
  </svg>
)

const DieIcon=()=>(
  <svg className="h-6 w-6 shrink-0" viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5"/>
    <circle cx="8" cy="8" r="1.7" fill="#1e1b18"/>
    <circle cx="16" cy="8" r="1.7" fill="#1e1b18"/>
    <circle cx="12" cy="12" r="1.7" fill="#1e1b18"/>
    <circle cx="8" cy="16" r="1.7" fill="#1e1b18"/>
    <circle cx="16" cy="16" r="1.7" fill="#1e1b18"/>
  </svg>
)

const BookIcon=()=>(
  <svg className="h-4 w-4 shrink-0 text-[#fde68a]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4 5a2 2 0 0 1 2-2h5v16H6a2 2 0 0 0-2 2V5zm16 0a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 1 2 2V5z"/>
  </svg>
)

const CoinIcon=()=>(
  <svg className="h-5 w-5 shrink-0 drop-shadow" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#fbbf24" stroke="#b45309" strokeWidth="1.8"/>
    <circle cx="12" cy="12" r="6.5" fill="#fde047" stroke="#d97706" strokeWidth="1.2"/>
    <path d="M12 8v8M10 10.5c0-1 4-1 4 0s-4 1.5-4 2.5 4 1 4 0" fill="none" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

const SoundIcon=({on})=>(
  <svg className="h-4 w-4 shrink-0 text-[#7dd3fc]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 9v6h4l5 5V4L7 9H3z"/>
    {on?<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>:<path d="M16.5 12l4.2 4.2-1.4 1.4L15.1 13.4 10.9 17.6 9.5 16.2 13.7 12 9.5 7.8l1.4-1.4 4.2 4.2 4.2-4.2 1.4 1.4z" fill="#fb7185"/>}
  </svg>
)

const HomeIcon=()=>(
  <svg className="h-4 w-4 shrink-0 text-[#86efac]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z"/>
  </svg>
)

const PauseIcon=()=>(
  <svg className="h-4 w-4 shrink-0 text-[#fcd34d]" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4.5" height="16" rx="1.5"/>
    <rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/>
  </svg>
)

function CrownIcon(){
  return <svg className="h-5 w-7 drop-shadow-[0_3px_4px_rgba(0,0,0,0.65)]" viewBox="0 0 32 22">
    <path d="M3 19 L1 6 L9 12 L16 2 L23 12 L31 6 L29 19 Z" fill="#ffd60a" stroke="#92400e" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M4 17 L28 17" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="16" cy="2" r="2.2" fill="#fffbeb"/>
    <circle cx="16" cy="13" r="1.8" fill="#ef4444"/>
    <circle cx="9.5" cy="14" r="1.4" fill="#38bdf8"/>
    <circle cx="22.5" cy="14" r="1.4" fill="#38bdf8"/>
  </svg>
}

function AvatarFace({color,isBot,charIdx=0}){
  const ch=CHARACTERS[charIdx%CHARACTERS.length]
  const hat=ch.hat
  return <svg className="h-full w-full" viewBox="0 0 48 48">
    <defs>
      <radialGradient id={`bg-${charIdx}-${isBot}`} cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#ffffff"/>
        <stop offset="100%" stopColor={color} stopOpacity=".38"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="24" fill={`url(#bg-${charIdx}-${isBot})`}/>
    {/* Shoulders & Shirt */}
    <path d="M10 47 C12 36 36 36 38 47 Z" fill={ch.shirt} stroke={color} strokeWidth="2.2"/>
    <rect x="20.5" y="34" width="7" height="5" rx="2" fill={isBot?'#94a3b8':ch.skin}/>
    {/* Ears */}
    {!isBot&&<>
      <circle cx="11.5" cy="26" r="3" fill={ch.skin} stroke="#5c3317" strokeWidth="1.2"/>
      <circle cx="36.5" cy="26" r="3" fill={ch.skin} stroke="#5c3317" strokeWidth="1.2"/>
    </>}
    {/* Head */}
    <circle cx="24" cy="25.5" r="12.5" fill={isBot?'#cbd5e1':ch.skin} stroke={isBot?'#334155':'#5c3317'} strokeWidth="1.6"/>
    {isBot?(
      <>
        <line x1="24" y1="6" x2="24" y2="12" stroke="#475569" strokeWidth="2.5"/>
        <circle cx="24" cy="5.5" r="2.6" fill="#38bdf8"/>
        <rect x="14" y="20.5" width="20" height="7.5" rx="3.8" fill="#0f172a"/>
        <circle cx="19" cy="24.2" r="2.2" fill="#38bdf8"/>
        <circle cx="29" cy="24.2" r="2.2" fill="#38bdf8"/>
        <path d="M19 31.5h10" stroke="#475569" strokeWidth="2" strokeLinecap="round"/>
      </>
    ):(
      <>
        {/* Rosy cheeks */}
        <ellipse cx="16.2" cy="28.5" rx="2.3" ry="1.4" fill="#fb7185" opacity=".55"/>
        <ellipse cx="31.8" cy="28.5" rx="2.3" ry="1.4" fill="#fb7185" opacity=".55"/>
        {/* Eyes with white sclera & catchlights */}
        {hat==='shades'?(
          <>
            <rect x="13" y="21.5" width="9.5" height="5.5" rx="2" fill="#09090b"/>
            <rect x="25.5" y="21.5" width="9.5" height="5.5" rx="2" fill="#09090b"/>
            <path d="M22.5 23.5h3" stroke="#09090b" strokeWidth="1.8"/>
          </>
        ):(
          <>
            <circle cx="19" cy="24.5" r="3" fill="#ffffff" stroke="#1e1b18" strokeWidth=".8"/>
            <circle cx="29" cy="24.5" r="3" fill="#ffffff" stroke="#1e1b18" strokeWidth=".8"/>
            <circle cx="19.4" cy="24.7" r="1.7" fill="#1e1b18"/>
            <circle cx="29.4" cy="24.7" r="1.7" fill="#1e1b18"/>
            <circle cx="20" cy="23.8" r=".7" fill="#ffffff"/>
            <circle cx="30" cy="23.8" r=".7" fill="#ffffff"/>
          </>
        )}
        {hat==='clown'&&<circle cx="24" cy="27.5" r="3.2" fill="#ef4444"/>}
        {hat==='pirate'&&<circle cx="19" cy="24.5" r="3.6" fill="#09090b"/>}
        {hat==='ninja'&&<rect x="12" y="27" width="24" height="10" rx="3.5" fill="#1e1b4b"/>}
        {hat==='bandana'&&<path d="M11 21 C13 10 35 10 37 21 Z" fill={color} stroke="#7f1d1d" strokeWidth="1"/>}
        {hat==='chef'&&<path d="M14 18 C11 8 37 8 34 18 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2"/>}
        {hat==='crown'&&<path d="M15 16 L14 8 L20 12 L24 7 L28 12 L34 8 L33 16 Z" fill="#ffd60a" stroke="#92400e" strokeWidth="1.2"/>}
        {hat==='astro'&&<><line x1="24" y1="6" x2="24" y2="13" stroke="#06b6d4" strokeWidth="2.5"/><circle cx="24" cy="5.5" r="2.2" fill="#22d3ee"/></>}
        {hat!=='ninja'&&<path d="M20.5 31 Q24 34 27.5 31" fill="none" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round"/>}
      </>
    )}
    {/* Subtle top glass reflection */}
    <path d="M8 14 A19 19 0 0 1 40 14" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity=".45"/>
  </svg>
}

function PlayerCard({p,i,active}){
  const color=COLORS[i]
  return <div className="relative flex flex-col items-center">
    {/* Golden crown above active player */}
    <div className={`-mb-2.5 z-20 transition-all duration-200 ${active?'scale-100 opacity-100 -translate-y-0.5':'scale-50 opacity-0'}`}>
      <CrownIcon/>
    </div>
    {/* Metallic luxury bezel ring */}
    <div
      className={`relative rounded-full p-[3px] transition-all duration-200 ${active?'scale-105 bg-gradient-to-b from-[#fff3b0] via-[#ffd60a] to-[#d97706] shadow-[0_0_20px_rgba(255,214,10,0.85)]':'bg-gradient-to-b from-white/80 to-slate-400/80 opacity-90 shadow-md'}`}
    >
      <div className="relative h-12 w-12 min-[400px]:h-14 min-[400px]:w-14 overflow-hidden rounded-full border-2 bg-sky-50" style={{borderColor:color}}>
        <AvatarFace color={color} isBot={p.ai} charIdx={p.charIdx??i}/>
      </div>
    </div>
    {/* Glossy 3D nameplate pill */}
    <div
      className="relative z-10 -mt-2.5 flex items-center gap-1 rounded-full border border-white/80 px-2.5 py-0.5 text-[10px] font-black text-white shadow-[0_3px_0_rgba(0,0,0,0.35)]"
      style={{background:`linear-gradient(180deg, ${color}, ${color}cc)`}}
    >
      <span className="max-w-[54px] truncate drop-shadow-sm">{p.ai?`Bot ${i}`:`P${i+1}`}</span>
      <span className="rounded-full bg-black/35 px-1.5 py-px text-[9px] text-[#ffe066]">{p.pos}</span>
    </div>
  </div>
}

function WalletPill({coins}){
  return <div className="purple-pill flex items-center gap-1.5 rounded-full py-1 pl-2 pr-1 text-xs font-black text-white">
    <CoinIcon/>
    <span className="tabular-nums">{coins.toLocaleString()}</span>
    <button
      aria-label="Add coins"
      onClick={()=>useGame.setState(s=>({coins:s.coins+100}))}
      className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-b from-[#4ade80] to-[#16a34a] border border-white/60 text-white shadow active:scale-90"
    >
      <svg className="h-3 w-3" viewBox="0 0 16 16" fill="currentColor"><path d="M7 2h2v5h5v2H9v5H7V9H2V7h5z"/></svg>
    </button>
  </div>
}

function Home(){
  const {start,sound,sixAgain,pieceStyle,selectedChar,coins}=useGame()
  const [count,setCount]=useState(4)
  const [vsBot,setVsBot]=useState(true)
  const [showChars,setShowChars]=useState(false)
  const [showRules,setShowRules]=useState(false)
  const picked=CHARACTERS[selectedChar%CHARACTERS.length]

  return <main className="relative z-10 flex h-full w-full flex-col justify-between p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
    {/* Top Lobby Bar: Circular Menu/Rules + Circular Sound + Wallet Pill */}
    <header className="relative z-20 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <button onClick={()=>setShowRules(true)} className="purple-pill flex h-10 w-10 items-center justify-center rounded-full text-white" aria-label="Rules">
          <BookIcon/>
        </button>
        <button onClick={()=>useGame.setState({sound:!sound})} className="purple-pill flex h-10 w-10 items-center justify-center rounded-full" aria-label="Sound">
          <SoundIcon on={sound}/>
        </button>
      </div>
      <WalletPill coins={coins}/>
    </header>

    {/* Hero Logo positioned closer to controls */}
    <div className="pointer-events-none mt-auto mb-2 flex h-28 sm:h-32 items-center justify-center">
      <img src={logoImage} alt="Snakes & Ladders" className="w-60 sm:w-[272px] max-w-none shrink-0 drop-shadow-[0_8px_18px_rgba(0,0,0,0.65)]"/>
    </div>

    {/* Compact-gap, taller Lobby controls */}
    <div className="mb-1 flex w-full max-w-sm self-center flex-col gap-2.5">
    {/* Select Mode Panel */}
    <div className="flex flex-col items-center">
      <div className="purple-pill relative z-10 -mb-2.5 flex items-center gap-2 rounded-full px-4 py-1 text-xs font-black text-white">
        <span className="text-[#ffd60a]">★</span>
        <span>Select Mode</span>
        <span className="text-[#ffd60a]">★</span>
      </div>
      <div className="purple-pill flex w-full flex-col gap-2.5 rounded-3xl p-3.5 pt-5">
        {/* Token vs Character quick switch */}
        <div className="grid grid-cols-2 gap-2">
          {[['character','Character',<CharacterIcon key="c"/>],['token','Token',<TokenIcon key="t"/>]].map(([m,l,ic])=>(
            <button
              key={m}
              onClick={()=>useGame.setState({pieceStyle:m})}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-black transition-all ${pieceStyle===m?'gold-roll-btn text-[#6b1d00]':'bg-black/25 text-purple-100 hover:bg-black/40'}`}
            >
              {ic}<span>{l}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[4,3,2].map(n=>(
            <button
              key={n}
              onClick={()=>setCount(n)}
              className={`flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs sm:text-sm font-black transition-all ${count===n?'gold-roll-btn text-[#6b1d00]':'purple-pill text-white hover:brightness-110'}`}
            >
              <span>{n} Players</span>
            </button>
          ))}
        </div>
      </div>
    </div>

    {/* Your Character Banner */}
    <div className="flex flex-col items-center">
      <div className="purple-pill relative z-10 -mb-2.5 flex items-center gap-2 rounded-full px-4 py-0.5 text-[11px] font-black text-white">
        <span className="text-[#ffd60a]">★</span>
        <span>Your Character</span>
        <span className="text-[#ffd60a]">★</span>
      </div>
      <div className="purple-pill flex w-full items-center justify-between rounded-2xl px-3.5 py-3 pt-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-[#ffd60a] bg-white shadow-md">
            <AvatarFace color={picked.color} charIdx={selectedChar}/>
          </div>
          <span className="text-base font-black text-white drop-shadow">{picked.name}</span>
        </div>
        <button
          onClick={()=>setShowChars(true)}
          className="gold-roll-btn rounded-full px-4 py-1.5 text-xs font-black text-[#6b1d00]"
        >
          Change
        </button>
      </div>
    </div>

    {/* Mode Row: vs Friends | vs Bot */}
    <div className="grid grid-cols-2 gap-2.5">
      <button
        onClick={()=>setVsBot(false)}
        className={`flex items-center justify-between rounded-2xl px-3 py-3.5 text-left transition-all ${!vsBot?'gold-roll-btn text-[#6b1d00]':'purple-pill text-white opacity-90 hover:opacity-100'}`}
      >
        <div className="flex items-center gap-2">
          <svg className={`h-7 w-7 shrink-0 ${!vsBot?'text-[#6b1d00]':'text-[#e2e8f0]'}`} viewBox="0 0 24 24" fill="currentColor"><path d="M6.92 5H5l9 9 1-.94m4.96 6.06l-.84.84a.996.996 0 0 1-1.41 0l-3.12-3.12-2.68 2.66-1.41-1.41 1.42-1.42L3 7.75V3h4.75l8.92 8.92 1.42-1.42 1.41 1.41-2.67 2.67 3.12 3.12c.4.4.4 1.03.01 1.42z"/></svg>
          <div>
            <div className="text-xs sm:text-sm font-black leading-tight">vs Friends</div>
            <div className={`text-[10px] font-bold ${!vsBot?'text-[#7c2d12]':'text-purple-200'}`}>Play with friends</div>
          </div>
        </div>
        <svg className={`h-3.5 w-3.5 ${!vsBot?'text-[#6b1d00]':'text-[#ffd60a]'}`} viewBox="0 0 24 24" fill="currentColor"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
      </button>

      <button
        onClick={()=>setVsBot(true)}
        className={`flex items-center justify-between rounded-2xl px-3 py-3.5 text-left transition-all ${vsBot?'gold-roll-btn text-[#6b1d00]':'purple-pill text-white opacity-90 hover:opacity-100'}`}
      >
        <div className="flex items-center gap-2">
          <svg className={`h-7 w-7 shrink-0 ${vsBot?'text-[#6b1d00]':'text-[#7dd3fc]'}`} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2M7.5 13A2.5 2.5 0 0 0 5 15.5 2.5 2.5 0 0 0 7.5 18a2.5 2.5 0 0 0 2.5-2.5A2.5 2.5 0 0 0 7.5 13m9 0a2.5 2.5 0 0 0-2.5 2.5 2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0 2.5-2.5 2.5 2.5 0 0 0-2.5-2.5z"/></svg>
          <div>
            <div className="text-xs sm:text-sm font-black leading-tight">vs Bot</div>
            <div className={`text-[10px] font-bold ${vsBot?'text-[#7c2d12]':'text-purple-200'}`}>Play with Computer</div>
          </div>
        </div>
        <svg className={`h-3.5 w-3.5 ${vsBot?'text-[#6b1d00]':'text-[#ffd60a]'}`} viewBox="0 0 24 24" fill="currentColor"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
      </button>
    </div>

    {/* Big Golden Start Game CTA */}
    <div>
      <button
        onClick={()=>start(count,vsBot)}
        className="gold-roll-btn flex h-16 w-full items-center justify-center gap-2.5 rounded-full text-xl font-black tracking-wide text-[#4a1800]"
      >
        <svg className="h-6 w-6 text-[#6b1d00]" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        <span>Start Game</span>
      </button>
      <label className="mx-auto mt-1.5 flex w-fit items-center justify-center gap-1.5 rounded-full bg-black/35 px-3 py-0.5 text-[11px] font-bold text-white cursor-pointer">
        <input type="checkbox" checked={sixAgain} onChange={()=>useGame.setState({sixAgain:!sixAgain})}/> Extra turn on 6
      </label>
    </div>
    </div>

    {/* Character Picker Popup with Back Button & Live 3D Preview */}
    {showChars&&(
      <div className="absolute inset-0 z-40 grid place-items-center bg-black/65 p-4">
        <div className="parchment-card flex w-full max-w-sm flex-col gap-3 rounded-3xl p-4 text-center text-[#4a260b]">
          <div className="flex items-center justify-between">
            <button onClick={()=>setShowChars(false)} className="purple-pill flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black text-white">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
              <span>Back</span>
            </button>
            <h2 className="text-lg font-black">Characters</h2>
            <div className="w-14"/>
          </div>
          <div className="relative mx-auto h-40 w-full rounded-2xl bg-gradient-to-b from-sky-200/80 via-sky-100/70 to-emerald-200/70 border-2 border-[#c89b5a] shadow-inner overflow-hidden">
            <CharacterPreviewScene charIdx={selectedChar}/>
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#48257d]/90 px-3 py-0.5 text-xs font-black text-[#ffd60a] shadow">
              {picked.name}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {CHARACTERS.map((ch,idx)=>(
              <button
                key={ch.id}
                onClick={()=>useGame.setState({selectedChar:idx})}
                className={`flex flex-col items-center rounded-xl p-1.5 text-[10px] font-black transition-all ${selectedChar===idx?'bg-[#6c43a8] text-white ring-2 ring-[#ffd60a] shadow-md scale-105':'bg-white/80 text-[#4a260b] hover:bg-white'}`}
              >
                <div className="h-9 w-9 overflow-hidden rounded-full border border-black/20">
                  <AvatarFace color={ch.color} charIdx={idx}/>
                </div>
                <span className="mt-1 w-full truncate">{ch.name}</span>
              </button>
            ))}
          </div>
          <button onClick={()=>setShowChars(false)} className="gold-roll-btn flex h-11 w-full items-center justify-center rounded-2xl text-sm font-black uppercase tracking-wide text-[#6b1d00]">
            Select Character
          </button>
        </div>
      </div>
    )}

    {/* Lobby Rules Modal */}
    {showRules&&(
      <div className="absolute inset-0 z-40 grid place-items-center bg-black/65 p-4">
        <div className="parchment-card flex w-full max-w-xs flex-col gap-3 rounded-3xl p-6 text-center text-[#4a260b]">
          <h2 className="text-2xl font-black">Game Rules</h2>
          <p className="text-sm font-bold leading-relaxed">Roll a 6 to enter box 1 and start! Ladders climb up, snakes/slides take you down. Land on 100 with an exact roll to win!</p>
          <Btn onClick={()=>setShowRules(false)}>Got it!</Btn>
        </div>
      </div>
    )}
  </main>
}

function Game(){
  const {players,turn,busy,winner,moves,paused,sound,pieceStyle,coins,roll,home,start,id}=useGame()
  const [shown,setShown]=useState(null)
  const [showRules,setShowRules]=useState(false)
  const me=players[turn]

  useEffect(()=>{
    if(!moves) return setShown(null)
    setShown(null); const t=setTimeout(()=>setShown(useGame.getState().dice),750); return ()=>clearTimeout(t)
  },[moves,id])

  useEffect(()=>{
    if(!me.ai||busy||paused||showRules||winner!==null) return
    const t=setTimeout(roll,700); return ()=>clearTimeout(t)
  },[turn,busy,paused,showRules,winner,moves,id])

  const canRoll=!busy&&!me.ai&&!paused&&!showRules&&winner===null

  return <main className="relative z-10 flex h-full w-full flex-col justify-between py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:py-2.5">
    {/* Top bar: Rules pill + Wallet pill + Purple Gear button */}
    <header className="relative z-20 flex items-center justify-between px-3 pt-1">
      <button onClick={()=>setShowRules(true)} className="purple-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black text-white">
        <BookIcon/><span>Rules</span>
      </button>
      <div className="flex items-center gap-2">
        <WalletPill coins={coins}/>
        <button
          aria-label="Settings"
          onClick={()=>useGame.setState({paused:true})}
          className="purple-pill flex h-10 w-10 items-center justify-center rounded-full"
        >
          <GearIcon/>
        </button>
      </div>
    </header>

    {/* Player Avatar Row right above the 3D board */}
    <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-5 px-2 pb-1">
      {players.map((p,i)=><PlayerCard key={i} p={p} i={i} active={i===turn}/>)}
    </div>

    {/* 3D Board */}
    <div className="min-h-0 flex-1">
      <BoardScene/>
    </div>

    {/* Dice Row: Last Roll pill + 3D Dice Box + Compact Premium 3D ROLL DICE button */}
    <div className="flex items-center justify-center gap-3 px-3 pb-1.5">
      <div className="purple-pill flex h-14 min-w-[84px] items-center justify-center gap-2 rounded-2xl px-2.5 text-white">
        <DieIcon/>
        <div className="leading-tight text-center">
          <div className="text-[10px] font-bold text-purple-200">Last Roll</div>
          <div className="text-base font-black text-[#ffd60a]">{shown??'—'}</div>
        </div>
      </div>

      <button
        disabled={!canRoll}
        onClick={roll}
        aria-label="3D Dice Box"
        className={`premium-plaque relative flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl p-1.5 transition-all ${canRoll?'cursor-pointer ring-2 ring-[#ffd60a]/80 hover:brightness-110 active:translate-y-0.5':'cursor-not-allowed opacity-90'}`}
      >
        <div className="dice-well h-full w-full rounded-xl pointer-events-none">
          <DiceScene/>
        </div>
      </button>

      <button
        disabled={!canRoll}
        onClick={roll}
        className="gold-roll-btn flex h-14 w-32 sm:w-36 shrink-0 items-center justify-center rounded-2xl px-3 text-sm sm:text-base font-black uppercase tracking-wide text-[#6b1d00] drop-shadow-sm"
      >
        {me.ai?'Bot Turn':busy?'Rolling...':'ROLL DICE'}
      </button>
    </div>

    {(paused||showRules||winner!==null)&&(
      <div className="absolute inset-0 z-30 grid place-items-center bg-black/60 p-4">
        <div className="parchment-card flex w-full max-w-xs flex-col gap-3 rounded-3xl p-6 text-center text-[#4a260b]">
          <h2 className="text-3xl font-black">{winner!==null?`${players[winner].name} wins!`:showRules?'Game Rules':'Settings'}</h2>
          {showRules?(
            <>
              <p className="text-sm font-bold leading-relaxed">Roll a 6 to enter box 1 and start! Ladders climb up, snakes/slides take you down. Land on 100 with an exact roll to win!</p>
              <Btn onClick={()=>setShowRules(false)}>Got it!</Btn>
            </>
          ):(
            <>
              {winner===null&&(
                <button onClick={()=>useGame.setState({sound:!sound})} className="flex items-center justify-center gap-2 rounded-xl bg-white/75 py-2 text-xs font-black border-2 border-[#c89b5a] text-[#4a260b]">
                  <SoundIcon on={sound}/><span>Sound: {sound?'ON':'OFF'}</span>
                </button>
              )}
              {winner===null
                ?<Btn onClick={()=>useGame.setState({paused:false})}>Resume</Btn>
                :<Btn onClick={()=>start(players.length,players.map(p=>p.ai))}>Play again</Btn>}
              <Btn onClick={home}>Back to lobby</Btn>
            </>
          )}
        </div>
      </div>
    )}
  </main>
}

function App(){
  const screen=useGame(s=>s.screen)
  const bg=screen==='home'?lobbyBgImage:bgImage
  return <div className="flex min-h-dvh w-full items-center justify-center bg-[#1c2a3a]">
    <div
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-cover bg-center sm:max-w-[520px] sm:shadow-2xl"
      style={{backgroundImage:`url("${bg}")`}}
    >
      {screen==='home'?<Home/>:<Game/>}
    </div>
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
