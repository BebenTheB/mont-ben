import prints from '../assets/notebook-prints.png'
import notebooks from '../assets/modern-notebooks.png'

const covers = [
  {x:659, edge:749, top:695, tip:758, color:'#758fa8'},
  {x:749, edge:832, top:779, tip:844, color:'#8a9b84'},
  {x:832, edge:914, top:856, tip:920, color:'#d6997d'},
  {x:914, edge:996, top:936, tip:1001, color:'#44516c'},
]
export function coverColor(index:number) {return covers[index % covers.length].color}

export function CoverPrint({index}:{index:number}) {
  const column=index%2
  const row=Math.floor(index%4/2)
  return <svg className="cover-print" aria-hidden="true"
    viewBox={`${column*768} ${row*512} 768 512`} preserveAspectRatio="xMidYMid slice">
    <image href={prints} width="1536" height="1024"/>
  </svg>
}

// A single texture contains the approved illustration. Each viewport selects
// a spine and reuses a blank section of its own cloth beneath the editable title.
export function NotebookArt({index}:{index:number}) {
  const {x,edge,tip}=covers[index % covers.length]
  const width=tip-x
  return <svg aria-hidden="true" className="notebook-art" viewBox={`${x} 305 ${width} 489`} preserveAspectRatio="none">
    <g clipPath={`url(#spine-cut-${index%4})`}>
      <use href="#notebook-texture"/>
      <svg x={x+4} y={376} width={edge-x-9} height={300} viewBox={`${x+4} 679 ${edge-x-9} 93`} preserveAspectRatio="none">
        <use href="#notebook-texture"/>
      </svg>
    </g>
  </svg>
}
export function NotebookTexture(){
  return <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}><defs>
    <>{covers.map(({x,edge,top,tip},i)=><clipPath key={i} id={`spine-cut-${i}`}><path d={`M${x} 340 L${top} 307 L${tip} 307 L${edge} 343 V788 L${edge-3} 793 H${x+3} L${x} 790 Z`}/></clipPath>)}</>
    <image id="notebook-texture" href={notebooks} width="1672" height="941"/>
  </defs></svg>
}
