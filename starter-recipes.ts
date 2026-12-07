import { readFileSync } from 'node:fs'
import type { DatabaseSync } from 'node:sqlite'

type StarterRecipe = {
  book: string
  title: string
  image: string
  ingredients: string[]
  steps: string[]
  notes: string
  source?: string
  url?: string
}

const starterRecipes: StarterRecipe[] = [
  {
    book: 'mont b(en)lanc',
    title: 'Mont Blanc dengan krim jeruk',
    image: 'recipe-mont.webp',
    ingredients: [
      '1 espresso ganda (sekitar 40 ml)',
      '130 ml air dingin',
      '50 ml krim kocok tawar, dingin',
      '½ sdt parutan kulit jeruk',
      'Es batu untuk setengah gelas',
    ],
    steps: [
      'Seduh espresso. Sambil menunggu uap panasnya reda, kocok krim sampai sedikit mengental dan masih bisa dituang.',
      'Isi gelas dengan es dan air dingin. Tuang espresso, lalu aduk.',
      'Tuang krim perlahan melalui punggung sendok supaya mengapung. Parut bagian jingga kulit jeruk langsung di atas krim.',
    ],
    notes: 'Cicipi dari bibir gelas agar kopi dan krim masuk dalam satu tegukan. Parut kulit luarnya saja untuk aroma jeruk yang segar.',
    source: 'Adore Coffee Roasters · Mont Blanc Coffee',
    url: 'https://adorecoffee.com.au/blogs/guides/mont-blanc-coffee-recipe',
  },
  {
    book: 'the punch',
    title: 'Espresso spritz jeruk dan madu',
    image: 'recipe-punch.webp',
    ingredients: [
      '1 shot espresso (sekitar 30 ml)',
      '15 ml sari jeruk manis',
      '15 ml sirop madu (madu dan air hangat 1:1)',
      '75 ml air soda tawar dingin',
      '1 potong kulit jeruk dan es batu',
    ],
    steps: [
      'Campurkan sirop madu dengan sari jeruk di dasar gelas tinggi. Isi gelas dengan es.',
      'Seduh espresso, lalu tuang ke gelas dan aduk sekali.',
      'Tambahkan soda perlahan di sisi gelas. Pilin kulit jeruk di atas permukaannya agar minyak aromatiknya keluar.',
    ],
    notes: 'Jeruk dan madu memberi rasa asam-manis di awal, lalu kopi terasa di akhir. Sajikan segera selagi soda masih berbuih.',
    source: 'Nandan Coffee · Honey Orange Espresso Spritz',
    url: 'https://www.nandancoffee.com/blogs/brewbooks/honey-orange-espresso-spritz',
  },
  {
    book: 'butterscoch sea salt',
    title: 'Es latte butterscotch dengan krim garam laut',
    image: 'recipe-butterscotch.webp',
    ingredients: [
      '1 espresso ganda (sekitar 40 ml)',
      '20 ml sirop butterscotch',
      '160 ml susu dingin',
      '25 ml krim kocok tawar dingin',
      'Sejumput kecil garam laut halus dan es batu',
    ],
    steps: [
      'Campurkan espresso hangat dengan sirop butterscotch sampai larut.',
      'Tuang susu ke gelas berisi es, tambahkan campuran kopi, lalu aduk.',
      'Kocok krim bersama garam sampai agak kental. Tuang di atas latte dan sajikan.',
    ],
    notes: 'Krim garam laut adalah tambahan untuk versi buku ini. Cicipi krimnya sebelum dituang agar rasa asin hanya mengimbangi manis butterscotch.',
    source: 'MONIN · Butterscotch Iced Latte',
    url: 'https://monin.us/products/butterscotch-iced-latte',
  },
  {
    book: 'cocoffee pasget',
    title: 'Kopi kelapa es blender',
    image: 'recipe-cocoffee.webp',
    ingredients: [
      '1 shot espresso robusta (sekitar 30 ml)',
      '40 ml krim kelapa atau santan kental',
      '30 ml susu kental manis',
      '80 g es batu kecil atau es serut',
    ],
    steps: [
      'Seduh espresso dan bagi dua. Tuang separuhnya ke dalam gelas saji.',
      'Blender krim kelapa, susu kental manis, dan es sampai halus. Matikan blender saat adonan cukup lembut untuk disendok.',
      'Sendokkan es kelapa ke gelas. Siramkan sisa espresso di atasnya, lalu sajikan.',
    ],
    notes: 'Versi ini mengurangi susu kental manis dan memakai es kelapa tanpa bubuk frappé. Espresso yang pekat akan tetap terasa setelah es mulai mencair.',
    source: 'Phin Coffee Hoi An · Vietnamese Coconut Coffee',
    url: 'https://phincoffeehoian.com/vietnamese-coconut-coffee-recipe/',
  },
]

const dummyRecipesV2: StarterRecipe[] = [
  {
    book: 'mont b(en)lanc',
    title: 'Mont Blanc Hot Velvet Espresso',
    image: 'recipe-mont-velvet.webp',
    ingredients: [
      '1 double ristretto hangat (35 ml)',
      '60 ml air panas 88 °C',
      '45 ml heavy cream dingin',
      '10 ml sirup vanila ringan',
      'Sejumput parutan biji pala & kulit jeruk segar',
    ],
    steps: [
      'Kocok heavy cream dingin dan sirup vanila hingga tekstur lembut seperti yoghurt cair (soft peak tipis).',
      'Tuang air panas ke gelas pendek berkaca bening, lalu ekstraksi double ristretto tepat di atasnya agar kremanya utuh.',
      'Sendokkan krim dingin perlahan di permukaan kopi panas. Akhiri dengan parutan tipis pala dan kulit jeruk.',
    ],
    notes: 'Kontras suhu krim dingin yang lembut dengan ristretto hangat menciptakan sensasi velvet. Cocok dinikmati sore menjelang hujan.',
  },
  {
    book: 'the punch',
    title: 'Berry Hibiscus Coffee Punch',
    image: 'recipe-punch-hibiscus.webp',
    ingredients: [
      '60 ml cold brew concentrate (biji washed floral)',
      '70 ml seduhan teh bunga rosella / hibiscus dingin',
      '20 ml sirup beri merah atau stroberi',
      '10 ml perasan jeruk nipis segar',
      '40 ml air soda, es batu bening, irisan jeruk & daun mint',
    ],
    steps: [
      'Campur sirup beri, perasan jeruk nipis, dan teh hibiscus dingin di dasar gelas highball.',
      'Isi penuh gelas dengan es batu bening, lalu tuang air soda perlahan untuk menjaga buihnya.',
      'Apungkan cold brew concentrate lewat punggung sendok agar terbentuk lapisan ruby–kopi yang kontras. Hias dengan irisan jeruk dan daun mint.',
    ],
    notes: 'Aroma floral hibiscus dan asam segar beri menonjolkan karakter fruity kopi. Aduk ringan sebelum diteguk agar rasa punch menyatu.',
  },
  {
    book: 'butterscoch sea salt',
    title: 'Salted Butterscotch Oat Shaken Espresso',
    image: 'recipe-butterscotch-shaken.webp',
    ingredients: [
      '1 double espresso (40 ml)',
      '22 ml saus butterscotch browned-butter',
      '120 ml susu oat barista dingin',
      '1 sejumput garam laut keping (flaky sea salt)',
      'Es batu secukupnya untuk shaker dan gelas saji',
    ],
    steps: [
      'Oles tipis sebagian saus butterscotch di dinding dalam gelas bergalur agar membentuk garis karamel keemasan.',
      'Kocok kuat double espresso, sisa saus butterscotch, sejumput kecil garam laut, dan es batu di dalam shaker selama 12 detik hingga berbusa tebal.',
      'Tuang susu oat dingin ke gelas berisi es, lalu tuang hasil shaken espresso beserta busanya. Taburi kepingan garam laut di atas busa.',
    ],
    notes: 'Kocokan cepat menghasilkan micro-foam kopi yang manis-gurih. Susu oat membuat aftertaste karamel mentega terasa lebih hangat dan bersih.',
  },
  {
    book: 'cocoffee pasget',
    title: 'Coconut Cloud Pandan Coffee',
    image: 'recipe-cocoffee-cloud.webp',
    ingredients: [
      '140 ml air kelapa muda segar dingin',
      '1 shot espresso (30 ml), dinginkan sebentar',
      '35 ml krim kelapa dingin',
      '10 ml sirup pandan gula tebu',
      'Es batu, kelapa panggang keping, & simpul daun pandan',
    ],
    steps: [
      'Tuang air kelapa muda dingin ke gelas tumbler berisi es batu hingga tiga perempat tinggi gelas.',
      'Kocok krim kelapa, sirup pandan, dan separuh shot espresso sampai mengembang lembut seperti awan.',
      'Tuang awan krim kelapa di atas air kelapa, siram sisa espresso perlahan di tengahnya, lalu taburi kepingan kelapa panggang dan daun pandan.',
    ],
    notes: 'Lebih ringan dan menyegarkan dibanding versi blender. Wangi pandan dan gurih krim kelapa berpadu pas dengan kesegaran air kelapa muda.',
  },
  {
    book: 'B',
    title: 'B-Blend · Brown Sugar Black Sesame Latte',
    image: 'recipe-b-sesame.webp',
    ingredients: [
      '1 double espresso (40 ml)',
      '20 ml sirup gula aren / brown sugar kental',
      '140 ml susu dingin',
      '30 ml krim kocok dingin + 1 sdt pasta wijen hitam panggang',
      'Es batu & taburan wijen hitam-putih sangrai',
    ],
    steps: [
      'Putar sirup gula aren di sekeliling dinding dalam gelas untuk membuat motif garis karamel, lalu masukkan es batu dan susu dingin.',
      'Kocok krim dingin bersama pasta wijen hitam hingga lembut, kental, dan berwarna abu-abu pekat berkilau.',
      'Tuang espresso di atas susu, tutup dengan lapisan krim wijen hitam di puncak gelas, dan taburi wijen sangrai.',
    ],
    notes: 'Racikan serba "B": Brown sugar, Black sesame, dan Brewed espresso. Wangi kacang panggang dari wijen hitam sangat cocok untuk suasana kafe malam.',
  },
]

function insertRecipes(db: DatabaseSync, items: StarterRecipe[]) {
  const findBook = db.prepare('SELECT id FROM books WHERE name=? COLLATE NOCASE ORDER BY id LIMIT 1')
  const findRecipe = db.prepare('SELECT 1 FROM recipes WHERE book=? AND title=? COLLATE NOCASE')
  const add = db.prepare('INSERT INTO recipes(book,title,ingredients,steps,notes,photo) VALUES(?,?,?,?,?,?)')
  const cite = db.prepare('INSERT INTO recipe_sources(recipe,label,url) VALUES(?,?,?)')
  for (const starter of items) {
    const book = findBook.get(starter.book)
    if (!book || findRecipe.get(book.id, starter.title)) continue
    const image = readFileSync(new URL('./assets/' + starter.image, import.meta.url))
    const photo = 'data:image/webp;base64,' + image.toString('base64')
    const steps = starter.steps.map((step, i) => `${i + 1}. ${step}`).join('\n\n')
    const recipe = add.run(book.id, starter.title, starter.ingredients.join('\n'), steps, starter.notes, photo)
    if (starter.source && starter.url) {
      cite.run(recipe.lastInsertRowid, starter.source, starter.url)
    }
  }
}

// Atomic migrations for new and existing libraries. Only named notebooks
// participate. Renames, edits and later deletions belong to readers.
export function seedStarterRecipes(db: DatabaseSync) {
  db.exec('BEGIN IMMEDIATE')
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS recipe_sources (
      recipe INTEGER PRIMARY KEY REFERENCES recipes(id) ON DELETE CASCADE,
      label TEXT NOT NULL, url TEXT NOT NULL
    )`)
    if (!db.prepare('SELECT 1 FROM site_migrations WHERE name=?').get('illustrated-recipes-v1')) {
      insertRecipes(db, starterRecipes)
      db.prepare('INSERT INTO site_migrations(name) VALUES(?)').run('illustrated-recipes-v1')
    }
    if (!db.prepare('SELECT 1 FROM site_migrations WHERE name=?').get('dummy-recipes-v2')) {
      insertRecipes(db, dummyRecipesV2)
      db.prepare('INSERT INTO site_migrations(name) VALUES(?)').run('dummy-recipes-v2')
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
