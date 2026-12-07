import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, createReadStream, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { seedStarterRecipes } from './starter-recipes.ts'

const folder = resolve(process.env.BOOK_DATA || 'data')
mkdirSync(folder, {recursive:true})
const db = new DatabaseSync(resolve(folder,'books.sqlite'))
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS books(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS recipes(id INTEGER PRIMARY KEY, book INTEGER NOT NULL REFERENCES books(id), title TEXT NOT NULL, ingredients TEXT NOT NULL, steps TEXT NOT NULL, notes TEXT NOT NULL, photo TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1);`)
if (!db.prepare('PRAGMA table_info(recipes)').all().some(column => column.name === 'extra_photos')) {
  db.exec("ALTER TABLE recipes ADD COLUMN extra_photos TEXT NOT NULL DEFAULT '[]'")
}
db.exec("CREATE TABLE IF NOT EXISTS site_migrations(name TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS deleted_ids(kind TEXT PRIMARY KEY, highest INTEGER NOT NULL)")
db.exec('BEGIN IMMEDIATE')
try {
  const firstStart = db.prepare("INSERT OR IGNORE INTO site_migrations(name) VALUES('initial-books-v1')").run().changes
  if (firstStart && !db.prepare('SELECT id FROM books LIMIT 1').get()) {
    const add = db.prepare('INSERT INTO books(name) VALUES(?)')
    for (const title of ['mont b(en)lanc','the punch','butterscoch sea salt','cocoffee pasget']) add.run(title)
  }
  db.exec('COMMIT')
} catch (error) {
  db.exec('ROLLBACK')
  throw error
}
seedStarterRecipes(db)
const root = resolve('dist')
const mime = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.otf':'font/otf'}
const fail = (status:number, message:string) => { throw Object.assign(new Error(message),{status}) }
const server = createServer(async (req,res) => {
  const json = (v:unknown) => { res.setHeader('Content-Type','application/json'); res.end(JSON.stringify(v)) }
  try {
    const path = new URL(req.url || '/', 'http://localhost').pathname
    if (!path.startsWith('/api/')) {
      const file = resolve(root,'.'+decodeURIComponent(path === '/' ? '/index.html' : path))
      const stat = file.startsWith(root+sep) ? statSync(file,{throwIfNoEntry:false}) : undefined
      if (!stat?.isFile()) return fail(404,'File tidak ditemukan.')
      const type = mime[extname(file)] || 'application/octet-stream'
      res.setHeader('Content-Type',type)
      res.setHeader('Accept-Ranges','bytes')
      const range = req.headers.range
      if (range && range.startsWith('bytes=')) {
        const [rawStart, rawEnd] = range.slice(6).split('-')
        const start = rawStart ? Number(rawStart) : 0
        const end = rawEnd ? Math.min(Number(rawEnd), stat.size - 1) : stat.size - 1
        if (Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start <= end && end < stat.size) {
          res.statusCode = 206
          res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`)
          res.setHeader('Content-Length', String(end - start + 1))
          createReadStream(file, {start, end}).pipe(res); return
        }
      }
      res.setHeader('Content-Length', String(stat.size))
      createReadStream(file).pipe(res); return
    }
    res.setHeader('Cache-Control','no-store')
    const match = path.match(/^\/api\/(books|recipes)(?:\/(\d+))?$/)
    if (!match) return fail(404,'Tidak ditemukan.')
    const [,kind,key] = match, id = Number(key)
    if (req.method === 'GET') {
      if (kind === 'books' && !id) return json(db.prepare('SELECT * FROM books ORDER BY id').all())
      if (kind === 'books') {
        if (!db.prepare('SELECT id FROM books WHERE id=?').get(id)) return fail(404,'Buku tidak ditemukan.')
        return json(db.prepare('SELECT id,title FROM recipes WHERE book=? ORDER BY id').all(id))
      }
      const row=db.prepare('SELECT * FROM recipes WHERE id=?').get(id) || fail(404,'Resep tidak ditemukan.')
      const {extra_photos, ...recipe}=row
      const source = db.prepare('SELECT label,url FROM recipe_sources WHERE recipe=?').get(id)
      return json({...recipe,source,photos:[recipe.photo,...JSON.parse(extra_photos)].filter(Boolean)})
    }
    if (req.method === 'DELETE' && kind === 'books' && id) {
      db.exec('BEGIN IMMEDIATE')
      try {
        // Existing databases use INTEGER PRIMARY KEY. Keep deleted IDs out of
        // circulation so an open tab cannot edit a replacement book or recipe.
        const book = db.prepare('SELECT id FROM books WHERE id=?').get(id)
        if (book) {
          const saveHighest = db.prepare('INSERT INTO deleted_ids(kind,highest) VALUES(?,?) ON CONFLICT(kind) DO UPDATE SET highest=max(highest,excluded.highest)')
          saveHighest.run('books',id)
          const last = db.prepare('SELECT max(id) AS id FROM recipes WHERE book=?').get(id)
          if (last?.id) saveHighest.run('recipes',last.id)
          db.prepare('DELETE FROM recipes WHERE book=?').run(id)
          db.prepare('DELETE FROM books WHERE id=?').run(id)
        }
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
      return json({id})
    }
    if (req.method !== (id?'PUT':'POST')) return fail(405,'Metode tidak tersedia.')
    if (!req.headers['content-type']?.startsWith('application/json')) return fail(415,'Gunakan JSON.')
    const chunks = []; let size = 0
    for await (const chunk of req) {size+=chunk.length; if(size>23_000_000) return fail(413,'Foto terlalu besar.'); chunks.push(chunk)}
    let body
    try {body=JSON.parse(Buffer.concat(chunks).toString())} catch {return fail(400,'Data tidak valid.')}
    const field = (name:string, limit:number, required=false) => {
      const v=body?.[name]
      if(typeof v!=='string'||v.length>limit||(required&&!v.trim())) return fail(400,'Periksa isian '+name+'.')
      return v.trim()
    }
    if(kind==='books') {
      const name=field('name',80,true)
      if(id) {if(!db.prepare('UPDATE books SET name=? WHERE id=?').run(name,id).changes) return fail(404,'Buku tidak ditemukan.'); return json({id})}
      return json({id:Number(db.prepare(`INSERT INTO books(id,name)
        SELECT 1+max(coalesce(max(id),0),coalesce((SELECT highest FROM deleted_ids WHERE kind='books'),0)),? FROM books`).run(name).lastInsertRowid)})
    }
    const values=['title','ingredients','steps','notes'].map((k,i)=>field(k,[120,30000,30000,30000][i],i===0))
    const legacy=body.photos===undefined
    const photos=legacy?[field('photo',7400000)].filter(Boolean):body.photos
    if(!Array.isArray(photos)||photos.length>3)return fail(400,'Maksimal tiga foto per resep.')
    for(const photo of photos){
      if(typeof photo!=='string'||photo.length>7400000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(photo))return fail(400,'Format atau ukuran foto tidak tersedia.')
    }
    values.push(photos[0]||'')
    const extras=legacy && id ? null : JSON.stringify(photos.slice(1))
    if(id) {
      if(!db.prepare('UPDATE recipes SET title=?,ingredients=?,steps=?,notes=?,photo=?,extra_photos=COALESCE(?,extra_photos),revision=revision+1 WHERE id=? AND revision=?').run(...values,extras,id,body.revision).changes) return fail(409,'Resep sudah diubah. Buka kembali resep untuk melihat versi terbaru.')
      return json({id})
    }
    if(!Number.isInteger(body.book)||!db.prepare('SELECT id FROM books WHERE id=?').get(body.book)) return fail(400,'Pilih buku.')
    return json({id:Number(db.prepare(`INSERT INTO recipes(id,title,ingredients,steps,notes,photo,extra_photos,book)
      SELECT 1+max(coalesce(max(id),0),coalesce((SELECT highest FROM deleted_ids WHERE kind='recipes'),0)),?,?,?,?,?,?,? FROM recipes`).run(...values,extras,body.book).lastInsertRowid)})
  } catch(e) {res.statusCode=e.status || 500; json({error:e.status?e.message:'Gagal menyimpan atau membaca data.'})}
})

const host = process.env.HOST || '127.0.0.1'
let port = Number(process.env.PORT || 4173)
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE' && !process.env.PORT && port === 4173) {
    console.log('Port 4173 sedang dipakai. Mencari port kosong…')
    port = 0
    server.listen(port, host)
    return
  }
  console.error('Gagal menjalankan Buku Kopi:', error.message)
  process.exitCode = 1
})
server.once('listening', () => {
  const address = server.address()
  if (address && typeof address !== 'string') {
    const hostname = address.family === 'IPv6' ? '[' + address.address + ']' : address.address
    console.log('Buka Buku Kopi di http://' + hostname + ':' + address.port)
  }
})
server.listen(port, host)
