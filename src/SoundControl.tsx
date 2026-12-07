import {forwardRef,useImperativeHandle,useRef,useState} from 'react'
import track from '../assets/01. A Day With Coffee.mp3'

export type CafePlayer={startOnEntry:()=>void}

export const SoundControl=forwardRef<CafePlayer>(function SoundControl(_,ref){
  const player=useRef<HTMLAudioElement>(null)
  const silenced=useRef(false)
  const [playing,setPlaying]=useState(false)
  const [message,setMessage]=useState('')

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
    <button className="sound-toggle" type="button" aria-label="Musik kafe" aria-pressed={playing} title={(playing?'Jeda':'Putar')+' · A Day With Coffee'} onClick={toggle} onBlur={()=>setMessage('')}>
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>
        {playing?<path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>:<path d="m16 9 6 6m0-6-6 6"/>}
      </svg>
    </button>
    {message&&<span role="status">{message}</span>}
  </div>
})
