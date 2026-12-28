import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Bell, Shuffle } from './icons.jsx'

/* ============================================================
   Numbers: twenty ways to show and change one value.
   Count up, flip, reels, scramble, blur, push, pop, stagger,
   dot matrix, seven segments, price drop, delta, bar labels,
   big count, stepper, like, badge, dice, abacus and tally.
   Each tile reruns its motion when its value changes.
   ============================================================ */

const group = (v) => Number(v).toLocaleString('en-US')
const chars = (v) => String(v).split('')

/* ---------------- digits ---------------- */

export function CountUp({ value = 0, duration = 620, format = (n) => n, className }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    const a = from.current
    const b = value
    const start = performance.now()
    let raf = 0
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration)
      const e = 1 - Math.pow(1 - p, 3)
      setShown(Math.round(a + (b - a) * e))
      if (p < 1) raf = requestAnimationFrame(step)
      else from.current = b
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])

  return <span className={cx('k-nv', 'k-nv--count', className)}>{format(shown)}</span>
}

export function FlipCard({ value = 0, className }) {
  return (
    <span className={cx('k-nv', 'k-nv--flip', className)}>
      {chars(value).map((ch, i) => (
        <span className="k-nv__cell" key={`${i}-${ch}`}>
          {ch}
        </span>
      ))}
    </span>
  )
}

export function RollDigits({ value = 0, className }) {
  return (
    <span className={cx('k-nv', 'k-nv--roll', className)}>
      {chars(value).map((ch, i) =>
        /\d/.test(ch) ? (
          <span className="k-nv__reel" key={i}>
            <span className="k-nv__strip" style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <i key={d}>{d}</i>
              ))}
            </span>
          </span>
        ) : (
          <span className="k-nv__sym" key={i}>
            {ch}
          </span>
        )
      )}
    </span>
  )
}

export function Scramble({ value = 0, className }) {
  const target = String(value)
  const [text, setText] = useState(target)

  useEffect(() => {
    let n = 0
    setText(target)
    const id = setInterval(() => {
      n += 1
      setText(
        target
          .split('')
          .map((c) => (/\d/.test(c) ? Math.floor(Math.random() * 10) : c))
          .join('')
      )
      if (n > 4) {
        clearInterval(id)
        setText(target)
      }
    }, 55)
    return () => clearInterval(id)
  }, [target])

  return <span className={cx('k-nv', 'k-nv--scramble', className)}>{text}</span>
}

export function BlurCount({ value = 0, className, format = group }) {
  return (
    <span key={value} className={cx('k-nv', 'k-nv--blur', className)}>
      {format(value)}
    </span>
  )
}

export function PushUp({ value = 0, className, format = group }) {
  return (
    <span className={cx('k-nv', 'k-nv--push', className)}>
      <b key={value}>{format(value)}</b>
    </span>
  )
}

export function PopCount({ value = 0, className, format = group }) {
  return (
    <span key={value} className={cx('k-nv', 'k-nv--pop', className)}>
      {format(value)}
    </span>
  )
}

export function Stagger({ value = 0, className }) {
  return (
    <span key={value} className={cx('k-nv', 'k-nv--stagger', className)}>
      {chars(value).map((ch, i) => (
        <i key={i} style={{ animationDelay: `${i * 55}ms` }}>
          {ch}
        </i>
      ))}
    </span>
  )
}

/* ---------------- glyphs ---------------- */

const DOTS = {
  0: '111101101101111',
  1: '010110010010111',
  2: '111001111100111',
  3: '111001111001111',
  4: '101101111001001',
  5: '111100111001111',
  6: '111100111101111',
  7: '111001001010010',
  8: '111101111101111',
  9: '111101111001111',
}

export function DotMatrix({ value = 0, className }) {
  return (
    <span className={cx('k-nv', 'k-nv--dots', className)} aria-label={String(value)}>
      {chars(value).map((ch, i) => (
        <span className="k-nv__glyph" key={`${i}-${ch}`} aria-hidden="true">
          {(DOTS[ch] || '000000000000000').split('').map((on, j) => (
            <i key={j} data-on={on === '1' || undefined} />
          ))}
        </span>
      ))}
    </span>
  )
}

const SEGMENTS = {
  0: 'abcdef',
  1: 'bc',
  2: 'abged',
  3: 'abgcd',
  4: 'fgbc',
  5: 'afgcd',
  6: 'afgecd',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
}

export function Segments({ value = 0, className }) {
  return (
    <span className={cx('k-nv', 'k-nv--seg', className)} aria-label={String(value)}>
      {chars(value).map((ch, i) => (
        <span className="k-nv__seg" key={i} aria-hidden="true">
          {'abcdefg'.split('').map((s) => (
            <i key={s} data-s={s} data-on={(SEGMENTS[ch] || '').includes(s) || undefined} />
          ))}
        </span>
      ))}
    </span>
  )
}

/* ---------------- readouts ---------------- */

export function PriceDrop({ from = 34, to = 29, className }) {
  return (
    <span className={cx('k-nv', 'k-nv--price', className)}>
      <s>${from}</s>
      <b key={to}>${to}</b>
    </span>
  )
}

export function DeltaTag({ value = 12.4, className }) {
  const up = value >= 0
  return (
    <span key={value} className={cx('k-nv', 'k-nv--delta', className)} data-down={!up || undefined}>
      {up ? '▲' : '▼'} {Math.abs(value).toFixed(1)}%
    </span>
  )
}

export function BarLabels({ value = 58, className }) {
  const bars = [value % 37 + 38, value % 53 + 25, value % 29 + 62]
  return (
    <span className={cx('k-nv', 'k-nv--bars', className)} aria-label={String(value)}>
      {bars.map((h, i) => (
        <span className="k-nv__bar" key={i} style={{ height: `${h}%` }} data-hot={i === 2 || undefined}>
          <b>{i === 2 ? value : h}</b>
        </span>
      ))}
    </span>
  )
}

export function BigCount({ value = 11730, className }) {
  return (
    <span key={value} className={cx('k-nv', 'k-nv--big', className)}>
      {group(value)}
    </span>
  )
}

export function NumberStepper({ value = 3, onChange, min = 0, max = 99, className }) {
  const [n, setN] = useState(value)
  useEffect(() => setN(value), [value])

  const set = (e, next) => {
    e.stopPropagation()
    const v = Math.min(max, Math.max(min, next))
    setN(v)
    if (onChange) onChange(v)
  }

  return (
    <span className={cx('k-nv-step', className)}>
      <button type="button" onClick={(e) => set(e, n - 1)} aria-label="One less">
        −
      </button>
      <b key={n}>{n}</b>
      <button type="button" onClick={(e) => set(e, n + 1)} aria-label="One more">
        +
      </button>
    </span>
  )
}

export function LikeCount({ value = 100, className }) {
  const [n, setN] = useState(value)
  useEffect(() => setN(value), [value])
  return (
    <button
      type="button"
      className={cx('k-nv-like', className)}
      onClick={(e) => {
        e.stopPropagation()
        setN(n + 1)
      }}
      aria-label="Like this"
    >
      <span className="k-nv-like__heart" key={`h-${n}`} aria-hidden="true">
        ♥
      </span>
      <b key={`n-${n}`}>{n}</b>
    </button>
  )
}

export function BadgeCount({ value = 3, className }) {
  return (
    <span className={cx('k-nv-bell', className)} aria-label={`${value} alerts`}>
      <Bell width={17} height={17} />
      <b key={`b-${value}`}>{value}</b>
    </span>
  )
}

const PIPS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

export function DiceRoll({ value = 5, className }) {
  const face = (((Math.abs(Math.round(value)) - 1) % 6) + 6) % 6 + 1
  return (
    <span key={value} className={cx('k-nv-dice', className)} aria-label={`Dice ${face}`}>
      {Array.from({ length: 9 }).map((_, i) => (
        <i key={i} data-on={PIPS[face].includes(i) || undefined} />
      ))}
    </span>
  )
}

export function Abacus({ value = 14, className }) {
  const digits = String(Math.abs(value))
    .padStart(2, '0')
    .slice(-3)
    .split('')
    .map(Number)
  return (
    <span className={cx('k-nv-abacus', className)} aria-label={`Abacus ${value}`}>
      {[0, 1, 2, 3, 4].map((rod) => (
        <span className="k-nv-abacus__rod" key={rod}>
          {Array.from({ length: 10 }).map((_, b) => (
            <i key={b} data-lit={(b >= 10 - (digits[rod] || 0)) || undefined} />
          ))}
        </span>
      ))}
    </span>
  )
}

export function Tally({ value = 7, className }) {
  const n = Math.max(1, Math.abs(Math.round(value)) % 21)
  const groups = Math.ceil(n / 5)
  return (
    <span className={cx('k-nv-tally', className)} aria-label={`Tally ${n}`}>
      {Array.from({ length: groups }).map((_, g) => (
        <span className="k-nv-tally__g" key={g}>
          {Array.from({ length: Math.min(5, n - g * 5) }).map((_, s) => (
            <i key={s} data-slash={s === 4 || undefined} />
          ))}
        </span>
      ))}
    </span>
  )
}

/* ---------------- wall ---------------- */

const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

export function NumberWall({ className }) {
  const [tick, setTick] = useState(0)
  const [bump, setBump] = useState({})
  const hop = (i) => {
    setBump((b) => ({ ...b, [i]: (b[i] || 0) + 1 }))
  }
  const val = (i, lo, hi) => {
    const seed = (tick + (bump[i] || 0) + 1) * 1.37 + i * 9.11
    return lo + Math.round(rnd(seed) * (hi - lo))
  }

  const tiles = [
    ['Count up', <CountUp key="a" value={600 + val(0, 0, 400)} />],
    ['Flip card', <FlipCard key="b" value={val(1, 10, 99)} />],
    ['Reels', <RollDigits key="c" value={val(2, 100, 999)} />],
    ['Scramble', <Scramble key="d" value={val(3, 100, 999)} />],
    ['Motion blur', <BlurCount key="e" value={val(4, 10, 99)} />],
    ['Push up', <PushUp key="f" value={val(5, 10, 99)} />],
    ['Pop', <PopCount key="g" value={val(6, 10, 99)} />],
    ['Stagger', <Stagger key="h" value={val(7, 1000, 9999)} />],
    ['Dot matrix', <DotMatrix key="i" value={val(8, 10, 99)} />],
    ['Segments', <Segments key="j" value={val(9, 10, 99)} />],
    ['Price drop', <PriceDrop key="k" from={val(10, 30, 49)} to={val(10, 19, 29)} />],
    ['Delta', <DeltaTag key="l" value={(val(11, -140, 140) / 10)} />],
    ['Bar labels', <BarLabels key="m" value={val(12, 30, 90)} />],
    ['Big count', <BigCount key="n" value={val(13, 5000, 20000)} />],
    ['Stepper', <NumberStepper key="o" value={val(14, 0, 9)} />],
    ['Like', <LikeCount key="p" value={90 + val(15, 0, 40)} />],
    ['Badge', <BadgeCount key="q" value={val(16, 1, 9)} />],
    ['Dice', <DiceRoll key="r" value={val(17, 1, 6)} />],
    ['Abacus', <Abacus key="s" value={val(18, 10, 99)} />],
    ['Tally', <Tally key="t" value={val(19, 1, 20)} />],
  ]

  return (
    <div className={cx('k-numwall', className)}>
      <div className="k-numwall__bar">
        <span className="k-numwall__note">
          Every tile changes on its own. Roll them together, or click one.
        </span>
        <button type="button" className="k-numwall__roll" onClick={() => setTick((t) => t + 1)}>
          <Shuffle width={11} height={11} />
          Roll all
        </button>
      </div>
      <div className="k-numwall__grid">
        {tiles.map(([label, node], i) => (
          <div
            key={label}
            className="k-numtile"
            role="button"
            tabIndex={0}
            onClick={() => hop(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                hop(i)
              }
            }}
          >
            <span className="k-numtile__val">{node}</span>
            <span className="k-numtile__label">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
