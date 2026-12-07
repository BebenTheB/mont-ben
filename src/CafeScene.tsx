import type {CSSProperties} from 'react'
import {NotebookArt} from './NotebookArt'
import {WindowBreeze} from './WindowBreeze'
import {CounterBreeze} from './CounterBreeze'
import type {TimeOfDay} from './daylight'
import type {RainIntensity} from './weather'
import roomDay from '../assets/cafe-background-single-spout.png'
import roomAfternoon from '../assets/cafe-room-afternoon.png'
import roomNight from '../assets/cafe-room-night.png'
import counterDay from '../assets/cafe-counter.png'
import counterAfternoon from '../assets/cafe-counter-afternoon.png'
import counterNight from '../assets/cafe-counter-night.png'

const ROOM_LAYERS: {id: TimeOfDay, src: string}[] = [
  {id: 'day', src: roomDay},
  {id: 'afternoon', src: roomAfternoon},
  {id: 'night', src: roomNight},
]

const COUNTER_LAYERS: {id: TimeOfDay, src: string}[] = [
  {id: 'day', src: counterDay},
  {id: 'afternoon', src: counterAfternoon},
  {id: 'night', src: counterNight},
]

const TINY_RIBBONS = ['#d8725a', '#c79a4b', '#5b8fa8', '#a2678a']

export function CafeScene({
  count,
  opening,
  period,
  shifting,
  raining,
  intensity,
}: {
  count: number
  opening: boolean
  period: TimeOfDay
  shifting: boolean
  raining: boolean
  intensity: RainIntensity
}) {
  return <div className="scenery" data-sky={period} data-shifting={shifting} data-rain={raining} aria-hidden="true">
    <div className="world">
      {ROOM_LAYERS.map(layer => (
        <img
          key={layer.id}
          src={layer.src}
          alt=""
          className="room-art sky-layer"
          data-active={period === layer.id}
        />
      ))}
      {opening && <WindowBreeze period={period} raining={raining} intensity={intensity} />}
      <div className="tiny">
        {Array.from({length: Math.min(count, 10)}, (_, i) => (
          <span
            key={i}
            className="tiny-book"
            style={{'--i': i, '--ribbon': TINY_RIBBONS[i % 4]} as CSSProperties}
          >
            <i className="tiny-ribbon" />
            <NotebookArt index={i} />
          </span>
        ))}
      </div>
    </div>
    <div className="counter-wrap">
      <div className="counter-world">
        {COUNTER_LAYERS.map(layer => (
          <img
            key={layer.id}
            src={layer.src}
            alt=""
            className="counter-art sky-layer"
            data-active={period === layer.id}
          />
        ))}
        {!opening && <CounterBreeze period={period} raining={raining} intensity={intensity} />}
      </div>
    </div>
    <div className="sky-wash" />
  </div>
}
