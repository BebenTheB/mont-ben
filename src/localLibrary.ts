import recipeMont from '../assets/recipe-mont.webp'
import recipeMontVelvet from '../assets/recipe-mont-velvet.webp'
import recipePunch from '../assets/recipe-punch.webp'
import recipePunchHibiscus from '../assets/recipe-punch-hibiscus.webp'
import recipeButterscotch from '../assets/recipe-butterscotch.webp'
import recipeButterscotchShaken from '../assets/recipe-butterscotch-shaken.webp'
import recipeCocoffee from '../assets/recipe-cocoffee.webp'
import recipeCocoffeeCloud from '../assets/recipe-cocoffee-cloud.webp'

type StoredBook = {id: number, name: string}
type StoredRecipe = {
  id: number
  book: number
  title: string
  ingredients: string
  steps: string
  notes: string
  photos: string[]
  revision: number
  source?: {label: string, url: string}
}
type LibraryState = {
  nextBookId: number
  nextRecipeId: number
  books: StoredBook[]
  recipes: StoredRecipe[]
}

const DB_NAME = 'iflab-buku-kopi-v1'
const STORE = 'library'
const KEY = 'state'

function initialSeed(): LibraryState {
  return {
    nextBookId: 5,
    nextRecipeId: 9,
    books: [
      {id: 1, name: 'mont b(en)lanc'},
      {id: 2, name: 'the punch'},
      {id: 3, name: 'butterscoch sea salt'},
      {id: 4, name: 'cocoffee pasget'},
    ],
    recipes: [
      {
        id: 1,
        book: 1,
        title: 'Mont Blanc dengan krim jeruk',
        ingredients: [
          '1 espresso ganda (sekitar 40 ml)',
          '130 ml air dingin',
          '50 ml krim kocok tawar, dingin',
          '½ sdt parutan kulit jeruk',
          'Es batu untuk setengah gelas',
        ].join('\n'),
        steps: [
          '1. Seduh espresso. Sambil menunggu uap panasnya reda, kocok krim sampai sedikit mengental dan masih bisa dituang.',
          '2. Isi gelas dengan es dan air dingin. Tuang espresso, lalu aduk.',
          '3. Tuang krim perlahan melalui punggung sendok supaya mengapung. Parut bagian jingga kulit jeruk langsung di atas krim.',
        ].join('\n\n'),
        notes: 'Cicipi dari bibir gelas agar kopi dan krim masuk dalam satu tegukan. Parut kulit luarnya saja untuk aroma jeruk yang segar.',
        photos: [recipeMont],
        revision: 1,
        source: {label: 'Adore Coffee Roasters · Mont Blanc Coffee', url: 'https://adorecoffee.com.au/blogs/guides/mont-blanc-coffee-recipe'},
      },
      {
        id: 2,
        book: 1,
        title: 'Mont Blanc Hot Velvet Espresso',
        ingredients: [
          '1 double ristretto hangat (35 ml)',
          '60 ml air panas 88 °C',
          '45 ml heavy cream dingin',
          '10 ml sirup vanila ringan',
          'Sejumput parutan biji pala & kulit jeruk segar',
        ].join('\n'),
        steps: [
          '1. Kocok heavy cream dingin dan sirup vanila hingga tekstur lembut seperti yoghurt cair (soft peak tipis).',
          '2. Tuang air panas ke gelas pendek berkaca bening, lalu ekstraksi double ristretto tepat di atasnya agar kremanya utuh.',
          '3. Sendokkan krim dingin perlahan di permukaan kopi panas. Akhiri dengan parutan tipis pala dan kulit jeruk.',
        ].join('\n\n'),
        notes: 'Kontras suhu krim dingin yang lembut dengan ristretto hangat menciptakan sensasi velvet. Cocok dinikmati sore menjelang hujan.',
        photos: [recipeMontVelvet],
        revision: 1,
      },
      {
        id: 3,
        book: 2,
        title: 'Espresso spritz jeruk dan madu',
        ingredients: [
          '1 shot espresso (sekitar 30 ml)',
          '15 ml sari jeruk manis',
          '15 ml sirop madu (madu dan air hangat 1:1)',
          '75 ml air soda tawar dingin',
          '1 potong kulit jeruk dan es batu',
        ].join('\n'),
        steps: [
          '1. Campurkan sirop madu dengan sari jeruk di dasar gelas tinggi. Isi gelas dengan es.',
          '2. Seduh espresso, lalu tuang ke gelas dan aduk sekali.',
          '3. Tambahkan soda perlahan di sisi gelas. Pilin kulit jeruk di atas permukaannya agar minyak aromatiknya keluar.',
        ].join('\n\n'),
        notes: 'Jeruk dan madu memberi rasa asam-manis di awal, lalu kopi terasa di akhir. Sajikan segera selagi soda masih berbuih.',
        photos: [recipePunch],
        revision: 1,
        source: {label: 'Nandan Coffee · Honey Orange Espresso Spritz', url: 'https://www.nandancoffee.com/blogs/brewbooks/honey-orange-espresso-spritz'},
      },
      {
        id: 4,
        book: 2,
        title: 'Berry Hibiscus Coffee Punch',
        ingredients: [
          '60 ml cold brew concentrate (biji washed floral)',
          '70 ml seduhan teh bunga rosella / hibiscus dingin',
          '20 ml sirup beri merah atau stroberi',
          '10 ml perasan jeruk nipis segar',
          '40 ml air soda, es batu bening, irisan jeruk & daun mint',
        ].join('\n'),
        steps: [
          '1. Campur sirup beri, perasan jeruk nipis, dan teh hibiscus dingin di dasar gelas highball.',
          '2. Isi penuh gelas dengan es batu bening, lalu tuang air soda perlahan untuk menjaga buihnya.',
          '3. Apungkan cold brew concentrate lewat punggung sendok agar terbentuk lapisan ruby–kopi yang kontras. Hias dengan irisan jeruk dan daun mint.',
        ].join('\n\n'),
        notes: 'Aroma floral hibiscus dan asam segar beri menonjolkan karakter fruity kopi. Aduk ringan sebelum diteguk agar rasa punch menyatu.',
        photos: [recipePunchHibiscus],
        revision: 1,
      },
      {
        id: 5,
        book: 3,
        title: 'Es latte butterscotch dengan krim garam laut',
        ingredients: [
          '1 espresso ganda (sekitar 40 ml)',
          '20 ml sirop butterscotch',
          '160 ml susu dingin',
          '25 ml krim kocok tawar dingin',
          'Sejumput kecil garam laut halus dan es batu',
        ].join('\n'),
        steps: [
          '1. Campurkan espresso hangat dengan sirop butterscotch sampai larut.',
          '2. Tuang susu ke gelas berisi es, tambahkan campuran kopi, lalu aduk.',
          '3. Kocok krim bersama garam sampai agak kental. Tuang di atas latte dan sajikan.',
        ].join('\n\n'),
        notes: 'Krim garam laut adalah tambahan untuk versi buku ini. Cicipi krimnya sebelum dituang agar rasa asin hanya mengimbangi manis butterscotch.',
        photos: [recipeButterscotch],
        revision: 1,
        source: {label: 'MONIN · Butterscotch Iced Latte', url: 'https://monin.us/products/butterscotch-iced-latte'},
      },
      {
        id: 6,
        book: 3,
        title: 'Salted Butterscotch Oat Shaken Espresso',
        ingredients: [
          '1 double espresso (40 ml)',
          '22 ml saus butterscotch browned-butter',
          '120 ml susu oat barista dingin',
          '1 sejumput garam laut keping (flaky sea salt)',
          'Es batu secukupnya untuk shaker dan gelas saji',
        ].join('\n'),
        steps: [
          '1. Oles tipis sebagian saus butterscotch di dinding dalam gelas bergalur agar membentuk garis karamel keemasan.',
          '2. Kocok kuat double espresso, sisa saus butterscotch, sejumput kecil garam laut, dan es batu di dalam shaker selama 12 detik hingga berbusa tebal.',
          '3. Tuang susu oat dingin ke gelas berisi es, lalu tuang hasil shaken espresso beserta busanya. Taburi kepingan garam laut di atas busa.',
        ].join('\n\n'),
        notes: 'Kocokan cepat menghasilkan micro-foam kopi yang manis-gurih. Susu oat membuat aftertaste karamel mentega terasa lebih hangat dan bersih.',
        photos: [recipeButterscotchShaken],
        revision: 1,
      },
      {
        id: 7,
        book: 4,
        title: 'Kopi kelapa es blender',
        ingredients: [
          '1 shot espresso robusta (sekitar 30 ml)',
          '40 ml krim kelapa atau santan kental',
          '30 ml susu kental manis',
          '80 g es batu kecil atau es serut',
        ].join('\n'),
        steps: [
          '1. Seduh espresso dan bagi dua. Tuang separuhnya ke dalam gelas saji.',
          '2. Blender krim kelapa, susu kental manis, dan es sampai halus. Matikan blender saat adonan cukup lembut untuk disendok.',
          '3. Sendokkan es kelapa ke gelas. Siramkan sisa espresso di atasnya, lalu sajikan.',
        ].join('\n\n'),
        notes: 'Versi ini mengurangi susu kental manis dan memakai es kelapa tanpa bubuk frappé. Espresso yang pekat akan tetap terasa setelah es mulai mencair.',
        photos: [recipeCocoffee],
        revision: 1,
        source: {label: 'Phin Coffee Hoi An · Vietnamese Coconut Coffee', url: 'https://phincoffeehoian.com/vietnamese-coconut-coffee-recipe/'},
      },
      {
        id: 8,
        book: 4,
        title: 'Coconut Cloud Pandan Coffee',
        ingredients: [
          '140 ml air kelapa muda segar dingin',
          '1 shot espresso (30 ml), dinginkan sebentar',
          '35 ml krim kelapa dingin',
          '10 ml sirup pandan gula tebu',
          'Es batu, kelapa panggang keping, & simpul daun pandan',
        ].join('\n'),
        steps: [
          '1. Tuang air kelapa muda dingin ke gelas tumbler berisi es batu hingga tiga perempat tinggi gelas.',
          '2. Kocok krim kelapa, sirup pandan, dan separuh shot espresso sampai mengembang lembut seperti awan.',
          '3. Tuang awan krim kelapa di atas air kelapa, siram sisa espresso perlahan di tengahnya, lalu taburi kepingan kelapa panggang dan daun pandan.',
        ].join('\n\n'),
        notes: 'Lebih ringan dan menyegarkan dibanding versi blender. Wangi pandan dan gurih krim kelapa berpadu pas dengan kesegaran air kelapa muda.',
        photos: [recipeCocoffeeCloud],
        revision: 1,
      },
    ],
  }
}

let memoryState: LibraryState | null = null

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise(resolve => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function loadState(): Promise<LibraryState> {
  if (memoryState) return memoryState
  const db = await openDb()
  if (db) {
    const saved = await new Promise<LibraryState | undefined>(resolve => {
      try {
        const tx = db.transaction(STORE, 'readonly')
        const req = tx.objectStore(STORE).get(KEY)
        req.onsuccess = () => resolve(req.result as LibraryState | undefined)
        req.onerror = () => resolve(undefined)
      } catch {
        resolve(undefined)
      }
    })
    if (saved && Array.isArray(saved.books) && Array.isArray(saved.recipes)) {
      memoryState = saved
      return saved
    }
  }
  memoryState = initialSeed()
  await saveState(memoryState)
  return memoryState
}

async function saveState(state: LibraryState): Promise<void> {
  memoryState = state
  const db = await openDb()
  if (!db) return
  await new Promise<void>(resolve => {
    try {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).put(state, KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function localApi(path: string, method = 'GET', body?: Record<string, unknown>): Promise<unknown> {
  const state = await loadState()
  const match = path.match(/^(books|recipes)(?:\/(\d+))?$/)
  if (!match) throw new Error('Tidak ditemukan.')
  const [, kind, key] = match
  const id = Number(key)

  if (method === 'GET') {
    if (kind === 'books' && !id) return state.books.map(b => ({...b}))
    if (kind === 'books') {
      if (!state.books.some(b => b.id === id)) throw new Error('Buku tidak ditemukan.')
      return state.recipes.filter(r => r.book === id).map(r => ({id: r.id, title: r.title}))
    }
    const recipe = state.recipes.find(r => r.id === id)
    if (!recipe) throw new Error('Resep tidak ditemukan.')
    return {...recipe, photos: [...recipe.photos]}
  }

  if (method === 'DELETE' && kind === 'books' && id) {
    state.books = state.books.filter(b => b.id !== id)
    state.recipes = state.recipes.filter(r => r.book !== id)
    await saveState(state)
    return {id}
  }

  if (kind === 'books') {
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    if (!name || name.length > 80) throw new Error('Periksa isian name.')
    if (method === 'PUT' && id) {
      const target = state.books.find(b => b.id === id)
      if (!target) throw new Error('Buku tidak ditemukan.')
      target.name = name
      await saveState(state)
      return {id}
    }
    if (method === 'POST') {
      const newId = state.nextBookId++
      state.books.push({id: newId, name})
      await saveState(state)
      return {id: newId}
    }
  }

  if (kind === 'recipes') {
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    const ingredients = typeof body?.ingredients === 'string' ? body.ingredients.trim() : ''
    const steps = typeof body?.steps === 'string' ? body.steps.trim() : ''
    const notes = typeof body?.notes === 'string' ? body.notes.trim() : ''
    const photos = Array.isArray(body?.photos) ? body.photos.filter((p): p is string => typeof p === 'string').slice(0, 3) : []
    if (!title || title.length > 120) throw new Error('Periksa isian title.')
    if (method === 'PUT' && id) {
      const target = state.recipes.find(r => r.id === id)
      if (!target) throw new Error('Resep tidak ditemukan.')
      target.title = title
      target.ingredients = ingredients
      target.steps = steps
      target.notes = notes
      target.photos = photos
      target.revision += 1
      await saveState(state)
      return {id}
    }
    if (method === 'POST') {
      const bookId = Number(body?.book)
      if (!state.books.some(b => b.id === bookId)) throw new Error('Pilih buku.')
      const newId = state.nextRecipeId++
      state.recipes.push({id: newId, book: bookId, title, ingredients, steps, notes, photos, revision: 1})
      await saveState(state)
      return {id: newId}
    }
  }

  throw new Error('Metode tidak tersedia.')
}
