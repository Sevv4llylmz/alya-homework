import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Home, PencilLine, RotateCcw, Turtle, Volume2, X } from 'lucide-react'
import { ABOUT_ME, DECKS, FIVE_TIMES, T, type Card, type Dict, type Line } from './content'
import { keyOf, loadAll, onPlaying, play, playBoth, stop } from './audio'

type Part = 'cards' | 'about' | 'five' | 'check'
type Screen = 'start' | 'home' | Part | 'done'
const img = (k: string) => `${import.meta.env.BASE_URL}assets/${k}.webp`

// ------------------------------------------------------------------ small saved state (this device only)
function useSaved<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem('hw1:' + key)
      return s ? (JSON.parse(s) as T) : init
    } catch {
      return init
    }
  })
  const set = (x: T) => {
    setV(x)
    try {
      localStorage.setItem('hw1:' + key, JSON.stringify(x))
    } catch {
      /* private mode */
    }
  }
  return [v, set] as const
}
function usePlaying() {
  const [k, setK] = useState<string | null>(null)
  useEffect(() => onPlaying(setK), [])
  return k
}

// ------------------------------------------------------------------ app
export default function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [done, setDone] = useSaved<Part[]>('done', [])
  const go = (s: Screen) => {
    stop()
    setScreen(s)
    window.scrollTo(0, 0)
  }
  const finish = (p: Part, next: Screen) => {
    if (!done.includes(p)) setDone([...done, p])
    go(next)
  }
  return (
    <div className="app">
      {screen === 'start' && <Start onReady={() => go('home')} />}
      {screen === 'home' && <HomeScreen done={done} go={go} />}
      {screen === 'cards' && <Cards back={() => go('home')} next={() => finish('cards', 'about')} />}
      {screen === 'about' && <Listen part="about" items={ABOUT_ME} line={T.about} back={() => go('home')} next={() => finish('about', 'five')} />}
      {screen === 'five' && <Listen part="five" items={FIVE_TIMES} line={T.five} back={() => go('home')} next={() => finish('five', 'check')} />}
      {screen === 'check' && <CheckScreen back={() => go('home')} next={() => finish('check', 'done')} />}
      {screen === 'done' && <Done home={() => go('home')} />}
    </div>
  )
}

function Start({ onReady }: { onReady: () => void }) {
  const [p, setP] = useState<number | null>(null)
  return (
    <div className="center-screen">
      <img className="hero" src={img('ch/alya-wave')} alt="Alya" />
      <div className="panel start-card">
        <h1 className="title">Alya’s Homework</h1>
        <div className="tr big">Alya’nın Ödevi</div>
        <div className="steps-mini">
          <span>1 Cards</span>
          <span>2 About Me</span>
          <span>3 Five Times</span>
          <span>4 Check</span>
        </div>
        {p === null ? (
          <button
            className="btn btn-teal huge"
            onClick={async () => {
              setP(0)
              await loadAll((d, t) => setP(Math.round((d / t) * 100)))
              onReady()
              playBoth(T.hello.en, T.hello.tr)
            }}
          >
            Start! <ArrowRight size={34} />
          </button>
        ) : (
          <div className="loading">
            <div className="bar">
              <span style={{ width: p + '%' }} />
            </div>
            <div className="tr">Sesler hazırlanıyor… {p}%</div>
          </div>
        )}
      </div>
    </div>
  )
}

const PARTS: { id: Part; n: number; line: Line; title: string; trTitle: string; pic: string }[] = [
  { id: 'cards', n: 1, line: T.cards, title: 'Cards', trTitle: 'Kartlar', pic: 'obj/robot' },
  { id: 'about', n: 2, line: T.about, title: 'About Me', trTitle: 'Kendimi Tanıtıyorum', pic: 'ch/alya-happy' },
  { id: 'five', n: 3, line: T.five, title: 'Write 5 Times', trTitle: '5 Kez Yaz', pic: 'obj/ruler' },
  { id: 'check', n: 4, line: T.check, title: 'Check Time', trTitle: 'Kontrol Zamanı', pic: 'ch/teacher-point' },
]
function HomeScreen({ done, go }: { done: Part[]; go: (s: Screen) => void }) {
  return (
    <div className="page">
      <Bubble line={T.plan} />
      <div className="parts">
        {PARTS.map((p) => (
          <button key={p.id} className={'card part' + (done.includes(p.id) ? ' is-done' : '')} onClick={() => go(p.id)}>
            <span className="num">{p.n}</span>
            {done.includes(p.id) && (
              <span className="tick">
                <Check size={30} strokeWidth={4} />
              </span>
            )}
            <img src={img(p.pic)} alt="" />
            <span className="part-title">{p.title}</span>
            <span className="tr">{p.trTitle}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** The teacher's instruction: English and Turkish written, both spoken when the part opens. */
function Bubble({ line, auto = true }: { line: Line; auto?: boolean }) {
  useEffect(() => {
    if (auto) playBoth(line.en, line.tr)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line.en])
  return (
    <div className="bubble-row">
      <div className="bubble-side">
        <img className="teacher" src={img('ch/teacher-talk')} alt="Teacher" />
        <button className="btn btn-sun round" aria-label="Listen again" onClick={() => playBoth(line.en, line.tr)}>
          <Volume2 size={34} />
        </button>
      </div>
      <div className="panel bubble">
        <div className="en">{line.en}</div>
        <div className="tr">{line.tr}</div>
      </div>
    </div>
  )
}
function Top({ back, n, title }: { back: () => void; n: number; title: string }) {
  return (
    <div className="top">
      <button className="btn btn-cream round" aria-label="Home" onClick={back}>
        <Home size={30} />
      </button>
      <div className="panel top-title">
        <span className="num small">{n}</span> {title}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ part 1: flash cards
function Cards({ back, next }: { back: () => void; next: () => void }) {
  const [deck, setDeck] = useSaved('deck', 0)
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [seen, setSeen] = useSaved<string[]>('seen', [])
  const D = DECKS[deck]
  const card: Card = D.cards[i]
  const show = (dk: number, k: number) => {
    const cd = DECKS[dk].cards[k]
    setDeck(dk)
    setI(k)
    setFlipped(false)
    play('en', cd.en)
    if (!seen.includes(cd.id)) setSeen([...seen, cd.id])
  }
  const flip = () => {
    if (!seen.includes(card.id)) setSeen([...seen, card.id])
    const f = !flipped
    setFlipped(f)
    if (f) play('tr', card.tr)
    else play('en', card.en)
  }
  const lastDeck = deck === DECKS.length - 1
  const atEnd = i === D.cards.length - 1
  return (
    <div className="page">
      <Top back={back} n={1} title="Cards · Kartlar" />
      <Bubble line={T.cards} />
      <div className="decks">
        {DECKS.map((x, k) => {
          const n = x.cards.filter((cd) => seen.includes(cd.id)).length
          return (
            <button key={x.id} className={'card deck' + (k === deck ? ' is-selected' : '')} onClick={() => show(k, 0)}>
              <img src={img(x.pic)} alt="" />
              <span className="deck-title">{x.en}</span>
              <span className="tr small">{x.tr}</span>
              <span className="count">
                {n}/{x.cards.length}
              </span>
            </button>
          )
        })}
      </div>
      <div className="flip-row">
        <button className="btn btn-cream round" aria-label="Previous card" disabled={i === 0} onClick={() => show(deck, i - 1)}>
          <ArrowLeft size={34} />
        </button>
        <button className={'flip' + (flipped ? ' is-flipped' : '')} onClick={flip} aria-label={flipped ? card.tr : card.en} data-testid="flash">
          <span className="face front">
            {card.pic && <img src={img(card.pic)} alt="" />}
            <span className={'card-en' + (card.en.length > 18 ? ' long' : '')}>{card.en}</span>
            <span className="hint">
              <RotateCcw size={22} /> Türkçesi için dokun
            </span>
          </span>
          <span className="face back">
            <span className={'card-tr' + (card.tr.length > 18 ? ' long' : '')}>{card.tr}</span>
            <span className="card-en-small">{card.en}</span>
            <span className="hint">
              <RotateCcw size={22} /> İngilizcesi için dokun
            </span>
          </span>
        </button>
        <button className="btn btn-cream round" aria-label="Next card" disabled={atEnd} onClick={() => show(deck, i + 1)}>
          <ArrowRight size={34} />
        </button>
      </div>
      <div className="under-card">
        <button className="btn btn-sun" onClick={() => (flipped ? play('tr', card.tr) : play('en', card.en))}>
          <Volume2 size={28} /> Listen
        </button>
        <span className="counter">
          {i + 1} / {D.cards.length}
        </span>
        {atEnd && !lastDeck && (
          <button className="btn btn-lav" onClick={() => show(deck + 1, 0)}>
            {DECKS[deck + 1].en} <ArrowRight size={26} />
          </button>
        )}
      </div>
      <div className="next-part">
        <button className="btn btn-teal big-btn" onClick={next}>
          Part 2 <ArrowRight size={30} />
        </button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ parts 2 + 3: listen and write
function Listen({ part, items, line, back, next }: { part: 'about' | 'five'; items: Dict[]; line: Line; back: () => void; next: () => void }) {
  const playing = usePlaying()
  const [wrote, setWrote] = useSaved<number[]>('wrote-' + part, [])
  const slowV = (x: Dict) => (x.voice === 'en' ? 'slow' : 'alyaslow')
  return (
    <div className="page">
      <Top back={back} n={part === 'about' ? 2 : 3} title={part === 'about' ? 'About Me · Kendimi Tanıtıyorum' : 'Write 5 Times · 5 Kez Yaz'} />
      <Bubble line={line} />
      <div className="notebook">
        <img src={img('ch/alya-think')} alt="" className="side-pic" />
        <div className="rows">
          {items.map((x) => {
            const on = playing === keyOf(x.voice, x.en) || playing === keyOf(slowV(x), x.en)
            const ok = wrote.includes(x.n)
            return (
              <div key={x.n} className={'row' + (on ? ' is-playing' : '') + (ok ? ' is-done' : '')} data-testid={'row-' + x.n}>
                <span className="num">{x.n}</span>
                <button className="btn btn-sun speaker" aria-label={'Listen ' + x.n} onClick={() => play(x.voice, x.en)}>
                  <Volume2 size={40} />
                </button>
                <button className="btn btn-mint slow" aria-label={'Listen slowly ' + x.n} onClick={() => play(slowV(x), x.en)}>
                  <Turtle size={34} />
                </button>
                {part === 'five' && <span className="times">× 5</span>}
                <button className={'btn wrote ' + (ok ? 'btn-teal' : 'btn-cream')} onClick={() => setWrote(ok ? wrote.filter((n) => n !== x.n) : [...wrote, x.n])}>
                  {ok ? <Check size={28} strokeWidth={4} /> : <PencilLine size={28} />} {ok ? 'Yazdım' : 'Yazdım mı?'}
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <div className="legend tr">
        <Volume2 size={22} /> dinle · <Turtle size={22} /> yavaş dinle · <PencilLine size={22} /> yazınca işaretle
      </div>
      <div className="next-part">
        <button className="btn btn-teal big-btn" onClick={next}>
          {part === 'about' ? 'Part 3' : 'Check Time'} <ArrowRight size={30} />
        </button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ part 4: check
function CheckScreen({ back, next }: { back: () => void; next: () => void }) {
  const [marks, setMarks] = useSaved<Record<string, 'ok' | 'fix'>>('marks', {})
  const playing = usePlaying()
  const block = (title: string, trTitle: string, items: Dict[], key: string) => (
    <div className="panel check-block">
      <h2>
        {title} <span className="tr">· {trTitle}</span>
      </h2>
      {items.map((x) => {
        const id = key + x.n
        const m = marks[id]
        return (
          <div key={id} className={'check-row' + (playing === keyOf(x.voice, x.en) ? ' is-playing' : '')} data-testid={'check-' + id}>
            <span className="num small">{x.n}</span>
            <button className="btn btn-sun speaker small-speaker" aria-label={'Listen ' + x.n} onClick={() => play(x.voice, x.en)}>
              <Volume2 size={28} />
            </button>
            <span className="answer">
              <span className="answer-en">{x.en}</span>
              <span className="tr small">{x.tr}</span>
            </span>
            <span className="marks">
              <button className={'btn mark ' + (m === 'ok' ? 'btn-teal' : 'btn-cream')} aria-label="Doğru yazdım" onClick={() => setMarks({ ...marks, [id]: 'ok' })}>
                <Check size={30} strokeWidth={4} />
              </button>
              <button className={'btn mark ' + (m === 'fix' ? 'btn-orange' : 'btn-cream')} aria-label="Yanlış yazdım" onClick={() => setMarks({ ...marks, [id]: 'fix' })}>
                <X size={30} strokeWidth={4} />
              </button>
            </span>
            {m === 'fix' && <span className="fix-note">Altında biraz boşluk bırak ve doğrusunu 5 kez yaz: <b>{x.en}</b></span>}
          </div>
        )
      })}
    </div>
  )
  const fixes = Object.values(marks).filter((m) => m === 'fix').length
  return (
    <div className="page">
      <Top back={back} n={4} title="Check Time · Kontrol Zamanı" />
      <Bubble line={T.check} />
      <div className="legend tr">
        Doğru yazdıysan <Check size={22} strokeWidth={4} />, yanlış yazdıysan <X size={22} strokeWidth={4} /> işaretle.
      </div>
      {block('About Me', 'Kendimi Tanıtıyorum', ABOUT_ME, 'a')}
      {block('Write 5 Times', '5 Kez Yaz', FIVE_TIMES, 'f')}
      <div className="next-part">
        {fixes > 0 && <div className="tr fix-sum">Düzelteceğin {fixes} yazı var. Önce defterinde düzelt!</div>}
        <button className="btn btn-teal big-btn" onClick={next}>
          Finished! <Check size={30} strokeWidth={4} />
        </button>
      </div>
    </div>
  )
}

function Done({ home }: { home: () => void }) {
  useEffect(() => {
    playBoth(T.done.en, T.done.tr)
  }, [])
  return (
    <div className="center-screen">
      <img className="hero" src={img('ch/alya-happy')} alt="Alya" />
      <div className="panel start-card">
        <div className="stars">★ ★ ★</div>
        <h1 className="title">Well done, Alya!</h1>
        <div className="tr big">Aferin Alya! Ödevin bitti!</div>
        <button className="btn btn-lav big-btn" onClick={home}>
          <Home size={28} /> Home
        </button>
      </div>
    </div>
  )
}
