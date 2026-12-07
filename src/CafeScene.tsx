import {NotebookArt} from './NotebookArt'
import {WindowBreeze} from './WindowBreeze'
import {CounterBreeze} from './CounterBreeze'
import type {TimeOfDay} from './daylight'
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

export function CafeScene({
  count,
  opening,
  period,
  shifting,
}: {
  count: number
  opening: boolean
  period: TimeOfDay
  shifting: boolean
}) {
  return <div className="scenery" data-sky={period} data-shifting={shifting} aria-hidden="true">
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
      {opening && <WindowBreeze period={period} />}
      <div className="tiny">
        {Array.from({length: Math.min(count, 10)}, (_, i) => <NotebookArt index={i} key={i} />)}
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
        {!opening && <CounterBreeze period={period} />}
      </div>
    </div>
    <div className="sky-wash" />
  </div>
}
