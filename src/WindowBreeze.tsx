import {useEffect, useState, type CSSProperties} from 'react'
import roomDay from '../assets/cafe-background-single-spout.png'
import roomAfternoon from '../assets/cafe-room-afternoon.png'
import roomNight from '../assets/cafe-room-night.png'
import type {TimeOfDay} from './daylight'
import type {RainIntensity} from './weather'
import './WindowBreeze.css'

// Coordinates are in the native café illustration (1672x941).
const panes = [[0,112],[144,402],[574,546],[1147,399],[1573,99]] as const
const treeCrowns = [
  'M146 697L177 702 207 696 234 704 278 691 314 701 323 722 305 738 245 734 187 726 148 730Z',
  'M840 741L865 725 891 721 908 713 935 718 951 710 985 718 1007 704 1034 706 1061 693 1090 694 1114 680 1114 794 850 795Z',
  'M1160 691L1180 683 1210 685 1239 671 1260 678 1286 666 1314 671 1343 648 1378 661 1381 710 1333 719 1268 725 1210 731 1160 719Z',
]

const TEXTURES: {id: TimeOfDay, href: string}[] = [
  {id: 'day', href: roomDay},
  {id: 'afternoon', href: roomAfternoon},
  {id: 'night', href: roomNight},
]

const NIGHT_STARS: [number, number, number, number][] = [
  [44, 96, 3, 0], [88, 168, 2, 1.4],
  [215, 84, 3, .6], [312, 146, 4, 2.1], [408, 102, 2, 1.1], [492, 198, 3, 2.7], [254, 232, 2, .3],
  [638, 114, 3, 1.8], [744, 78, 4, .4], [835, 162, 2, 2.4], [948, 96, 3, 1.2], [1048, 178, 2, 3.0], [692, 224, 3, .9],
  [1218, 86, 3, 2.2], [1340, 128, 4, .7], [1464, 94, 2, 1.6], [1284, 212, 2, 2.9],
  [1618, 118, 3, 1.3], [1646, 206, 2, 2.5],
]

// Deterministic multi-depth rain streaks across all 5 room window panes
const RAIN_FAR: [number, number, number, number][] = Array.from({length: 34}, (_, i) => [
  (i * 53 + 22) % 1660,
  (i * 97) % 520,
  26 + (i % 3) * 8,
  (i * 0.13) % 1.35,
])

const RAIN_NEAR: [number, number, number, number][] = Array.from({length: 28}, (_, i) => [
  (i * 67 + 41) % 1660,
  (i * 113) % 480,
  40 + (i % 3) * 10,
  (i * 0.11) % 0.95,
])

const GLASS_DROPS: [number, number, number][] = [
  [54, 90, 0], [218, 120, 1.6], [386, 85, 3.1], [492, 340, .8],
  [644, 110, 2.2], [790, 355, .4], [928, 140, 4.0], [1042, 365, 1.9],
  [1228, 105, 2.7], [1390, 345, 1.1], [1484, 130, 3.6], [1620, 150, 2.0],
]

const ROOM_SPLASHES: [number, number, number][] = [
  [64, 294, .1], [236, 294, .5], [412, 294, 1.0], [662, 294, .3], [888, 294, .8], [1042, 294, 1.3],
  [1264, 294, .6], [1458, 294, 1.1], [1612, 294, .4],
  // Open window sill right behind the tiny books on the counter
  [858, 801, .2], [904, 801, .75], [952, 801, 1.15], [998, 801, .45], [1036, 801, .95],
]

// Opening-room counter & shelf micro-animations (espresso cups, milk pitcher, V60, dust motes)
const ROOM_STEAM: [number, number, number, number][] = [
  [496, 702, .85, 0], [528, 698, .95, 1.5], [558, 703, .8, 2.9], // stacked cups on espresso machine
  [776, 756, .75, .9], // milk pitcher
  [152, 740, .7, 2.1], // left V60 pour-over
]

const ROOM_MOTES: [number, number, number, number][] = [
  [210, 560, 3, .4], [430, 620, 3, 2.1], [615, 580, 4, 1.1],
  [845, 650, 3, 3.4], [945, 735, 3, .7], [1065, 690, 4, 2.6],
  [1265, 610, 3, 1.7], [1445, 670, 3, 3.9],
]

type Flight = {height:number,reverse:boolean}

export function WindowBreeze({
  period,
  raining,
  intensity,
}: {
  period: TimeOfDay
  raining: boolean
  intensity: RainIntensity
}) {
  const [flight,setFlight]=useState<Flight|null>(null)
  const [meteor,setMeteor]=useState<number>(0)

  useEffect(()=>{
    if(period==='night'||raining){setFlight(null);return}
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let timer:number
    function schedule(first:boolean){
      clearTimeout(timer)
      setFlight(null)
      if(motion.matches || document.hidden)return
      const wait=first ? 3500+Math.random()*3500 : 45000+Math.random()*85000
      timer=window.setTimeout(()=>{
        setFlight({height:110+Math.random()*155,reverse:Math.random()<.5})
        timer=window.setTimeout(()=>schedule(false),12000)
      },wait)
    }
    const restart=()=>schedule(true)
    restart()
    motion.addEventListener('change',restart)
    document.addEventListener('visibilitychange',restart)
    return ()=>{
      clearTimeout(timer)
      motion.removeEventListener('change',restart)
      document.removeEventListener('visibilitychange',restart)
    }
  },[period,raining])

  useEffect(()=>{
    if(period!=='night'||raining){setMeteor(0);return}
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let timer:number
    function schedule(first:boolean){
      clearTimeout(timer)
      if(motion.matches || document.hidden)return
      const wait=first ? 4500+Math.random()*4000 : 18000+Math.random()*26000
      timer=window.setTimeout(()=>{
        setMeteor(n=>n+1)
        timer=window.setTimeout(()=>schedule(false),2600)
      },wait)
    }
    const restart=()=>schedule(true)
    restart()
    motion.addEventListener('change',restart)
    document.addEventListener('visibilitychange',restart)
    return ()=>{
      clearTimeout(timer)
      motion.removeEventListener('change',restart)
      document.removeEventListener('visibilitychange',restart)
    }
  },[period,raining])

  const rainColor = period === 'night' ? '#a4cbff' : period === 'afternoon' ? '#ffddc8' : '#e0f0ff'
  const rainVeilTop = period === 'night' ? '#09142c' : period === 'afternoon' ? '#4a3044' : '#536c86'
  const rainVeilBot = period === 'night' ? '#132446' : period === 'afternoon' ? '#7a5256' : '#7b93ab'

  return <svg className="cafe-weather" viewBox="0 0 1672 941" aria-hidden="true">
    <defs>
      {TEXTURES.map(t=><image key={t.id} id={'room-tex-'+t.id} href={t.href} width="1672" height="941"/>)}
      <clipPath id="upper-glass">
        {panes.map(([x,width])=><rect key={x} x={x} y="49" width={width} height="248"/>)}
      </clipPath>
      <clipPath id="full-room-glass">
        {panes.map(([x,width])=><g key={x}>
          <rect x={x} y="49" width={width} height="248"/>
          <rect x={x} y="315" width={width} height="490"/>
        </g>)}
      </clipPath>
      <linearGradient id="sky-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="448" y2="506">
        <stop stopColor="white"/><stop offset="1" stopColor="black"/>
      </linearGradient>
      <linearGradient id="rain-counter-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="640" y2="730">
        <stop stopColor="white"/><stop offset="1" stopColor="black"/>
      </linearGradient>
      <mask id="room-rain-mask" maskUnits="userSpaceOnUse" x="0" y="47" width="1672" height="760">
        {panes.map(([x,width])=><g key={x}>
          <rect x={x} y="49" width={width} height="248" fill="white"/>
          <rect x={x} y="315" width={width} height="330" fill="white"/>
          <rect x={x} y="640" width={width} height="92" fill="url(#rain-counter-fade)"/>
        </g>)}
        {/* Open window gap directly behind the tiny books goes all the way down to the sill */}
        <rect x="838" y="620" width="218" height="184" fill="white"/>
      </mask>
      <linearGradient id="room-rain-veil" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={rainVeilTop} stopOpacity=".52"/>
        <stop offset="65%" stopColor={rainVeilBot} stopOpacity=".24"/>
        <stop offset="100%" stopColor={rainVeilBot} stopOpacity=".36"/>
      </linearGradient>
      <linearGradient id="sunset-beam" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffd788" stopOpacity="0"/>
        <stop offset="45%" stopColor="#ffca7a" stopOpacity=".22"/>
        <stop offset="100%" stopColor="#ff9d5c" stopOpacity="0"/>
      </linearGradient>
      <mask id="sky-through-glass" maskUnits="userSpaceOnUse" x="0" y="47" width="1672" height="462">
        {panes.map(([x,width])=><g key={x}>
          <rect x={x} y="49" width={width} height="248" fill="white"/>
          <rect x={x} y="315" width={width} height="194" fill="url(#sky-fade)"/>
        </g>)}
      </mask>
      {treeCrowns.map((outline,index)=><clipPath key={index} id={'crown-'+index}><path d={outline}/></clipPath>)}
    </defs>

    {TEXTURES.map(t=><g key={t.id} className="breeze-layer" data-active={period===t.id}>
      <g mask="url(#sky-through-glass)">
        {panes.map(([x,width])=><svg key={x} x={x} width={width} height="510" overflow="hidden" viewBox={'0 0 '+width+' 510'}>
          <g className="sky-current" style={{'--drift':Math.min(46,width*.09)+'px'} as CSSProperties}>
            <g transform="scale(1.22 1)"><use href={'#room-tex-'+t.id} x={-x}/></g>
          </g>
        </svg>)}
      </g>
      {treeCrowns.map((_,index)=><g key={index} clipPath={'url(#crown-'+index+')'}>
        <use href={'#room-tex-'+t.id} className={'canopy canopy-'+index+(raining?' windy':'')}/>
      </g>)}
    </g>)}

    {/* Golden sunset beams (suppressed while raining) */}
    <g className="breeze-layer sunbeams" data-active={period==='afternoon'&&!raining} clipPath="url(#full-room-glass)">
      <polygon className="sun-ray ray-1" points="160,49 410,49 690,785 410,785" fill="url(#sunset-beam)"/>
      <polygon className="sun-ray ray-2" points="620,49 860,49 1160,785 890,785" fill="url(#sunset-beam)"/>
      <polygon className="sun-ray ray-3" points="1160,49 1380,49 1620,785 1380,785" fill="url(#sunset-beam)"/>
    </g>

    {/* Clear night stars & shooting star (suppressed while raining) */}
    <g className="breeze-layer night-stars" data-active={period==='night'&&!raining} clipPath="url(#upper-glass)">
      {NIGHT_STARS.map(([x,y,size,delay],i)=>(
        <g key={i} className="twinkle-star" style={{'--delay':delay+'s'} as CSSProperties}>
          <rect x={x} y={y} width={size} height={size} fill="#f4f8ff" shapeRendering="crispEdges"/>
          {size>=3&&<>
            <rect x={x-size} y={y} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges"/>
            <rect x={x+size} y={y} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges"/>
            <rect x={x} y={y-size} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges"/>
            <rect x={x} y={y+size} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges"/>
          </>}
        </g>
      ))}
      {meteor>0&&<g key={meteor} className="shooting-star">
        <line x1="890" y1="68" x2="780" y2="128" stroke="#e8f3ff" strokeWidth="3" strokeLinecap="square"/>
        <rect x="778" y="126" width="4" height="4" fill="#ffffff" shapeRendering="crispEdges"/>
      </g>}
    </g>

    {/* Rain atmosphere across Day, Afternoon, and Night */}
    <g className={'breeze-layer rain-layer'+(intensity==='storm'?' storm':'')} data-active={raining} mask="url(#room-rain-mask)">
      <rect x="0" y="49" width="1672" height="756" fill="url(#room-rain-veil)"/>
      {intensity==='storm'&&<rect className="storm-flash" x="0" y="49" width="1672" height="756" fill="#e8f4ff"/>}
      <g className="rain-far" stroke={rainColor} strokeWidth="1.8" strokeLinecap="square" opacity=".46">
        {RAIN_FAR.map(([x,y,len,delay],i)=>(
          <line key={i} className="rain-streak-far" style={{'--delay':-delay+'s'} as CSSProperties}
            x1={x} y1={y} x2={x-len*.22} y2={y+len}/>
        ))}
      </g>
      <g className="rain-near" stroke={rainColor} strokeWidth="2.4" strokeLinecap="square" opacity={intensity==='light'?'.58':'.82'}>
        {RAIN_NEAR.map(([x,y,len,delay],i)=>(
          <line key={i} className="rain-streak-near" style={{'--delay':-delay+'s'} as CSSProperties}
            x1={x} y1={y} x2={x-len*.25} y2={y+len}/>
        ))}
      </g>
      {/* Raindrops slowly trickling down the glass */}
      <g className="glass-drops" fill={rainColor}>
        {GLASS_DROPS.map(([x,y,delay],i)=>(
          <g key={i} className="glass-drop" style={{'--delay':delay+'s'} as CSSProperties}>
            <rect x={x} y={y} width="3" height="6" shapeRendering="crispEdges" opacity=".75"/>
            <rect x={x} y={y-6} width="2" height="6" shapeRendering="crispEdges" opacity=".32"/>
          </g>
        ))}
      </g>
      {/* Cute pixel splashes on middle rail & open window sill */}
      <g className="rain-splashes" fill={rainColor}>
        {ROOM_SPLASHES.map(([x,y,delay],i)=>(
          <g key={i} className="sill-splash" style={{'--delay':delay+'s'} as CSSProperties}>
            <rect x={x-5} y={y-3} width="2" height="2" shapeRendering="crispEdges"/>
            <rect x={x} y={y-5} width="2" height="3" shapeRendering="crispEdges"/>
            <rect x={x+5} y={y-3} width="2" height="2" shapeRendering="crispEdges"/>
          </g>
        ))}
      </g>
    </g>

    {flight&&period!=='night'&&!raining&&<g clipPath="url(#upper-glass)">
      <g transform={flight.reverse?'translate(1672 0) scale(-1 1)':undefined}>
        <g className="day-bird"><g transform={'translate(0 '+flight.height+')'}>
          <path className="day-wings" fill={period==='afternoon'?'#6b3d4a':'#364f6c'} shapeRendering="crispEdges"
            d="M0 0h4v2h3v2h3V2h4V0h4v2h-3v2h-3v2H7V5H4V3H1z"/>
        </g></g>
      </g>
    </g>}

    {/* Opening-room shelf & coffee bar living micro-animations */}
    <g className="room-shelf-life">
      {/* Gentle steam rising from espresso machine cups, milk pitcher, and V60 */}
      {ROOM_STEAM.map(([x,y,scale,delay],i)=>(
        <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
          <path
            className="steam-wisp"
            style={{'--delay':delay+'s'} as CSSProperties}
            d="M0 0 h4 v-8 h-3 v-8 h4 v-8 h-3 v-7 h-4 v8 h3 v8 h-4 v8 h3 Z"
            fill={period==='night'?'#dce8ff':'#fffdf8'}
            shapeRendering="crispEdges"
          />
        </g>
      ))}
      {/* Espresso machine warm ready indicator LED */}
      <g className="machine-led">
        <rect x="572" y="756" width="6" height="6" fill={period==='night'?'#ffbe6b':'#7be0a0'} opacity=".32" shapeRendering="crispEdges"/>
        <rect x="574" y="758" width="2" height="2" fill={period==='night'?'#ffe5a8':'#c8ffd8'} shapeRendering="crispEdges"/>
      </g>
      {/* Floating warm café dust motes over the counter & books */}
      {ROOM_MOTES.map(([x,y,size,delay],i)=>(
        <rect
          key={i}
          className="cafe-mote"
          style={{'--delay':delay+'s'} as CSSProperties}
          x={x}
          y={y}
          width={size}
          height={size}
          fill={period==='night'?'#ffe5a3':period==='afternoon'?'#ffdf9e':'#ffffff'}
          shapeRendering="crispEdges"
        />
      ))}
    </g>
  </svg>
}
