import {useEffect, useState} from 'react'

export type WeatherMode = 'auto' | 'rain' | 'clear'
export type RainIntensity = 'none' | 'light' | 'heavy' | 'storm'

export type BandungForecast = {
  raining: boolean
  intensity: RainIntensity
  temp: number | null
  prob: number | null
  summary: string
  status: 'loading' | 'live' | 'fallback'
}

const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99])
const HEAVY_CODES = new Set([63, 65, 67, 81, 82, 95, 96, 99])
const STORM_CODES = new Set([95, 96, 99])

const BANDUNG_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-6.9175&longitude=107.6191' +
  '&current=temperature_2m,weather_code,rain,showers,precipitation' +
  '&hourly=precipitation_probability,weather_code&forecast_hours=2&timezone=Asia%2FJakarta'

function describeCode(code: number): string {
  if (STORM_CODES.has(code)) return 'Badai petir'
  if (HEAVY_CODES.has(code)) return 'Hujan deras'
  if (code >= 51 && code <= 57) return 'Gerimis'
  if (RAIN_CODES.has(code)) return 'Hujan'
  if (code === 0) return 'Cerah'
  if (code <= 3) return 'Berawan'
  if (code === 45 || code === 48) return 'Berkabut'
  return 'Berawan'
}

export function useBandungWeather() {
  const [mode, setMode] = useState<WeatherMode>('auto')
  const [forecast, setForecast] = useState<BandungForecast>({
    raining: false,
    intensity: 'none',
    temp: null,
    prob: null,
    summary: 'Memeriksa cuaca Bandung…',
    status: 'loading',
  })

  useEffect(() => {
    let active = true
    async function check() {
      try {
        const res = await fetch(BANDUNG_URL, {cache: 'no-store'})
        if (!res.ok) throw new Error('HTTP ' + res.status)
        const data = await res.json()
        const cur = data?.current || {}
        const code = Number(cur.weather_code ?? 0)
        const rainMm = Number(cur.rain ?? 0) + Number(cur.showers ?? 0) + Number(cur.precipitation ?? 0)
        const temp = typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null
        const hourlyProbs: number[] = Array.isArray(data?.hourly?.precipitation_probability)
          ? data.hourly.precipitation_probability.map(Number)
          : []
        const hourlyCodes: number[] = Array.isArray(data?.hourly?.weather_code)
          ? data.hourly.weather_code.map(Number)
          : []
        const maxProb = hourlyProbs.length ? Math.max(...hourlyProbs) : null

        const currentRain = RAIN_CODES.has(code) || rainMm > 0
        const predictedRain = hourlyCodes.some(c => RAIN_CODES.has(c)) || (maxProb !== null && maxProb >= 55)
        const raining = currentRain || predictedRain

        let intensity: RainIntensity = 'none'
        if (STORM_CODES.has(code) || hourlyCodes.some(c => STORM_CODES.has(c))) {
          intensity = 'storm'
        } else if (HEAVY_CODES.has(code) || rainMm >= 2.5 || (maxProb !== null && maxProb >= 80)) {
          intensity = 'heavy'
        } else if (raining) {
          intensity = 'light'
        }

        const label = currentRain
          ? describeCode(code)
          : predictedRain
            ? `Prediksi hujan${maxProb !== null ? ` ${maxProb}%` : ''}`
            : describeCode(code)
        const summary = `Bandung · ${label}${temp !== null ? ` (${temp}°C)` : ''}`

        if (active) setForecast({raining, intensity, temp, prob: maxProb, summary, status: 'live'})
      } catch {
        if (active) {
          setForecast(prev =>
            prev.status === 'live'
              ? prev
              : {raining: false, intensity: 'none', temp: null, prob: null, summary: 'Bandung · Offline', status: 'fallback'},
          )
        }
      }
    }

    void check()
    const interval = window.setInterval(() => {
      if (!document.hidden) void check()
    }, 10 * 60 * 1000)
    const onVisible = () => { if (!document.hidden) void check() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const raining = mode === 'auto' ? forecast.raining : mode === 'rain'
  const intensity: RainIntensity =
    mode === 'auto' ? forecast.intensity : mode === 'rain' ? 'heavy' : 'none'

  function cycleWeather() {
    setMode(current => {
      if (current === 'auto') return forecast.raining ? 'clear' : 'rain'
      if (current === 'rain') return forecast.raining ? 'auto' : 'clear'
      return forecast.raining ? 'rain' : 'auto'
    })
  }

  return {raining, intensity, mode, forecast, cycleWeather}
}
