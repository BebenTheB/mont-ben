import {useState,useEffect,useRef,type CSSProperties} from 'react'
import {createRoot} from 'react-dom/client'
import {CafeScene} from './CafeScene'
import {NotebookArt, NotebookTexture, CoverPrint, coverColor} from './NotebookArt'
import {BookOpening} from './BookOpening'
import {SoundControl,type CafePlayer} from './SoundControl'
import {SkyControl} from './SkyControl'
import {WeatherControl} from './WeatherControl'
import {useDaylight} from './daylight'
import {useBandungWeather} from './weather'
import {localApi} from './localLibrary'
import logo from '../assets/logo iflab.png'
import './style.css'
import './bookFont.css'

type Book={id:number,name:string}
type Entry={id:number,title:string}
type Recipe={id?:number,revision?:number,title:string,ingredients:string,steps:string,notes:string,photos:string[],source?:{label:string,url:string}}
const empty:Recipe={title:'',ingredients:'',steps:'',notes:'',photos:[]}
const RIBBON_COLORS=['#d8725a','#c79a4b','#5b8fa8','#a2678a']

function CoffeeDivider(){
  return <div className="coffee-divider" aria-hidden="true">
    <span className="line"/>
    <svg width="26" height="14" viewBox="0 0 26 14" shapeRendering="crispEdges">
      <rect x="2" y="6" width="2" height="2" fill="currentColor" opacity=".55"/>
      <rect x="10" y="2" width="6" height="2" fill="currentColor"/>
      <rect x="8" y="4" width="10" height="6" fill="currentColor"/>
      <rect x="10" y="10" width="6" height="2" fill="currentColor"/>
      <rect x="12" y="4" width="2" height="6" fill="#faf4e6"/>
      <rect x="22" y="6" width="2" height="2" fill="currentColor" opacity=".55"/>
    </svg>
    <span className="line"/>
  </div>
}

function SectionIcon({kind}:{kind:'ingredients'|'steps'|'notes'}){
  return <svg className="sec-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
    {kind==='ingredients'&&<>
      <rect x="4" y="3" width="8" height="2" fill="currentColor"/>
      <rect x="3" y="5" width="10" height="6" fill="currentColor"/>
      <rect x="5" y="11" width="6" height="2" fill="currentColor"/>
      <rect x="7" y="5" width="2" height="6" fill="#faf4e6"/>
    </>}
    {kind==='steps'&&<>
      <rect x="7" y="2" width="2" height="2" fill="currentColor"/>
      <rect x="6" y="4" width="4" height="3" fill="currentColor"/>
      <rect x="5" y="7" width="6" height="4" fill="currentColor"/>
      <rect x="6" y="11" width="4" height="2" fill="currentColor"/>
      <rect x="6" y="7" width="2" height="2" fill="#faf4e6" opacity=".7"/>
    </>}
    {kind==='notes'&&<>
      <rect x="7" y="2" width="2" height="12" fill="currentColor"/>
      <rect x="2" y="7" width="12" height="2" fill="currentColor"/>
      <rect x="5" y="5" width="6" height="6" fill="currentColor"/>
      <rect x="7" y="7" width="2" height="2" fill="#faf4e6"/>
    </>}
  </svg>
}
let useLocalStore = false
async function api<T,>(path:string,method='GET',body?:unknown):Promise<T>{
  if(useLocalStore) return await localApi(path,method,body as Record<string,unknown>|undefined) as T
  try{
    const r=await fetch('./api/'+path,{method,headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined})
    const ct=r.headers.get('content-type')||''
    if(!ct.includes('application/json')){
      useLocalStore=true
      return await localApi(path,method,body as Record<string,unknown>|undefined) as T
    }
    const data=await r.json()
    if(!r.ok)throw new Error(data.error)
    return data
  }catch(err){
    if(err instanceof TypeError){
      useLocalStore=true
      return await localApi(path,method,body as Record<string,unknown>|undefined) as T
    }
    throw err
  }
}
function App(){
  const [books,setBooks]=useState<Book[]>([]),[stage,setStage]=useState<'room'|'shelf'|'book'>('room'),[book,setBook]=useState<Book|null>(null)
  const [entries,setEntries]=useState<Entry[]>([]),[recipe,setRecipe]=useState<Recipe|null>(null),[edit,setEdit]=useState(false),[naming,setNaming]=useState<null|'new'|'rename'>(null),[name,setName]=useState('')
  const [error,setError]=useState(''),[busy,setBusy]=useState(false),[ready,setReady]=useState(false)
  const player=useRef<CafePlayer>(null)
  const {period,mode,shifting,cycleMode}=useDaylight()
  const {raining,intensity,mode:weatherMode,forecast,cycleWeather}=useBandungWeather()
  function enterCafe(){player.current?.startOnEntry();setStage('shelf')}
  const rail=useRef<HTMLDivElement>(null)
  const [picked,setPicked]=useState<number|null>(null)
  const [opening,setOpening]=useState(false)
  const edition=book?(book.id-1)%4:0
  async function run(fn:()=>Promise<void>){setError('');setBusy(true);try{await fn()}catch(e){setError(e instanceof Error?e.message:'Coba lagi.')}finally{setBusy(false)}}
  const refresh=async()=>{setBooks(await api<Book[]>('books'));setReady(true)}
  useEffect(()=>{void run(refresh)},[])
  useEffect(()=>{
    if(stage!=='room'||busy||!ready)return
    function enterShelf(event:KeyboardEvent){
      if(event.defaultPrevented||event.repeat||event.isComposing||event.ctrlKey||event.altKey||event.metaKey)return
      if(event.key.length!==1&&event.key!=='Enter')return
      if((event.key==='Enter'||event.key===' ')&&event.target instanceof Element&&event.target.closest('button'))return
      event.preventDefault()
      enterCafe()
    }
    window.addEventListener('keydown',enterShelf)
    return ()=>window.removeEventListener('keydown',enterShelf)
  },[stage,busy,ready])
  async function openBook(b:Book){
    setPicked(b.id)
    const animate=!window.matchMedia('(prefers-reduced-motion: reduce)').matches
    await run(async()=>{
      const [items]=await Promise.all([
        api<Entry[]>('books/'+b.id),
        animate && new Promise(resolve=>setTimeout(resolve,240)),
      ])
      setEntries(items)
      setBook(b)
      setRecipe(null)
      setEdit(false)
      setOpening(animate)
      setStage('book')
    })
    setPicked(null)
  }
  async function read(id:number){await run(async()=>{setRecipe(await api<Recipe>('recipes/'+id));setEdit(false)})}
  const change=(key:keyof Recipe,value:string)=>setRecipe(v=>v && {...v,[key]:value})
  const index=entries.findIndex(e=>e.id===recipe?.id)
  function leave(){return !edit||window.confirm('Tinggalkan perubahan yang belum disimpan?')}
  function goShelf(){if(leave()){setStage('shelf');setEdit(false);setRecipe(null)}}
  function contents(){if(leave()){setRecipe(null);setEdit(false)}}
  function newRecipe(){setRecipe({...empty});setEdit(true)}
  function save(){if(!book||!recipe)return;void run(async()=>{const {id}=await api<{id:number}>('recipes'+(recipe.id?'/'+recipe.id:''),recipe.id?'PUT':'POST',{title:recipe.title,ingredients:recipe.ingredients,steps:recipe.steps,notes:recipe.notes,photos:recipe.photos,revision:recipe.revision,book:book.id});setEntries(await api<Entry[]>('books/'+book.id));setRecipe(await api<Recipe>('recipes/'+id));setEdit(false)})}
  function titleForm(action:'new'|'rename'){setName(action==='new'?'':book?.name||'');setNaming(action)}
  function saveName(){void run(async()=>{const rename=naming==='rename'&&book;await api('books'+(rename?'/'+book.id:''),rename?'PUT':'POST',{name});await refresh();if(rename)setBook({...book,name:name.trim()});setNaming(null);if(!rename)requestAnimationFrame(()=>rail.current?.scrollTo({left:rail.current.scrollWidth,behavior:'smooth'}))})}
  async function deleteBook(){
    if(!book || busy)return
    const confirmed=window.confirm(`Hapus buku “${book.name}” beserta semua resep dan fotonya? Saat ini ada ${entries.length} resep di daftar isi.`)
    if(!confirmed)return
    await run(async()=>{
      await api('books/'+book.id,'DELETE')
      setBooks(current=>current.filter(item=>item.id!==book.id))
      setBook(null)
      setEntries([])
      setRecipe(null)
      setEdit(false)
      setStage('shelf')
    })
  }
  async function addPhotos(files:File[]){
    if(!recipe || !files.length)return
    await run(async()=>{
      if(files.length+recipe.photos.length>3)throw Error('Maksimal tiga foto per resep.')
      const urls=await Promise.all(files.map(file=>{
        if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('Pilih JPG, PNG atau WebP hingga 5 MB per foto.')
        return new Promise<string>((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result));reader.onerror=()=>no(Error('Gagal membaca foto.'));reader.readAsDataURL(file)})
      }))
      setRecipe(current=>current && {...current,photos:[...current.photos,...urls]})
    })
  }
  return <main className={'stage '+stage} data-sky={period} data-rain={raining} aria-busy={busy}>
    <NotebookTexture/><CafeScene count={books.length} opening={stage==='room'} period={period} shifting={shifting} raining={raining} intensity={intensity}/>
    <header>{stage==='room'?<div className="brand"><img src={logo} alt="IFLAB"/></div>:<button disabled={busy} onClick={()=>stage==='book'?goShelf():setStage('room')}>{stage==='book'?'Kembali ke rak':'Kembali ke kafe'}</button>}<div className="header-controls"><WeatherControl raining={raining} mode={weatherMode} forecast={forecast} onCycle={cycleWeather}/><SkyControl period={period} mode={mode} onCycle={cycleMode}/><SoundControl ref={player} raining={raining}/></div></header>
    {stage==='room'&&<section className="intro" onClick={()=>{if(ready&&!busy)enterCafe()}}><h1>WELCOME</h1><button className="start" disabled={busy} onClick={event=>{event.stopPropagation();if(ready)enterCafe();else void run(refresh)}}>{ready?'PRESS ANY TO SEE':busy?'MEMUAT…':'COBA LAGI'}</button></section>}
    {stage==='shelf'&&<section className="shelf"><div className="tools"><h1>Rak buku</h1>{!books.length&&<span className="empty-shelf">Rak kosong</span>}<button className="add-book" disabled={busy} onClick={()=>titleForm('new')}>+ Buku</button></div><div className="rail" ref={rail}>{books.map((b,i)=><button disabled={busy} key={b.id} className="spine" style={{'--i':i,'--ribbon':RIBBON_COLORS[(b.id-1)%4]} as CSSProperties} data-edition={(b.id-1)%4} data-picked={b.id===picked} title={b.name} onClick={()=>void openBook(b)}><i className="spine-ribbon" aria-hidden="true"/><NotebookArt index={(b.id-1)%4}/><CoverPrint index={(b.id-1)%4}/><span>{b.name}</span></button>)}</div></section>}
    {stage==='book'&&book&&<section className="reading" data-opening={opening} style={{'--binding':coverColor(edition),'--ribbon':RIBBON_COLORS[edition]} as CSSProperties}><div className="booktools" inert={opening}><button disabled={busy} onClick={contents}>Daftar isi</button>{recipe&&!edit&&<button disabled={busy} onClick={()=>setEdit(true)}>Edit resep</button>}{!recipe&&<div className="book-actions"><button disabled={busy} onClick={()=>titleForm('rename')}>Ubah judul buku</button><button className="danger" disabled={busy} onClick={()=>void deleteBook()}>Hapus buku</button></div>}</div>
    <div className="book-desk"><article className="spread" inert={opening} key={recipe?.id??(recipe?'new':'contents')}><span className="book-ribbon" aria-hidden="true"/><span className="book-seam" aria-hidden="true"/><section className="page left">
      {!recipe?<><div className="page-meta"><small className="book-stamp">EDISI {String(book.id).padStart(2,'0')} · BUKU RESEP</small><small className="page-num">{entries.length} resep</small></div><h1>{book.name}</h1><CoffeeDivider/><h2>Daftar isi</h2><div className="toc-list">{entries.map((e,i)=><button className="entry" disabled={busy} key={e.id} onClick={()=>void read(e.id)}><span>{e.title}</span><i className="dots" aria-hidden="true"/><em>{String(i+1).padStart(2,'0')}</em></button>)}</div>{!entries.length&&<p className="empty-note">Belum ada resep di buku ini.</p>}<button className="write-btn" onClick={newRecipe}>+ Tulis resep baru</button></>:<>
      <div className="page-meta"><small className="book-stamp">{book.name}</small>{!edit&&index>=0&&<small className="page-num">Hal. {String(index+1).padStart(2,'0')}</small>}</div>{edit?<label>Nama resep<input autoFocus maxLength={120} value={recipe.title} onChange={e=>change('title',e.target.value)}/></label>:<><h1>{recipe.title}</h1><CoffeeDivider/></>}
      {(['ingredients','steps','notes'] as const).map((key,i)=><div key={key} className={!edit&&key==='notes'?'recipe-section tasting-card':'recipe-section'}>{edit?<label>{['Bahan & takaran','Langkah seduh','Catatan rasa'][i]}<textarea maxLength={30000} value={recipe[key]} onChange={e=>change(key,e.target.value)}/></label>:<><h2><SectionIcon kind={key}/>{['Bahan & takaran','Langkah seduh','Catatan rasa'][i]}</h2><p>{recipe[key]||'—'}</p></>}</div>)}
      {recipe.source&&<small className="recipe-source">Adaptasi satu gelas · Referensi <a href={recipe.source.url} target="_blank" rel="noreferrer">{recipe.source.label}</a></small>}
      {edit&&<div className="actions"><button disabled={busy||!recipe.title.trim()} onClick={save}>Simpan resep</button><button disabled={busy} onClick={()=>{if(leave()){if(recipe.id)void read(recipe.id);else contentsAfterCancel()}}}>Batal</button></div>}</>}
    </section><section className="page right">{recipe?<>{recipe.photos.length?<div className="gallery">{recipe.photos.map((url,i)=><figure className="polaroid" key={i}><i className="washi" aria-hidden="true"/><div className="polaroid-frame"><img src={url} alt={(recipe.title||'Foto kopi')+' · '+(i+1)}/></div><figcaption>{recipe.title||'Seduhan'} · #{i+1}</figcaption>{edit&&<button aria-label={'Hapus foto '+(i+1)} disabled={busy} onClick={()=>setRecipe({...recipe,photos:recipe.photos.filter((_,j)=>j!==i)})}>Hapus</button>}</figure>)}</div>:!edit&&<div className="polaroid-empty"><small>Belum ada foto seduhan</small></div>}{edit&&recipe.photos.length<3&&<label className="upload">Tambah foto · {recipe.photos.length}/3<input type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';void addPhotos(files)}}/></label>}</>:<div className="bookplate"><div className="bookplate-card"><i className="washi" aria-hidden="true"/><span className="ex-libris">EX LIBRIS · IFLAB CAFÉ</span><div className="plate-art"><CoverPrint index={edition}/></div><strong className="plate-title">{book.name}</strong><small className="plate-seal">ROAST &amp; BREW ARCHIVE · {entries.length} RESEP</small></div></div>}</section></article>
    {opening&&<BookOpening name={book.name} index={edition} onOpened={()=>setOpening(false)}/>}</div>
    {recipe&&!edit&&<nav><button disabled={busy||index<=0} onClick={()=>void read(entries[index-1].id)}>← Sebelumnya</button><span className="page-counter">{String(index+1).padStart(2,'0')} / {String(entries.length).padStart(2,'0')}</span><button disabled={busy||index===entries.length-1} onClick={()=>void read(entries[index+1].id)}>Berikutnya →</button></nav>}</section>}
    {naming&&<dialog open aria-label="Judul buku"><form onSubmit={e=>{e.preventDefault();saveName()}}><label>{naming==='new'?'Buku baru':'Ubah judul buku'}<input autoFocus required maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><div className="actions"><button disabled={busy||!name.trim()}>Simpan</button><button type="button" disabled={busy} onClick={()=>setNaming(null)}>Batal</button></div></form></dialog>}
    {error&&<div className="error" role="alert">{error} <button onClick={()=>setError('')}>Tutup</button></div>}
  </main>
  function contentsAfterCancel(){setRecipe(null);setEdit(false)}
}
createRoot(document.getElementById('root')!).render(<App/>)


