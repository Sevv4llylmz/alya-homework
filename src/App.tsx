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
    <div className="screen start-screen">
      {/* the card is centred on the screen; Alya stands on its left */}
      <div className="start-wrap">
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
    </div>
  )
}

const PARTS: { id: Part; n: number; title: string; trTitle: string; pic: string }[] = [
  { id: 'cards', n: 1, title: 'Cards', trTitle: 'Kartlar', pic: 'obj/robot' },
  { id: 'about', n: 2, title: 'About Me', trTitle: 'Kendimi Tanıtıyorum', pic: 'ch/alya-happy' },
  { id: 'five', n: 3, title: 'Write 5 Times', trTitle: '5 Kez Yaz', pic: 'obj/ruler' },
  { id: 'check', n: 4, title: 'Check Time', trTitle: 'Kontrol Zamanı', pic: 'ch/teacher-point' },
]
function HomeScreen({ done, go }: { done: Part[]; go: (s: Screen) => void }) {
  return (
    <div className="screen">
      <Header line={T.plan} />
      <div className="body center">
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
    </div>
  )
}

/**
 * Fixed top band: home button, the teacher, the part title and her instruction
 * (English + Turkish, both spoken when the part opens).
 */
function Header({ line, back, n, title }: { line: Line; back?: () => void; n?: number; title?: string }) {
  useEffect(() => {
    playBoth(line.en, line.tr)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line.en])
  return (
    <header className="hdr">
      {back && (
        <button className="btn btn-cream round" aria-label="Home" onClick={back}>
          <Home size={30} />
        </button>
      )}
      <img className="teacher" src={img('ch/teacher-talk')} alt="Teacher" />
      <div className="panel bubble">
        {title && (
          <div className="bubble-title">
            <span className="num small">{n}</span> {title}
          </div>
        )}
        <div className="en">{line.en}</div>
        <div className="tr">{line.tr}</div>
      </div>
      <button className="btn btn-sun round" aria-label="Listen again" onClick={() => playBoth(line.en, line.tr)}>
        <Volume2 size={32} />
      </button>
    </header>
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
  const total = DECKS.reduce((n, d) => n + d.cards.length, 0)
  const seenN = DECKS.reduce((n, d) => n + d.cards.filter((c) => seen.includes(c.id)).length, 0)
  const allSeen = seenN >= total
  // the card on screen counts as seen (also the very first one)
  useEffect(() => {
    if (!seen.includes(card.id)) setSeen([...seen, card.id])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id])
  const show = (dk: number, k: number) => {
    const cd = DECKS[dk].cards[k]
    setDeck(dk)
    setI(k)
    setFlipped(false)
    play(cd.voice, cd.en)
  }
  const flip = () => {
    const f = !flipped
    setFlipped(f)
    if (f) play('tr', card.tr)
    else play(card.voice, card.en)
  }
  const atEnd = i === D.cards.length - 1
  // at the end of a deck: go on to the next deck that still has cards she has not seen
  const order = DECKS.map((_, k) => (deck + 1 + k) % DECKS.length)
  const nextDeck = order.find((k) => k !== deck && DECKS[k].cards.some((c) => !seen.includes(c.id))) ?? (deck < DECKS.length - 1 ? deck + 1 : null)
  return (
    <div className="screen">
      <Header line={T.cards} back={back} n={1} title="Cards · Kartlar" />
      <div className="body cards-body">
        <div className="decks">
          {DECKS.map((x, k) => {
            const n = x.cards.filter((cd) => seen.includes(cd.id)).length
            return (
              <button key={x.id} className={'card deck' + (k === deck ? ' is-selected' : '') + (n === x.cards.length ? ' is-complete' : '')} onClick={() => show(k, 0)}>
                <img src={img(x.pic)} alt="" />
                <span className="deck-text">
                  <span className="deck-title">{x.en}</span>
                  <span className="tr">{x.tr}</span>
                  <span className="count">
                    {n}/{x.cards.length}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        <div className="stage-card">
          <div className="flip-box">
            <button className={'flip' + (flipped ? ' is-flipped' : '')} onClick={flip} aria-label={flipped ? card.tr : card.en} data-testid="flash">
              <span className="face front">
                {card.pic && <img src={img(card.pic)} alt="" />}
                <span className={'card-en' + (card.en.length > 18 ? ' long' : '')}>{card.en}</span>
                <span className="hint">
                  <RotateCcw size={20} /> Türkçesi için dokun
                </span>
              </span>
              <span className="face back">
                <span className={'card-tr' + (card.tr.length > 18 ? ' long' : '')}>{card.tr}</span>
                <span className="card-en-small">{card.en}</span>
                <span className="hint">
                  <RotateCcw size={20} /> İngilizcesi için dokun
                </span>
              </span>
            </button>
          </div>
          {/* right under the card: it is clear that more cards follow */}
          <div className="card-nav">
            <button className="btn btn-cream round" aria-label="Previous card" disabled={i === 0} onClick={() => show(deck, i - 1)}>
              <ArrowLeft size={32} />
            </button>
            <button className="btn btn-sun nav-listen" aria-label="Listen" onClick={() => (flipped ? play('tr', card.tr) : play(card.voice, card.en))}>
              <Volume2 size={28} />
            </button>
            <span className="counter">
              {i + 1} / {D.cards.length}
            </span>
            {atEnd && nextDeck !== null ? (
              <button className="btn btn-lav next-deck" onClick={() => show(nextDeck, 0)}>
                {DECKS[nextDeck].en} <ArrowRight size={26} />
              </button>
            ) : (
              <button className="btn btn-cream round" aria-label="Next card" disabled={atEnd} onClick={() => show(deck, i + 1)}>
                <ArrowRight size={32} />
              </button>
            )}
          </div>
        </div>
      </div>
      <footer className="foot">
        <span className="all-progress">
          {allSeen ? <span className="ok">Bütün kartlara baktın!</span> : <span>Bütün kartlara bak: {seenN} / {total}</span>}
        </span>
        <span className="grow" />
        <button className={'btn btn-teal big-btn part-next' + (allSeen ? ' pulse' : '')} disabled={!allSeen} onClick={next}>
          Part 2 <ArrowRight size={30} />
        </button>
      </footer>
    </div>
  )
}

// ------------------------------------------------------------------ parts 2 + 3: listen and write
function Listen({ part, items, line, back, next }: { part: 'about' | 'five'; items: Dict[]; line: Line; back: () => void; next: () => void }) {
  const playing = usePlaying()
  const [wrote, setWrote] = useSaved<number[]>('wrote-' + part, [])
  const slowV = (x: Dict) => (x.voice === 'en' ? 'slow' : 'alyaslow')
  return (
    <div className="screen">
      <Header line={line} back={back} n={part === 'about' ? 2 : 3} title={part === 'about' ? 'About Me · Kendimi Tanıtıyorum' : 'Write 5 Times · 5 Kez Yaz'} />
      <div className="body listen-body">
        <img src={img('ch/alya-think')} alt="" className="side-pic" />
        <div className="rows" style={{ gridTemplateRows: `repeat(${Math.ceil(items.length / 2)}, minmax(0, 1fr))` }}>
          {items.map((x) => {
            const on = playing === keyOf(x.voice, x.en) || playing === keyOf(slowV(x), x.en)
            const ok = wrote.includes(x.n)
            return (
              <div key={x.n} className={'row' + (on ? ' is-playing' : '') + (ok ? ' is-done' : '')} data-testid={'row-' + x.n}>
                <span className="num">{x.n}</span>
                <button className="btn btn-sun speaker" aria-label={'Listen ' + x.n} onClick={() => play(x.voice, x.en)}>
                  <Volume2 size={36} />
                </button>
                <button className="btn btn-mint slow" aria-label={'Listen slowly ' + x.n} onClick={() => play(slowV(x), x.en)}>
                  <Turtle size={30} />
                </button>
                {part === 'five' && <span className="times">× 5</span>}
                <button className={'btn wrote ' + (ok ? 'btn-teal' : 'btn-cream')} aria-label={ok ? 'Yazdım' : 'Yazdım mı?'} onClick={() => setWrote(ok ? wrote.filter((n) => n !== x.n) : [...wrote, x.n])}>
                  {ok ? <Check size={26} strokeWidth={4} /> : <PencilLine size={26} />}
                  <span className="wrote-label">{ok ? 'Yazdım' : 'Yazdım mı?'}</span>
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <footer className="foot">
        <span className="legend tr">
          <Volume2 size={22} /> dinle · <Turtle size={22} /> yavaş dinle · <PencilLine size={22} /> yazınca işaretle
        </span>
        <span className="grow" />
        <button className="btn btn-teal big-btn" onClick={next}>
          {part === 'about' ? 'Part 3' : 'Check Time'} <ArrowRight size={30} />
        </button>
      </footer>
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
      <div className="check-list">
        {items.map((x) => {
          const id = key + x.n
          const m = marks[id]
          return (
            <div key={id} className={'check-row' + (playing === keyOf(x.voice, x.en) ? ' is-playing' : '') + (m === 'fix' ? ' is-fix' : m === 'ok' ? ' is-ok' : '')} data-testid={'check-' + id}>
              <span className="num small">{x.n}</span>
              <button className="btn btn-sun small-speaker" aria-label={'Listen ' + x.n} onClick={() => play(x.voice, x.en)}>
                <Volume2 size={24} />
              </button>
              <span className="answer">
                <span className="answer-en">{x.en}</span>
                <span className="tr">{m === 'fix' ? 'Altında boşluk bırak, doğrusunu 5 kez yaz!' : x.tr}</span>
              </span>
              <span className="marks">
                <button className={'btn mark ' + (m === 'ok' ? 'btn-teal' : 'btn-cream')} aria-label="Doğru yazdım" onClick={() => setMarks({ ...marks, [id]: 'ok' })}>
                  <Check size={26} strokeWidth={4} />
                </button>
                <button className={'btn mark ' + (m === 'fix' ? 'btn-orange' : 'btn-cream')} aria-label="Yanlış yazdım" onClick={() => setMarks({ ...marks, [id]: 'fix' })}>
                  <X size={26} strokeWidth={4} />
                </button>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
  const fixes = Object.values(marks).filter((m) => m === 'fix').length
  return (
    <div className="screen">
      <Header line={T.check} back={back} n={4} title="Check Time · Kontrol Zamanı" />
      <div className="body check-body">
        {block('About Me', 'Kendimi Tanıtıyorum', ABOUT_ME, 'a')}
        {block('Write 5 Times', '5 Kez Yaz', FIVE_TIMES, 'f')}
      </div>
      <footer className="foot">
        <span className="legend tr">
          Doğru yazdıysan <Check size={22} strokeWidth={4} />, yanlış yazdıysan <X size={22} strokeWidth={4} /> işaretle.
        </span>
        {fixes > 0 && <span className="fix-sum">Düzelteceğin {fixes} yazı var.</span>}
        <span className="grow" />
        <button className="btn btn-teal big-btn" onClick={next}>
          Finished! <Check size={30} strokeWidth={4} />
        </button>
      </footer>
    </div>
  )
}

function Done({ home }: { home: () => void }) {
  useEffect(() => {
    playBoth(T.done.en, T.done.tr)
  }, [])
  return (
    <div className="screen start-screen">
      <div className="start-wrap">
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
    </div>
  )
}
