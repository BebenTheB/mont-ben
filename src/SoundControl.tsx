import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import track from '../assets/01. A Day With Coffee.mp3'

export type CafePlayer={startOnEntry:()=>void}

type RainEngine={ctx:AudioContext,gain:GainNode}

function createRainEngine():RainEngine|null{
  try{
    const AudioCtx=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext
    if(!AudioCtx)return null
    const ctx=new AudioCtx()
    // 3-second seamless pink/brownish filtered noise buffer for soft rain-on-window ambience
    const length=ctx.sampleRate*3
    const buffer=ctx.createBuffer(1,length,ctx.sampleRate)
    const data=buffer.getChannelData(0)
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0
    for(let i=0;i<length;i++){
      const white=Math.random()*2-1
      b0=.99886*b0+white*.0555179
      b1=.99332*b1+white*.0750759
      b2=.96900*b2+white*.1538520
      b3=.86650*b3+white*.3104856
      b4=.55000*b4+white*.5329522
      b5=-.7616*b5-white*.0168980
      data[i]=(b0+b1+b2+b3+b4+b5+b6+white*.5362)*.045
      b6=white*.115926
    }
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    const lowpass=ctx.createBiquadFilter()
    lowpass.type='lowpass'
    lowpass.frequency.value=1650
    const highpass=ctx.createBiquadFilter()
    highpass.type='highpass'
    highpass.frequency.value=260
    const gain=ctx.createGain()
    gain.gain.value=0
    source.connect(highpass)
    highpass.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(ctx.destination)
    source.start()
    return {ctx,gain}
  }catch{
    return null
  }
}

export const SoundControl=forwardRef<CafePlayer,{raining?:boolean}>(function SoundControl({raining=false},ref){
  const player=useRef<HTMLAudioElement>(null)
  const rainEngine=useRef<RainEngine|null>(null)
  const silenced=useRef(false)
  const [playing,setPlaying]=useState(false)
  const [message,setMessage]=useState('')

  useEffect(()=>{
    const shouldPlayRain=playing&&raining
    if(shouldPlayRain&&!rainEngine.current){
      rainEngine.current=createRainEngine()
    }
    const engine=rainEngine.current
    if(!engine)return
    if(shouldPlayRain&&engine.ctx.state==='suspended')void engine.ctx.resume()
    const now=engine.ctx.currentTime
    engine.gain.gain.cancelScheduledValues(now)
    engine.gain.gain.setValueAtTime(engine.gain.gain.value,now)
    engine.gain.gain.linearRampToValueAtTime(shouldPlayRain?.13:0,now+(shouldPlayRain?1.2:.8))
  },[playing,raining])

  useEffect(()=>()=>{
    const engine=rainEngine.current
    rainEngine.current=null
    if(engine)void engine.ctx.close()
  },[])

  async function play(){
    const audio=player.current
    if(!audio||!audio.paused)return
    audio.volume=.35
    try{
      await audio.play()
      setMessage('')
    }catch{
      setMessage('Ketuk ikon suara untuk memutar musik.')
    }
  }
  useImperativeHandle(ref,()=>({startOnEntry(){if(!silenced.current)void play()}}),[])
  function toggle(){
    const audio=player.current
    if(!audio)return
    silenced.current=!audio.paused
    if(silenced.current)audio.pause()
    else void play()
  }
  return <div className="sound-control">
    <audio ref={player} src={track} loop preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>
    <button className="sound-toggle" type="button" aria-label="Musik kafe" aria-pressed={playing} title={(playing?'Jeda':'Putar')+' · A Day With Coffee'+(raining?' + Hujan':'')} onClick={toggle} onBlur={()=>setMessage('')}>
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>
        {playing?<path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>:<path d="m16 9 6 6m0-6-6 6"/>}
      </svg>
    </button>
    {message&&<span role="status">{message}</span>}
  </div>
})
