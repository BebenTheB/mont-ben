import {useEffect, useState, type CSSProperties} from 'react'
import counterDay from '../assets/cafe-counter.png'
import counterAfternoon from '../assets/cafe-counter-afternoon.png'
import counterNight from '../assets/cafe-counter-night.png'
import type {TimeOfDay} from './daylight'
import './WindowBreeze.css'

// Coordinates measured from the 1672x941 counter art so clouds, trees, stars,
// and sunbeams move strictly inside the three window panes without disturbing
// the frames, coffee gear, cable, or counter surface.
const counterPanes = [[0, 112], [199, 1280], [1560, 112]] as const

const counterCrowns = [
  'M200 412L238 394 282 406 335 385 390 398 442 382 496 396 520 432 518 536 200 536Z',
  'M490 404L548 380 612 392 674 374 736 390 792 378 836 402 840 536 488 536Z',
  'M815 402L866 382 924 396 984 376 1046 392 1102 384 1148 408 1148 536 812 536Z',
  'M1126 406L1178 386 1236 398 1292 382 1352 396 1412 384 1468 398 1474 514 1340 518 1320 536 1124 536Z',
]

const TEXTURES: {id: TimeOfDay, href: string}[] = [
  {id: 'day', href: counterDay},
  {id: 'afternoon', href: counterAfternoon},
  {id: 'night', href: counterNight},
]

const COUNTER_STARS: [number, number, number, number][] = [
  [36, 48, 3, .4], [78, 124, 2, 1.9],
  [262, 42, 3, 1.1], [380, 96, 4, .2], [530, 38, 3, 2.3], [648, 118, 2, 1.4],
  [792, 46, 4, .8], [912, 108, 3, 2.6], [1044, 52, 2, 1.7], [1174, 92, 4, .5],
  [1290, 44, 3, 2.1], [1408, 104, 2, 1.3],
  [1604, 58, 3, .9], [1642, 140, 2, 2.5],
]

const FIREFLIES: [number, number, number][] = [
  [310, 468, 0], [545, 442, 1.4], [760, 478, 2.7], [1010, 452, .8], [1235, 472, 2.1],
]

const DUST_MOTES: [number, number, number, number][] = [
  [275, 290, 4, 0], [450, 360, 3, 1.8], [620, 260, 4, 3.2],
  [840, 330, 3, .9], [1060, 275, 4, 2.4], [1240, 345, 3, 4.1],
  [380, 620, 3, 1.3], [960, 640, 3, 2.9], [1340, 610, 4, .5],
]

const PITCHER_STEAM: [number, number, number][] = [
  [164, 576, 0], [178, 568, 1.3], [192, 578, 2.6],
]

type Flight = {height: number, reverse: boolean}

export function CounterBreeze({period}: {period: TimeOfDay}) {
  const [flight, setFlight] = useState<Flight | null>(null)
  const [meteor, setMeteor] = useState<number>(0)

  useEffect(() => {
    if (period === 'night') { setFlight(null); return }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number
    function schedule(first: boolean) {
      clearTimeout(timer)
      setFlight(null)
      if (motion.matches || document.hidden) return
      const wait = first ? 2600 + Math.random() * 3200 : 28000 + Math.random() * 55000
      timer = window.setTimeout(() => {
        setFlight({height: 36 + Math.random() * 100, reverse: Math.random() < .5})
        timer = window.setTimeout(() => schedule(false), 12000)
      }, wait)
    }
    const restart = () => schedule(true)
    restart()
    motion.addEventListener('change', restart)
    document.addEventListener('visibilitychange', restart)
    return () => {
      clearTimeout(timer)
      motion.removeEventListener('change', restart)
      document.removeEventListener('visibilitychange', restart)
    }
  }, [period])

  useEffect(() => {
    if (period !== 'night') { setMeteor(0); return }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number
    function schedule(first: boolean) {
      clearTimeout(timer)
      if (motion.matches || document.hidden) return
      const wait = first ? 3500 + Math.random() * 3500 : 16000 + Math.random() * 24000
      timer = window.setTimeout(() => {
        setMeteor(n => n + 1)
        timer = window.setTimeout(() => schedule(false), 2600)
      }, wait)
    }
    const restart = () => schedule(true)
    restart()
    motion.addEventListener('change', restart)
    document.addEventListener('visibilitychange', restart)
    return () => {
      clearTimeout(timer)
      motion.removeEventListener('change', restart)
      document.removeEventListener('visibilitychange', restart)
    }
  }, [period])

  return <svg className="cafe-weather counter-weather" viewBox="0 0 1672 941" aria-hidden="true">
    <defs>
      {TEXTURES.map(t => <image key={t.id} id={'counter-tex-' + t.id} href={t.href} width="1672" height="941" />)}
      <clipPath id="counter-glass">
        {counterPanes.map(([x, width]) => <rect key={x} x={x} y="0" width={width} height="537" />)}
      </clipPath>
      <clipPath id="counter-upper-sky">
        {counterPanes.map(([x, width]) => <rect key={x} x={x} y="0" width={width} height="158" />)}
      </clipPath>
      <linearGradient id="csky-top-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="112" y2="156">
        <stop stopColor="white" /><stop offset="1" stopColor="black" />
      </linearGradient>
      <linearGradient id="csky-mid-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="204" y2="262">
        <stop stopColor="white" /><stop offset="1" stopColor="black" />
      </linearGradient>
      <linearGradient id="csky-side-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="184" y2="242">
        <stop stopColor="white" /><stop offset="1" stopColor="black" />
      </linearGradient>
      <linearGradient id="counter-sunset-beam" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffe19c" stopOpacity="0" />
        <stop offset="48%" stopColor="#ffcb7a" stopOpacity=".24" />
        <stop offset="100%" stopColor="#ff9e59" stopOpacity="0" />
      </linearGradient>
      <mask id="counter-sky-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="270">
        {/* Left & right side panes */}
        <rect x="0" y="0" width="112" height="186" fill="white" />
        <rect x="0" y="186" width="112" height="58" fill="url(#csky-side-fade)" />
        <rect x="1560" y="0" width="112" height="186" fill="white" />
        <rect x="1560" y="186" width="112" height="58" fill="url(#csky-side-fade)" />
        {/* Center pane upper band (clears tall buildings & radio tower) */}
        <rect x="199" y="0" width="1280" height="114" fill="white" />
        <rect x="199" y="114" width="1280" height="44" fill="url(#csky-top-fade)" />
        {/* Center open-sky window between left apartments and right tower */}
        <rect x="438" y="110" width="814" height="96" fill="white" />
        <rect x="438" y="206" width="814" height="58" fill="url(#csky-mid-fade)" />
      </mask>
      {counterCrowns.map((outline, index) => <clipPath key={index} id={'ccrown-' + index}><path d={outline} /></clipPath>)}
    </defs>

    {TEXTURES.map(t => <g key={t.id} className="breeze-layer" data-active={period === t.id}>
      <g mask="url(#counter-sky-mask)">
        {counterPanes.map(([x, width]) => (
          <svg key={x} x={x} width={width} height="270" overflow="hidden" viewBox={'0 0 ' + width + ' 270'}>
            <g className="sky-current counter-sky-current" style={{'--drift': Math.min(54, width * .085) + 'px'} as CSSProperties}>
              <g transform="scale(1.16 1)"><use href={'#counter-tex-' + t.id} x={-x} /></g>
            </g>
          </svg>
        ))}
      </g>
      {counterCrowns.map((_, index) => (
        <g key={index} clipPath={'url(#ccrown-' + index + ')'}>
          <use href={'#counter-tex-' + t.id} className={'canopy canopy-' + (index % 3)} />
        </g>
      ))}
    </g>)}

    <g className="breeze-layer sunbeams" data-active={period === 'afternoon'} clipPath="url(#counter-glass)">
      <polygon className="sun-ray ray-1" points="230,0 520,0 820,537 510,537" fill="url(#counter-sunset-beam)" />
      <polygon className="sun-ray ray-2" points="780,0 1080,0 1380,537 1060,537" fill="url(#counter-sunset-beam)" />
    </g>

    <g className="breeze-layer night-stars" data-active={period === 'night'}>
      <g clipPath="url(#counter-upper-sky)">
        {COUNTER_STARS.map(([x, y, size, delay], i) => (
          <g key={i} className="twinkle-star" style={{'--delay': delay + 's'} as CSSProperties}>
            <rect x={x} y={y} width={size} height={size} fill="#f4f8ff" shapeRendering="crispEdges" />
            {size >= 3 && <>
              <rect x={x - size} y={y} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges" />
              <rect x={x + size} y={y} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges" />
              <rect x={x} y={y - size} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges" />
              <rect x={x} y={y + size} width={size} height={size} fill="#b9d6ff" opacity=".55" shapeRendering="crispEdges" />
            </>}
          </g>
        ))}
        {meteor > 0 && <g key={meteor} className="shooting-star">
          <line x1="1040" y1="22" x2="900" y2="96" stroke="#ebf5ff" strokeWidth="3" strokeLinecap="square" />
          <rect x="898" y="94" width="4" height="4" fill="#ffffff" shapeRendering="crispEdges" />
        </g>}
      </g>
      <g clipPath="url(#counter-glass)">
        {FIREFLIES.map(([x, y, delay], i) => (
          <rect
            key={i}
            className="night-firefly"
            style={{'--delay': delay + 's'} as CSSProperties}
            x={x}
            y={y}
            width="4"
            height="4"
            fill="#ffe699"
            shapeRendering="crispEdges"
          />
        ))}
      </g>
    </g>

    {flight && period !== 'night' && <g clipPath="url(#counter-upper-sky)">
      <g transform={flight.reverse ? 'translate(1672 0) scale(-1 1)' : undefined}>
        <g className="day-bird"><g transform={'translate(0 ' + flight.height + ')'}>
          <path className="day-wings" fill={period === 'afternoon' ? '#6b3d4a' : '#364f6c'} shapeRendering="crispEdges"
            d="M0 0h5v2h4v3h4V2h5V0h5v2h-4v3h-4v2H9V6H5V3H1z" />
        </g></g>
      </g>
    </g>}

    {/* Subtle floating café dust motes & gentle coffee steam from left milk pitcher */}
    <g className="counter-motes">
      {DUST_MOTES.map(([x, y, size, delay], i) => (
        <rect
          key={i}
          className="cafe-mote"
          style={{'--delay': delay + 's'} as CSSProperties}
          x={x}
          y={y}
          width={size}
          height={size}
          fill={period === 'night' ? '#ffe5a3' : period === 'afternoon' ? '#ffdf9e' : '#ffffff'}
          shapeRendering="crispEdges"
        />
      ))}
    </g>
    <g className="pitcher-steam">
      {PITCHER_STEAM.map(([x, y, delay], i) => (
        <path
          key={i}
          className="steam-wisp"
          style={{'--delay': delay + 's'} as CSSProperties}
          d={`M${x} ${y} h6 v-12 h-4 v-12 h6 v-12 h-4 v-10 h-6 v12 h4 v12 h-6 v12 h4 Z`}
          fill={period === 'night' ? '#dce8ff' : '#fffdf8'}
          shapeRendering="crispEdges"
        />
      ))}
    </g>
  </svg>
}
