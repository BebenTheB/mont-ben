import {SKY_META, type SkyMode, type TimeOfDay} from './daylight'

export function SkyControl({
  period,
  mode,
  onCycle,
}: {
  period: TimeOfDay
  mode: SkyMode
  onCycle: () => void
}) {
  const meta = SKY_META[period]
  const label = mode === 'auto'
    ? `Suasana otomatis · ${meta.label} (${meta.hours}) — klik untuk pratinjau waktu lain`
    : `Pratinjau ${meta.label} (${meta.hours}) — klik untuk ganti suasana`

  return <button
    className="sky-toggle"
    type="button"
    data-mode={mode}
    aria-label={label}
    title={label}
    onClick={onCycle}
  >
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {period === 'day' && <>
        <circle cx="12" cy="12" r="4" fill="currentColor" />
        <path d="M12 2.5v2.5M12 19v2.5M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M2.5 12H5M19 12h2.5M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8" />
      </>}
      {period === 'afternoon' && <>
        <path d="M12 4v2.5M5.6 6.6l1.8 1.8M18.4 6.6l-1.8 1.8" />
        <path d="M7.5 15a4.5 4.5 0 0 1 9 0" fill="currentColor" />
        <path d="M3 15.5h18M6 19h12" />
      </>}
      {period === 'night' && <>
        <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" fill="currentColor" />
        <path d="M17.5 4.5v3M16 6h3" />
      </>}
    </svg>
    <span className="sky-label">{mode === 'auto' ? meta.label : `${meta.label} · Pratinjau`}</span>
  </button>
}
