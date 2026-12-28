import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Play, Pause } from './icons.jsx'

/* ============================================================
   Studio parts: mixer bank, level meter, compact graphic
   equaliser, step sequencer, arrangement, automation lane,
   send rack, piano keys and a metronome.
   ============================================================ */

const clamp = (v, a = 0, b = 100) => Math.min(b, Math.max(a, v))

const toDb = (gain) => Math.round((gain - 75) * 0.4)

function useTick(ms, on = true) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!on) return undefined
    const id = setInterval(() => setT((v) => v + 1), ms)
    return () => clearInterval(id)
  }, [ms, on])
  return t
}

const wave = (t, i) =>
  Math.sin((t + i * 7.3) * 1.7) * 7 + Math.sin((t + i * 3.1) * 0.63) * 5 + 6

/* vertical fader */

export function Fader({ value = 70, onChange, label = 'Gain', height = 96, className }) {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)

  const place = (e) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    const ratio = 1 - (e.clientY - box.top) / box.height
    onChange?.(Math.round(clamp(ratio * 100)))
  }

  return (
    <div
      ref={ref}
      className={cx('k-fader', className)}
      style={{ height }}
      data-drag={drag || undefined}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(true)
        place(e)
      }}
      onPointerMove={(e) => drag && place(e)}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') onChange?.(clamp(value + 2))
        if (e.key === 'ArrowDown') onChange?.(clamp(value - 2))
      }}
    >
      <span className="k-fader__slot" aria-hidden="true" />
      <span className="k-fader__fill" style={{ height: `${value}%` }} aria-hidden="true" />
      <span className="k-fader__zero" aria-hidden="true" />
      <span className="k-fader__cap" style={{ bottom: `${value}%` }} aria-hidden="true">
        <i />
      </span>
    </div>
  )
}

/* pan strip */

function Pan({ value = 0, onChange, label = 'Pan' }) {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)

  const place = (e) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    const ratio = clamp((e.clientX - box.left) / box.width)
    onChange?.(Math.round(ratio * 100 - 50))
  }

  const text = value === 0 ? 'C' : value < 0 ? `L${Math.abs(value)}` : `R${value}`

  return (
    <span className="k-mix__pan">
      <span
        ref={ref}
        className="k-mix__pan-track"
        data-drag={drag || undefined}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={-50}
        aria-valuemax={50}
        aria-valuenow={value}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag(true)
          place(e)
        }}
        onPointerMove={(e) => drag && place(e)}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
        onDoubleClick={() => onChange?.(0)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') onChange?.(clamp(value - 5, -50, 50))
          if (e.key === 'ArrowRight') onChange?.(clamp(value + 5, -50, 50))
        }}
      >
        <i style={{ left: `${value + 50}%` }} />
      </span>
      <span className="k-mix__pan-val mono">{text}</span>
    </span>
  )
}

/* small vertical meter */

function ChanMeter({ value = 0, segments = 14 }) {
  const lit = Math.round((value / 100) * segments)
  return (
    <span className="k-mix__meter" aria-hidden="true" style={{ '--segs': segments }}>
      {Array.from({ length: segments }).map((_, i) => (
        <i
          key={i}
          data-lit={i < lit || undefined}
          data-tone={i >= segments - 2 ? 'hot' : i >= segments - 5 ? 'warm' : undefined}
        />
      ))}
    </span>
  )
}

export const MIX_CHANNELS = [
  { id: 'drums', name: 'Drums', tag: 'DRM', gain: 78, pan: 0 },
  { id: 'bass', name: 'Bass', tag: 'BAS', gain: 72, pan: 0 },
  { id: 'guitar', name: 'Guitar', tag: 'GTR', gain: 64, pan: -24 },
  { id: 'keys', name: 'Keys', tag: 'KEY', gain: 58, pan: 20 },
  { id: 'vocal', name: 'Vocal', tag: 'VOX', gain: 84, pan: 0 },
  { id: 'aux', name: 'Reverb', tag: 'AUX', gain: 48, pan: 0 },
]

export function MixerBank({ channels = MIX_CHANNELS, className }) {
  const [gains, setGains] = useState(() => channels.map((c) => c.gain))
  const [pans, setPans] = useState(() => channels.map((c) => c.pan ?? 0))
  const [mutes, setMutes] = useState(() => channels.map(() => false))
  const [solos, setSolos] = useState(() => channels.map(() => false))
  const [master, setMaster] = useState(76)
  const soloOn = solos.some(Boolean)
  const t = useTick(150)

  const setAt = (setter) => (i, v) =>
    setter((list) => list.map((x, j) => (j === i ? v : x)))

  const levels = channels.map((c, i) => {
    const audible = !mutes[i] && (!soloOn || solos[i])
    if (!audible) return 0
    return clamp(gains[i] * 0.74 + wave(t, i) - 4)
  })

  const masterL = clamp(Math.max(...levels) * (master / 100) - 2)
  const masterR = clamp(masterL - 5 + wave(t, 3) * 0.3)

  return (
    <div className={cx('k-mix', className)}>
      <div className="k-mix__bar">
        <span className="k-mix__label mono">MIXER · 6 CH</span>
        <span className="k-mix__stat mono">
          <i data-on={soloOn || undefined} />
          {soloOn ? 'solo active' : `${mutes.filter(Boolean).length} muted`}
        </span>
        <span className="k-mix__clock mono">48 kHz · 24 bit</span>
      </div>

      <div className="k-mix__deck">
        {channels.map((ch, i) => (
          <div
            className="k-mix__chan"
            key={ch.id}
            data-mute={mutes[i] || undefined}
            data-solo={solos[i] || undefined}
            data-dim={(soloOn && !solos[i]) || undefined}
          >
            <span className="k-mix__tag mono">{ch.tag}</span>
            <span className="k-mix__name">{ch.name}</span>
            <Pan value={pans[i]} onChange={(v) => setAt(setPans)(i, v)} label={`${ch.name} pan`} />
            <div className="k-mix__strip">
              <Fader
                value={gains[i]}
                onChange={(v) => setAt(setGains)(i, v)}
                label={`${ch.name} gain`}
                height={92}
              />
              <ChanMeter value={levels[i]} />
            </div>
            <span className="k-mix__db mono">
              {toDb(gains[i]) > 0 ? `+${toDb(gains[i])}` : toDb(gains[i])} dB
            </span>
            <div className="k-mix__keys">
              <button
                type="button"
                className="k-mix__key"
                data-kind="mute"
                data-on={mutes[i] || undefined}
                aria-pressed={mutes[i]}
                aria-label={`Mute ${ch.name}`}
                onClick={() => setAt(setMutes)(i, !mutes[i])}
              >
                M
              </button>
              <button
                type="button"
                className="k-mix__key"
                data-kind="solo"
                data-on={solos[i] || undefined}
                aria-pressed={solos[i]}
                aria-label={`Solo ${ch.name}`}
                onClick={() => setAt(setSolos)(i, !solos[i])}
              >
                S
              </button>
            </div>
          </div>
        ))}

        <div className="k-mix__chan k-mix__chan--master">
          <span className="k-mix__tag mono">MST</span>
          <span className="k-mix__name">Master</span>
          <span className="k-mix__pan-val mono">—</span>
          <div className="k-mix__strip">
            <Fader value={master} onChange={setMaster} label="Master gain" height={92} />
            <span className="k-mix__meter-pair">
              <ChanMeter value={masterL} segments={18} />
              <ChanMeter value={masterR} segments={18} />
            </span>
          </div>
          <span className="k-mix__db mono">
            {toDb(master) > 0 ? `+${toDb(master)}` : toDb(master)} dB
          </span>
          <div className="k-mix__keys">
            <button
              type="button"
              className="k-mix__key k-mix__key--wide"
              aria-label="Mute all"
              data-on={mutes.every(Boolean) || undefined}
              onClick={() => setMutes(channels.map(() => !mutes.every(Boolean)))}
            >
              MUTE
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* stereo level meter with peak hold */

export function LevelMeter({ live = true, gain = 0.82, label = 'Master out', className }) {
  const t = useTick(110, live)
  const [peaks, setPeaks] = useState([0, 0])

  const left = clamp(64 * gain + wave(t, 0) + 6)
  const right = clamp(60 * gain + wave(t, 4) + 5)

  useEffect(() => {
    if (!live) return
    setPeaks((p) => [Math.max(left, p[0] - 2.4), Math.max(right, p[1] - 2.1)])
  }, [t, live, left, right])

  const scale = ['0', '-6', '-12', '-18', '-24']

  const Row = ({ side, value, peak }) => (
    <div className="k-lvl__row">
      <span className="k-lvl__side mono">{side}</span>
      <span className="k-lvl__track" role="meter" aria-label={`${side} level`}>
        {Array.from({ length: 20 }).map((_, i) => (
          <i
            key={i}
            data-lit={i < Math.round((value / 100) * 20) || undefined}
            data-tone={i >= 18 ? 'hot' : i >= 15 ? 'warm' : undefined}
          />
        ))}
        <b style={{ left: `${peak}%` }} aria-hidden="true" />
      </span>
      <span className="k-lvl__num mono">{Math.round((value - 100) * 0.45)}</span>
    </div>
  )

  return (
    <div className={cx('k-lvl', className)}>
      <div className="k-lvl__head">
        <span className="k-lvl__label">{label}</span>
        <span className="k-lvl__live" data-live={live || undefined}>
          <i />
          {live ? 'live' : 'hold'}
        </span>
      </div>
      <Row side="L" value={live ? left : 0} peak={live ? peaks[0] : 0} />
      <Row side="R" value={live ? right : 0} peak={live ? peaks[1] : 0} />
      <div className="k-lvl__scale mono">
        {scale.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </div>
  )
}

/* compact graphic equaliser, winamp style */

export const EQ_BANDS = ['31', '63', '125', '250', '500', '1k', '2k', '4k', '8k', '16k']

export const EQ_PRESETS = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  vocal: [-2, -1, 1, 2, 1, 2, 3, 2, 1, 0],
  bass: [6, 5, 3, 1, 0, -1, -2, -2, -1, 0],
  air: [0, 0, 0, 0, 0, 1, 2, 3, 5, 6],
}

export const EQ_LIMIT = 12

function BandSlider({ value = 0, onChange, label, limit = EQ_LIMIT }) {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)

  const place = (e) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    const ratio = 1 - (e.clientY - box.top) / box.height
    onChange?.(Math.round((ratio * 2 - 1) * limit))
  }

  const top = ((limit - value) / (limit * 2)) * 100
  const fill =
    value >= 0
      ? { bottom: '50%', height: `${(value / limit) * 50}%` }
      : { top: '50%', height: `${(-value / limit) * 50}%` }

  return (
    <div
      ref={ref}
      className="k-grapheq__slot"
      data-drag={drag || undefined}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={-limit}
      aria-valuemax={limit}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(true)
        place(e)
      }}
      onPointerMove={(e) => drag && place(e)}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
      onDoubleClick={() => onChange?.(0)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') onChange?.(clamp(value + 1, -limit, limit))
        if (e.key === 'ArrowDown') onChange?.(clamp(value - 1, -limit, limit))
      }}
    >
      <span className="k-grapheq__fill" style={fill} aria-hidden="true" />
      <span className="k-grapheq__knob" style={{ top: `${top}%` }} aria-hidden="true">
        <i />
      </span>
    </div>
  )
}

export function GraphicEq({ initial = 'vocal', onChange, className }) {
  const [values, setValues] = useState(() => [...EQ_PRESETS[initial]])
  const [preset, setPreset] = useState(initial)
  const [pre, setPre] = useState(0)
  const [hot, setHot] = useState(null)

  const update = (list) => {
    setValues(list)
    onChange?.(list)
    const match = Object.keys(EQ_PRESETS).find((k) =>
      EQ_PRESETS[k].every((v, i) => v === list[i])
    )
    setPreset(match || 'custom')
  }

  const pick = (key) => {
    update([...EQ_PRESETS[key]])
    setPreset(key)
  }

  const shown = hot == null ? null : values[hot]

  return (
    <div className={cx('k-grapheq', className)}>
      <div className="k-grapheq__bar">
        <span className="k-grapheq__label mono">EQ</span>
        <div className="k-grapheq__presets">
          {Object.keys(EQ_PRESETS).map((key) => (
            <button
              key={key}
              type="button"
              className="k-grapheq__preset"
              data-active={preset === key || undefined}
              onClick={() => pick(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <span className="k-grapheq__read mono">
          {hot == null
            ? `${preset} · ${pre > 0 ? '+' : ''}${pre} pre`
            : `${EQ_BANDS[hot]} · ${shown > 0 ? '+' : ''}${shown} dB`}
        </span>
      </div>

      <div className="k-grapheq__deck">
        <div className="k-grapheq__pre">
          <BandSlider value={pre} limit={6} label="Preamp" onChange={setPre} />
          <span className="k-grapheq__hz mono">pre</span>
        </div>
        <span className="k-grapheq__split" aria-hidden="true" />
        <div className="k-grapheq__bands">
          <span className="k-grapheq__zero" aria-hidden="true" />
          {EQ_BANDS.map((hz, i) => (
            <div
              className="k-grapheq__band"
              key={hz}
              data-hot={hot === i || undefined}
              onPointerEnter={() => setHot(i)}
              onPointerLeave={() => setHot((h) => (h === i ? null : h))}
            >
              <BandSlider
                value={values[i]}
                label={`${hz} Hz`}
                onChange={(v) => update(values.map((x, j) => (j === i ? v : x)))}
              />
              <span className="k-grapheq__hz mono">{hz}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* step sequencer */

const SEQ_STEPS = 16

const SEQ_TRACKS = [
  { id: 'kick', name: 'Kick', pattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0] },
  { id: 'snare', name: 'Snare', pattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0] },
  { id: 'hat', name: 'Hat', pattern: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0] },
  { id: 'clap', name: 'Clap', pattern: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1] },
]

export function StepSequencer({ tracks = SEQ_TRACKS, bpm = 124, className }) {
  const [grid, setGrid] = useState(() => tracks.map((t) => t.pattern.map(Boolean)))
  const [playing, setPlaying] = useState(true)
  const [step, setStep] = useState(4)

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(() => setStep((s) => (s + 1) % SEQ_STEPS), Math.round(60000 / bpm / 4))
    return () => clearInterval(id)
  }, [playing, bpm])

  const toggle = (r, c) =>
    setGrid((g) => g.map((row, i) => (i === r ? row.map((v, j) => (j === c ? !v : v)) : row)))

  const hits = grid.reduce((n, row) => n + row.filter(Boolean).length, 0)

  return (
    <div className={cx('k-seq', className)}>
      <div className="k-seq__bar">
        <button
          type="button"
          className="k-seq__play"
          aria-label={playing ? 'Pause sequencer' : 'Play sequencer'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause width={11} height={11} /> : <Play width={11} height={11} />}
        </button>
        <span className="k-seq__label mono">PATTERN A · {bpm} BPM</span>
        <span className="k-seq__meta mono">
          {hits} hits · step {String(step + 1).padStart(2, '0')}
        </span>
        <button type="button" className="k-seq__clear" onClick={() => setGrid(grid.map((r) => r.map(() => false)))}>
          Clear
        </button>
      </div>

      <div className="k-seq__grid">
        <span className="k-seq__gutter" aria-hidden="true" />
        {Array.from({ length: SEQ_STEPS }).map((_, i) => (
          <span key={i} className="k-seq__num mono" data-now={playing && step === i ? true : undefined}>
            {i % 4 === 0 ? i / 4 + 1 : '·'}
          </span>
        ))}

        {tracks.map((tr, r) => (
          <React.Fragment key={tr.id}>
            <span className="k-seq__name">{tr.name}</span>
            {Array.from({ length: SEQ_STEPS }).map((_, c) => (
              <button
                key={c}
                type="button"
                className="k-seq__cell"
                data-on={grid[r][c] || undefined}
                data-now={playing && step === c ? true : undefined}
                data-beat={c % 4 === 0 || undefined}
                aria-pressed={grid[r][c]}
                aria-label={`${tr.name} step ${c + 1}`}
                onClick={() => toggle(r, c)}
              />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

/* arrangement timeline */

const ARR_TRACKS = [
  {
    id: 'drums',
    name: 'Drums',
    tone: 'accent',
    clips: [
      { start: 0, len: 8, name: 'Beat A' },
      { start: 9, len: 7, name: 'Beat B' },
      { start: 18, len: 11, name: 'Fill' },
    ],
  },
  {
    id: 'bass',
    name: 'Bass',
    tone: 'lime',
    clips: [
      { start: 2, len: 6, name: 'Sub' },
      { start: 10, len: 12, name: 'Drive' },
    ],
  },
  {
    id: 'vox',
    name: 'Vocal',
    tone: 'ink',
    clips: [
      { start: 6, len: 9, name: 'Verse' },
      { start: 16, len: 12, name: 'Chorus' },
    ],
  },
  {
    id: 'fx',
    name: 'FX',
    tone: 'accent',
    clips: [
      { start: 0, len: 3, name: 'Riser' },
      { start: 14, len: 2, name: 'Hit' },
      { start: 26, len: 4, name: 'Out' },
    ],
  },
]

const BARS = 32

export function Arrangement({ tracks = ARR_TRACKS, bars = BARS, bpm = 124, className }) {
  const [playing, setPlaying] = useState(true)
  const [pos, setPos] = useState(6.5)
  const laneRef = useRef(null)

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(
      () => setPos((p) => (p + 0.25 >= bars ? 0 : p + 0.25)),
      Math.round(60000 / bpm / 2)
    )
    return () => clearInterval(id)
  }, [playing, bpm, bars])

  const seek = (e) => {
    const box = laneRef.current?.getBoundingClientRect()
    if (!box) return
    setPos(clamp(((e.clientX - box.left) / box.width) * bars, 0, bars))
  }

  const bar = Math.floor(pos)
  const beat = Math.floor((pos - bar) * 4) + 1

  return (
    <div className={cx('k-arr', className)}>
      <div className="k-arr__bar">
        <button
          type="button"
          className="k-seq__play"
          aria-label={playing ? 'Pause timeline' : 'Play timeline'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause width={11} height={11} /> : <Play width={11} height={11} />}
        </button>
        <span className="k-arr__label mono">ARRANGEMENT</span>
        <span className="k-arr__time mono">
          bar {String(bar + 1).padStart(2, '0')} : {beat}
        </span>
        <span className="k-arr__meta mono">{bpm} bpm · 4/4</span>
      </div>

      <div className="k-arr__ruler" aria-hidden="true">
        {Array.from({ length: bars / 4 + 1 }).map((_, i) => (
          <span key={i} className="k-arr__mark mono" style={{ left: `${(i * 4 * 100) / bars}%` }}>
            {i * 4 + 1}
          </span>
        ))}
      </div>

      <div
        className="k-arr__lanes"
        ref={laneRef}
        onPointerDown={seek}
        role="slider"
        tabIndex={0}
        aria-label="Playhead"
        aria-valuemin={0}
        aria-valuemax={bars}
        aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setPos((p) => clamp(p + 1, 0, bars))
          if (e.key === 'ArrowLeft') setPos((p) => clamp(p - 1, 0, bars))
        }}
      >
        {tracks.map((tr) => (
          <div className="k-arr__lane" key={tr.id}>
            <span className="k-arr__name">{tr.name}</span>
            <div className="k-arr__track">
              {tr.clips.map((c) => (
                <span
                  key={c.name}
                  className="k-arr__clip"
                  data-tone={tr.tone}
                  style={{ left: `${(c.start / bars) * 100}%`, width: `${(c.len / bars) * 100}%` }}
                >
                  <i aria-hidden="true" />
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        ))}
        <span className="k-arr__head" style={{ left: `calc(52px + (100% - 52px) * ${pos / bars})` }} aria-hidden="true">
          <i />
        </span>
      </div>

      <div className="k-arr__foot">
        <span className="muted">Click a lane to move the playhead.</span>
        <span className="k-arr__loop mono">loop 1–32</span>
      </div>
    </div>
  )
}

/* automation lane */

const AUTO_POINTS = [0.66, 0.34, 0.52, 0.24, 0.42, 0.8, 0.5, 0.3]

const autoX = (i, n) => 3 + (i / (n - 1)) * 94

export function AutomationLane({ initial = AUTO_POINTS, label = 'Filter cutoff', className }) {
  const [points, setPoints] = useState(initial)
  const [active, setActive] = useState(null)
  const boxRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const move = (i, e) => {
    const box = boxRef.current?.getBoundingClientRect()
    if (!box) return
    const v = clamp(1 - (e.clientY - box.top) / box.height, 0.04, 0.98)
    setPoints((p) => p.map((x, j) => (j === i ? v : x)))
  }

  const path = points
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${autoX(i, points.length)},${(1 - v) * 100}`)
    .join(' ')

  const fill = `${path} L97,100 L3,100 Z`

  return (
    <div className={cx('k-auto', className)}>
      <div className="k-auto__bar">
        <span className="k-auto__label mono">AUTOMATION</span>
        <span className="k-auto__param">{label}</span>
        <span className="k-auto__read mono">
          {active == null ? 'drag a point' : `point ${active + 1} · ${Math.round(points[active] * 100)}%`}
        </span>
      </div>

      <div
        className="k-auto__box"
        ref={boxRef}
        data-drag={drag || undefined}
        onPointerDown={(e) => {
          if (e.target.dataset.point == null) return
          const i = Number(e.target.dataset.point)
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag(true)
          setActive(i)
          move(i, e)
        }}
        onPointerMove={(e) => {
          if (drag && active != null) move(active, e)
        }}
        onPointerUp={() => {
          setDrag(false)
          setActive(null)
        }}
        onPointerCancel={() => {
          setDrag(false)
          setActive(null)
        }}
        onDoubleClick={(e) => {
          const box = boxRef.current?.getBoundingClientRect()
          if (!box) return
          const x = clamp((e.clientX - box.left) / box.width, 0, 1)
          const v = clamp(1 - (e.clientY - box.top) / box.height, 0.04, 0.98)
          setPoints((p) => {
            const next = [...p]
            next.splice(Math.round(x * (p.length - 1)), 0, v)
            return next
          })
        }}
      >
        <svg className="k-auto__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="k-auto__area" d={fill} />
          <path className="k-auto__line" d={path} vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map((v, i) => (
          <span
            key={i}
            className="k-auto__point"
            data-point={i}
            data-on={active === i || undefined}
            style={{ left: `${autoX(i, points.length)}%`, top: `${(1 - v) * 100}%` }}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="k-auto__foot">
        <span className="muted">Double-click the lane to add a point.</span>
        <span className="k-auto__mode mono">read · touch</span>
      </div>
    </div>
  )
}

/* send rack */

const SENDS = [
  { id: 'verb', name: 'Reverb', value: 62, on: true },
  { id: 'delay', name: 'Delay', value: 38, on: true },
  { id: 'chorus', name: 'Chorus', value: 22, on: false },
  { id: 'drive', name: 'Drive', value: 54, on: true },
]

export function SendRack({ sends = SENDS, className }) {
  const [rows, setRows] = useState(sends.map((s) => ({ ...s })))

  const set = (i, patch) => setRows((list) => list.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  const place = (i, e) => {
    const box = e.currentTarget.getBoundingClientRect()
    set(i, { value: Math.round(clamp((e.clientX - box.left) / box.width) * 100) })
  }

  const active = rows.filter((r) => r.on).length

  return (
    <div className={cx('k-send', className)}>
      <div className="k-send__bar">
        <span className="k-send__label mono">SENDS</span>
        <span className="k-send__meta mono">{active} active</span>
      </div>

      <div className="k-send__rows">
        {rows.map((r, i) => (
          <div className="k-send__row" key={r.id} data-on={r.on || undefined}>
            <button
              type="button"
              className="k-send__dot"
              data-on={r.on || undefined}
              aria-pressed={r.on}
              aria-label={`Toggle ${r.name}`}
              onClick={() => set(i, { on: !r.on })}
            />
            <span className="k-send__name">{r.name}</span>
            <span
              className="k-send__track"
              role="slider"
              tabIndex={0}
              aria-label={`${r.name} send`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={r.value}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                place(i, e)
              }}
              onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && place(i, e)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') set(i, { value: clamp(r.value + 4) })
                if (e.key === 'ArrowLeft') set(i, { value: clamp(r.value - 4) })
              }}
            >
              <i style={{ width: `${r.value}%` }} />
            </span>
            <span className="k-send__val mono">{String(r.value).padStart(2, '0')}</span>
          </div>
        ))}
      </div>

      <div className="k-send__foot">
        <span className="k-send__return mono">return −6 dB</span>
        <span className="k-send__bus mono">bus A</span>
      </div>
    </div>
  )
}

/* piano keys */

const WHITE_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const BLACK_AFTER = [true, true, false, true, true, true, false]

export function PianoKeys({ octaves = 2, start = 3, className }) {
  const [active, setActive] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const keys = []
  for (let o = 0; o < octaves; o += 1) {
    WHITE_NOTES.forEach((note, i) => {
      keys.push({ note, octave: start + o, oct: o * 7 + i, black: false })
      if (BLACK_AFTER[i]) keys.push({ note, octave: start + o, oct: o * 7 + i, black: true })
    })
  }
  const whiteCount = keys.filter((k) => !k.black).length

  const hit = (id) => {
    setActive(id)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(null), 260)
  }

  return (
    <div className={cx('k-piano', className)}>
      <div className="k-piano__bar">
        <span className="k-piano__label mono">KEYS</span>
        <span className="k-piano__note mono">
          {active ? active.split(':')[0] : `C${start} – B${start + octaves - 1}`}
        </span>
        <span className="k-piano__hint">click to play</span>
      </div>
      <div className="k-piano__deck">
        {keys
          .filter((k) => !k.black)
          .map((k, i) => {
            const id = `${k.note}${k.octave}`
            return (
              <button
                key={`w${id}`}
                type="button"
                className="k-piano__white"
                data-on={active === id || undefined}
                aria-label={id}
                onPointerDown={() => hit(id)}
              >
                <span className="k-piano__name mono">{i === 0 || k.note === 'C' ? id : k.note}</span>
              </button>
            )
          })}
        {keys
          .filter((k) => k.black)
          .map((k) => {
            const id = `${k.note}#${k.octave}`
            const left = ((k.oct + 1) / whiteCount) * 100
            return (
              <button
                key={`b${id}`}
                type="button"
                className="k-piano__black"
                style={{ left: `${left}%` }}
                data-on={active === id || undefined}
                aria-label={id}
                onPointerDown={() => hit(id)}
              />
            )
          })}
      </div>
    </div>
  )
}

/* metronome */

export function Metronome({ tempo = 124, min = 60, max = 200, onChange, className }) {
  const [bpm, setBpm] = useState(tempo)
  const [playing, setPlaying] = useState(true)
  const [beat, setBeat] = useState(0)
  const [taps, setTaps] = useState([])

  const set = (v) => {
    const next = clamp(v, min, max)
    setBpm(next)
    onChange?.(next)
  }

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(() => setBeat((b) => (b + 1) % 4), Math.round(60000 / bpm))
    return () => clearInterval(id)
  }, [playing, bpm])

  const tap = () => {
    const now = performance.now()
    const next = [...taps.filter((t) => now - t < 2600), now]
    setTaps(next.slice(-5))
    if (next.length >= 2) {
      const gaps = next.slice(1).map((t, i) => t - next[i])
      const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length
      set(Math.round(60000 / avg))
    }
  }

  return (
    <div className={cx('k-metro', className)}>
      <div className="k-metro__bar">
        <span className="k-metro__label mono">TEMPO</span>
        <span className="k-metro__sig mono">4/4</span>
      </div>

      <div className="k-metro__value">
        <button type="button" className="k-metro__step" aria-label="Slower" onClick={() => set(bpm - 1)}>
          −
        </button>
        <span className="k-metro__bpm mono">{bpm}</span>
        <button type="button" className="k-metro__step" aria-label="Faster" onClick={() => set(bpm + 1)}>
          +
        </button>
        <span className="k-metro__unit mono">bpm</span>
      </div>

      <div className="k-metro__beats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} data-now={playing && beat === i ? true : undefined} data-first={i === 0 || undefined} />
        ))}
      </div>

      <div className="k-metro__row">
        <button
          type="button"
          className="k-metro__play"
          aria-label={playing ? 'Stop metronome' : 'Start metronome'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause width={11} height={11} /> : <Play width={11} height={11} />}
          {playing ? 'Stop' : 'Start'}
        </button>
        <button type="button" className="k-metro__tap" onClick={tap}>
          Tap tempo
        </button>
      </div>

      <div
        className="k-metro__range"
        role="slider"
        tabIndex={0}
        aria-label="Tempo"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={bpm}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          set(Math.round(min + (clamp((e.clientX - box.left) / box.width) * (max - min))))
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') set(bpm + 4)
          if (e.key === 'ArrowLeft') set(bpm - 4)
        }}
      >
        <i style={{ width: `${((bpm - min) / (max - min)) * 100}%` }} />
      </div>
    </div>
  )
}
