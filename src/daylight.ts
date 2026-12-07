import {useEffect, useRef, useState} from 'react'

export type TimeOfDay = 'day' | 'afternoon' | 'night'
export type SkyMode = 'auto' | TimeOfDay

const ORDER: TimeOfDay[] = ['day', 'afternoon', 'night']

export const SKY_META: Record<TimeOfDay, {label: string, hours: string, theme: string}> = {
  day: {label: 'Pagi', hours: '06.00–15.00', theme: '#7baed1'},
  afternoon: {label: 'Sore', hours: '15.00–18.00', theme: '#c98862'},
  night: {label: 'Malam', hours: '18.00–06.00', theme: '#17284f'},
}

export function getTimeOfDay(date = new Date()): TimeOfDay {
  const hour = date.getHours()
  if (hour >= 6 && hour < 15) return 'day'
  if (hour >= 15 && hour < 18) return 'afternoon'
  return 'night'
}

export function useDaylight() {
  const [clockPeriod, setClockPeriod] = useState<TimeOfDay>(() => getTimeOfDay())
  const [mode, setMode] = useState<SkyMode>('auto')
  const [shifting, setShifting] = useState(false)
  const period: TimeOfDay = mode === 'auto' ? clockPeriod : mode
  const prevPeriod = useRef<TimeOfDay>(period)

  // Keep real-time clock period synced (checks every 15s and on tab focus)
  useEffect(() => {
    const sync = () => setClockPeriod(getTimeOfDay())
    const timer = window.setInterval(sync, 15_000)
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  // Trigger atmospheric transition wave whenever active period changes
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', SKY_META[period].theme)
    if (prevPeriod.current === period) return
    prevPeriod.current = period
    setShifting(true)
    const timer = window.setTimeout(() => setShifting(false), 1950)
    return () => clearTimeout(timer)
  }, [period])

  function cycleMode() {
    setMode(current => {
      if (current === 'auto') {
        // Jump straight to the next time-of-day so the transition plays immediately
        return ORDER[(ORDER.indexOf(clockPeriod) + 1) % ORDER.length]
      }
      const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]
      // Return to auto when completing the full circle back to the real clock period
      return next === clockPeriod ? 'auto' : next
    })
  }

  return {period, mode, shifting, cycleMode}
}
