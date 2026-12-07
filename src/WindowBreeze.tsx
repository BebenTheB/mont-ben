import {useEffect, useState, type CSSProperties} from 'react'
import roomDay from '../assets/cafe-background-single-spout.png'
import roomAfternoon from '../assets/cafe-room-afternoon.png'
import roomNight from '../assets/cafe-room-night.png'
import type {TimeOfDay} from './daylight'
import './WindowBreeze.css'

// Coordinates are in the native café illustration (1672x941). Each opening has its own
// moving patch so the window frame and everything on the counter stay still.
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

type Flight = {height:number,reverse:boolean}

export function WindowBreeze({period}:{period:TimeOfDay}) {
  const [flight,setFlight]=useState<Flight|null>(null)
  const [meteor,setMeteor]=useState<number>(0)

  useEffect(()=>{
    if(period==='night'){setFlight(null);return}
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
  },[period])

  useEffect(()=>{
    if(period!=='night'){setMeteor(0);return}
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
  },[period])

  return <svg className="cafe-weather" viewBox="0 0 1672 941" aria-hidden="true">
    <defs>
      {TEXTURES.map(t=><image key={t.id} id={'room-tex-'+t.id} href={t.href} width="1672" height="941"/>)}
      <clipPath id="upper-glass">
        {panes.map(([x,width])=><rect key={x} x={x} y="49" width={width} height="248"/>)}
      </clipPath>
      <clipPath id="full-room-glass">
        {panes.map(([x,width])=><g key={x}>
          <rect x={x} y="49" width={width} height="248"/>
          <rect x={x} y="315" width={width} height="470"/>
        </g>)}
      </clipPath>
      <linearGradient id="sky-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="448" y2="506">
        <stop stopColor="white"/><stop offset="1" stopColor="black"/>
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
        <use href={'#room-tex-'+t.id} className={'canopy canopy-'+index}/>
      </g>)}
    </g>)}

    <g className="breeze-layer sunbeams" data-active={period==='afternoon'} clipPath="url(#full-room-glass)">
      <polygon className="sun-ray ray-1" points="160,49 410,49 690,785 410,785" fill="url(#sunset-beam)"/>
      <polygon className="sun-ray ray-2" points="620,49 860,49 1160,785 890,785" fill="url(#sunset-beam)"/>
      <polygon className="sun-ray ray-3" points="1160,49 1380,49 1620,785 1380,785" fill="url(#sunset-beam)"/>
    </g>

    <g className="breeze-layer night-stars" data-active={period==='night'} clipPath="url(#upper-glass)">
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

    {flight&&period!=='night'&&<g clipPath="url(#upper-glass)">
      <g transform={flight.reverse?'translate(1672 0) scale(-1 1)':undefined}>
        <g className="day-bird"><g transform={'translate(0 '+flight.height+')'}>
          <path className="day-wings" fill={period==='afternoon'?'#6b3d4a':'#364f6c'} shapeRendering="crispEdges"
            d="M0 0h4v2h3v2h3V2h4V0h4v2h-3v2h-3v2H7V5H4V3H1z"/>
        </g></g>
      </g>
    </g>}
  </svg>
}
