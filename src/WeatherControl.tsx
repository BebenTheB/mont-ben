import type {BandungForecast, WeatherMode} from './weather'

export function WeatherControl({
  raining,
  mode,
  forecast,
  onCycle,
}: {
  raining: boolean
  mode: WeatherMode
  forecast: BandungForecast
  onCycle: () => void
}) {
  const shortLabel = mode === 'auto'
    ? (raining ? 'Hujan · BDG' : 'BDG')
    : (raining ? 'Hujan · Pratinjau' : 'Cerah · Pratinjau')

  const title = mode === 'auto'
    ? `${forecast.summary} — klik untuk pratinjau hujan / cerah`
    : `Pratinjau ${raining ? 'Hujan' : 'Cerah'} (${forecast.summary}) — klik untuk ganti`

  return <button
    className="weather-toggle"
    type="button"
    data-rain={raining}
    data-mode={mode}
    aria-label={title}
    title={title}
    onClick={onCycle}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 15a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.3 8.5 3.5 3.5 0 0 1 17.5 15Z" fill={raining ? 'currentColor' : 'none'} fillOpacity={raining ? '.22' : '0'} />
      {raining ? <>
        <path d="M8.5 18.2 7.5 21M12.5 18.2 11.5 21M16.5 18.2 15.5 21" />
      </> : <>
        <path d="M12 3v1.5M5.5 5.5l1 1M18.5 5.5l-1 1" />
      </>}
    </svg>
    <span className="sky-label">{shortLabel}</span>
  </button>
}
