import {useEffect, useRef} from 'react'
import {CoverPrint} from './NotebookArt'
import './bookMotion.css'

type OpeningProps = {name:string, index:number, onOpened:()=>void}

export function BookOpening({name,index,onOpened}:OpeningProps) {
  const finish = useRef(onOpened)
  finish.current = onOpened
  useEffect(()=>{
    const fallback=window.setTimeout(()=>finish.current(),1750)
    return ()=>clearTimeout(fallback)
  },[])

  return <div className="book-opening" aria-hidden="true"
    onAnimationEnd={event=>{
      if(event.target===event.currentTarget && event.animationName==='finish-opening')finish.current()
    }}>
    <div className="opening-leaf"/>
    <div className="opening-board">
      <div className="outer-cover"><CoverPrint index={index}/><span>{name}</span></div>
      <div className="inner-cover"/>
    </div>
  </div>
}
