/**
 * Everything the homework says and shows. Change today's homework here, then run `npm run voices`.
 * Every spoken text is registered so the voice tool can pre-record it.
 */
export type Voice = 'en' | 'slow' | 'alya' | 'alyaslow' | 'tr'
export interface Line {
  en: string
  tr: string
}

const registry = new Map<string, { voice: Voice; text: string }>()
const reg = (voice: Voice, text: string) => registry.set(`${voice}|${text}`, { voice, text })
export const allLines = () => [...registry.values()]

/** teacher instruction: English, then the Turkish */
const L = (en: string, tr: string): Line => {
  reg('en', en)
  reg('tr', tr)
  return { en, tr }
}

// ------------------------------------------------------------------ cards (part 1)
export interface Card {
  id: string
  en: string
  tr: string
  pic?: string
  /** who reads the English side */
  voice: 'en' | 'alya'
}
const c = (en: string, tr: string, pic?: string, voice: 'en' | 'alya' = 'en'): Card => {
  reg(voice, en)
  reg('tr', tr)
  return { id: en, en, tr, voice, pic: pic && (pic.includes('/') ? pic : 'obj/' + pic) }
}
export interface Deck {
  id: string
  en: string
  tr: string
  pic: string
  cards: Card[]
}
export const DECKS: Deck[] = [
  {
    id: 'me', en: 'About Me', tr: 'Kendimi Tanıtıyorum', pic: 'ch/alya-happy',
    cards: [
      c('Hi! My name is Alya.', 'Merhaba! Benim adım Alya.', 'ch/alya-wave', 'alya'),
      c('I am seven years old.', 'Ben yedi yaşındayım.', undefined, 'alya'),
      c('My favourite colour is lilac.', 'En sevdiğim renk lila.', 'shoes-lilac', 'alya'),
      c('My favourite number is six.', 'En sevdiğim sayı altı.', undefined, 'alya'),
      c('My favourite toy is my doll.', 'En sevdiğim oyuncak bebeğim.', undefined, 'alya'),
      c('I like tennis and volleyball.', 'Tenisi ve voleybolu severim.', 'volleyball', 'alya'),
    ],
  },
  {
    id: 'where', en: 'In, On, Under', tr: 'İçinde, Üstünde, Altında', pic: 'obj/box',
    cards: [
      c('in', 'içinde', 'box'),
      c('on', 'üstünde', 'table'),
      c('under', 'altında', 'chair'),
      c("Where's the cat?", 'Kedi nerede?'),
      c("It's in the box.", 'Kutunun içinde.', 'box'),
      c("It's on the table.", 'Masanın üstünde.', 'table'),
      c("It's under the chair.", 'Sandalyenin altında.', 'chair'),
    ],
  },
  {
    id: 'school', en: 'School', tr: 'Okul', pic: 'obj/board',
    cards: [
      c('board', 'tahta', 'board'),
      c('bookcase', 'kitaplık', 'bookcase'),
      c('cupboard', 'dolap', 'cupboard'),
      c('computer', 'bilgisayar', 'computer'),
      c('desk', 'sıra', 'desk'),
      c('ruler', 'cetvel', 'ruler'),
      c('television', 'televizyon', 'television'),
      c('whiteboard', 'beyaz tahta', 'whiteboard'),
      c('How many pens are there?', 'Kaç tane kalem var?', 'pen'),
      c('There are twelve pens.', 'On iki kalem var.', 'pen'),
      c('Is there a ruler?', 'Cetvel var mı?', 'ruler'),
      c('Yes, there is.', 'Evet, var.'),
      c("No, there isn't.", 'Hayır, yok.'),
    ],
  },
  {
    id: 'toys', en: 'Toys', tr: 'Oyuncaklar', pic: 'obj/robot',
    cards: [
      c('alien', 'uzaylı', 'alien'),
      c('board game', 'kutu oyunu', 'board-game'),
      c('camera', 'fotoğraf makinesi', 'camera'),
      c('kite', 'uçurtma', 'kite'),
      c('lorry', 'kamyon', 'lorry'),
      c('robot', 'robot', 'robot'),
      c('tablet', 'tablet', 'tablet'),
      c('teddy bear', 'oyuncak ayı', 'teddy-bear'),
      c('watch', 'kol saati', 'watch'),
      c('This is a robot.', 'Bu bir robot.', 'robot'),
      c('These are kites.', 'Bunlar uçurtma.', 'kite'),
      c('That is a camera.', 'Şu bir fotoğraf makinesi.', 'camera'),
      c('Those are aliens.', 'Şunlar uzaylı.', 'alien'),
      c('Whose is this?', 'Bu kimin?'),
      c("It's Mia's.", 'Mia’nın.'),
    ],
  },
  {
    id: 'home', en: 'At Home', tr: 'Evde', pic: 'obj/sofa',
    cards: [
      c('bed', 'yatak', 'bed'),
      c('chair', 'sandalye', 'chair'),
      c('clock', 'duvar saati', 'clock'),
      c('lamp', 'lamba', 'lamp'),
      c('mat', 'paspas', 'mat'),
      c('mirror', 'ayna', 'mirror'),
      c('phone', 'telefon', 'phone'),
      c('sofa', 'kanepe', 'sofa'),
      c('table', 'masa', 'table'),
      c('mine', 'benim'),
      c('yours', 'senin'),
      c('his', 'onun (erkek)'),
      c('hers', 'onun (kız)'),
      c('Which shoes are yours?', 'Hangi ayakkabılar senin?', 'shoes-turquoise'),
      c('The grey ones are his.', 'Gri olanlar onun.', 'shoes-grey'),
    ],
  },
  {
    id: 'talk', en: 'Teacher Talk', tr: 'Öğretmen Cümleleri', pic: 'obj/book',
    cards: [
      c('Listen to me, please.', 'Beni dinle lütfen.'),
      c('Repeat after me.', 'Benden sonra tekrar et.'),
      c('Read, please.', 'Oku lütfen.'),
      c('What does that mean?', 'Bu ne demek?'),
      c('Answer the question.', 'Soruyu cevapla.'),
      c('Do you understand?', 'Anladın mı?'),
      c('Are you ready?', 'Hazır mısın?'),
    ],
  },
]

// ------------------------------------------------------------------ dictation
export interface Dict {
  n: number
  en: string
  tr: string
  voice: 'en' | 'alya'
}
const d = (voice: 'en' | 'alya') => (en: string, tr: string, n: number): Dict => {
  reg(voice, en)
  reg(voice === 'en' ? 'slow' : 'alyaslow', en)
  return { n, en, tr, voice }
}
/** Part 2: Alya writes about herself (said in a child's voice). */
export const ABOUT_ME: Dict[] = (
  [
    ['Hi! My name is Alya.', 'Merhaba! Benim adım Alya.'],
    ['I am seven years old.', 'Ben yedi yaşındayım.'],
    ['My favourite colour is lilac.', 'En sevdiğim renk lila.'],
    ['My favourite number is six.', 'En sevdiğim sayı altı.'],
    ['My favourite toy is my doll.', 'En sevdiğim oyuncak bebeğim.'],
    ['I like tennis and volleyball.', 'Tenisi ve voleybolu severim.'],
  ] as const
).map(([en, tr], i) => d('alya')(en, tr, i + 1))

/** Part 3: write every one five times. */
export const FIVE_TIMES: Dict[] = (
  [
    ['ruler', 'cetvel'],
    ['cupboard', 'dolap'],
    ['kite', 'uçurtma'],
    ['robot', 'robot'],
    ['lamp', 'lamba'],
    ['mirror', 'ayna'],
    ["Where's the cat?", 'Kedi nerede?'],
    ["It's under the table.", 'Masanın altında.'],
    ['There are twelve pens.', 'On iki kalem var.'],
    ['Whose is this?', 'Bu kimin?'],
  ] as const
).map(([en, tr], i) => d('en')(en, tr, i + 1))

// ------------------------------------------------------------------ instructions
export const T = {
  hello: L("Hello, Alya! It's homework time!", 'Merhaba Alya! Ödev zamanı!'),
  plan: L('Get your notebook and your pencil.', 'Defterini ve kalemini hazırla.'),
  cards: L('Part one. Look, listen and learn.', 'Birinci bölüm. Bir karta dokun, kart dönsün ve Türkçesini duy. Yazılışlarına dikkat et.'),
  about: L('Part two. Listen and write about you.', 'İkinci bölüm. Her hoparlöre dokun, cümleyi dinle ve defterine yaz. Bu cümlelerle kendini tanıtıyorsun.'),
  five: L('Part three. Listen and write it five times.', 'Üçüncü bölüm. Her hoparlöre dokun, dinle ve defterine beş kez yaz.'),
  check: L('Check time! Look at your notebook.', 'Kontrol zamanı! Defterine bak. Yanlış yazdıysan, altında biraz boşluk bırak ve doğrusunu beş kez yaz.'),
  slow: L('Listen slowly.', 'Yavaş dinle.'),
  done: L('Well done, Alya! Your homework is finished!', 'Aferin Alya! Ödevin bitti!'),
}
