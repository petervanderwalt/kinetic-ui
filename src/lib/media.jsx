import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import {
  Play,
  Pause,
  SkipBack,
  SkipFwd,
  Shuffle,
  Repeat,
  Speaker,
  Expand,
  Note,
} from './icons.jsx'
import { Knob } from './esoteric.jsx'
import { Meter } from './widgets.jsx'

/* ============================================================
   Media parts: waveform, transport, video player, playlist,
   a chrome jukebox and an arcade score table.
   ============================================================ */

const fmt = (s) =>
  `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`

const PEAKS = Array.from({ length: 92 }, (_, i) => {
  const a = Math.sin(i * 0.37) * 0.5 + 0.5
  const b = Math.sin(i * 1.13 + 1) * 0.25 + 0.25
  return Math.min(1, 0.16 + a * 0.55 + b * 0.3)
})

export const TRACKS = [
  { id: 't1', title: 'Tape Hiss', artist: 'Kinetic Studio', duration: '3:34' },
  { id: 't2', title: 'Copper Wires', artist: 'A. Mercer', duration: '4:02' },
  { id: 't3', title: 'Slow Elevator', artist: 'Night Shift', duration: '2:48' },
  { id: 't4', title: 'Hairline', artist: 'K. Lund', duration: '5:11' },
  { id: 't5', title: 'Solder Song', artist: 'Bench Test', duration: '3:07' },
  { id: 't6', title: 'Air Gap', artist: 'Kinetic Studio', duration: '2:22' },
]

export function Waveform({
  peaks = PEAKS,
  progress = 0.32,
  duration = 214,
  onSeek,
  height = 44,
  className,
}) {
  const ref = useRef(null)
  const [hover, setHover] = useState(null)
  const [drag, setDrag] = useState(false)

  const ratio = (e) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return 0
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
  }

  return (
    <div
      ref={ref}
      className={cx('k-wave', className)}
      style={{ height }}
      data-drag={drag || undefined}
      role="slider"
      tabIndex={0}
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      aria-valuetext={fmt(progress * duration)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(true)
        onSeek?.(ratio(e))
      }}
      onPointerMove={(e) => {
        const r = ratio(e)
        setHover(r)
        if (drag) onSeek?.(r)
      }}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
      onPointerLeave={() => setHover(null)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onSeek?.(Math.min(1, progress + 0.04))
        if (e.key === 'ArrowLeft') onSeek?.(Math.max(0, progress - 0.04))
        if (e.key === 'Home') onSeek?.(0)
        if (e.key === 'End') onSeek?.(1)
        if (e.key === 'PageUp') onSeek?.(Math.min(1, progress + 0.15))
        if (e.key === 'PageDown') onSeek?.(Math.max(0, progress - 0.15))
      }}
    >
      <div className="k-wave__bars" aria-hidden="true">
        {peaks.map((p, i) => {
          const at = i / peaks.length
          return (
            <span
              key={i}
              className="k-wave__bar"
              style={{ height: `${Math.max(8, p * 100)}%` }}
              data-played={at < progress || undefined}
              data-near={hover != null && at < hover ? true : undefined}
            />
          )
        })}
      </div>
      <span className="k-wave__head" style={{ left: `${progress * 100}%` }} aria-hidden="true" />
      {hover != null && (
        <span className="k-wave__hover" style={{ left: `${hover * 100}%` }} aria-hidden="true">
          {fmt(hover * duration)}
        </span>
      )}
    </div>
  )
}

function TBtn({ label, active, onClick, children }) {
  return (
    <button
      type="button"
      className="k-transport__btn"
      data-active={active || undefined}
      aria-label={label}
      data-tip={label}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function Transport({
  playing = false,
  onToggle,
  onPrev,
  onNext,
  elapsed = 0,
  duration = 0,
  volume = 70,
  onVolume,
  shuffle = false,
  onShuffle,
  repeat = false,
  onRepeat,
  className,
}) {
  const [muted, setMuted] = useState(false)
  const shown = muted ? 0 : volume
  return (
    <div className={cx('k-transport', className)}>
      <TBtn label="Shuffle" active={shuffle} onClick={onShuffle}>
        <Shuffle width={12} height={12} />
      </TBtn>
      <TBtn label="Previous" onClick={onPrev}>
        <SkipBack width={13} height={13} />
      </TBtn>
      <button
        type="button"
        className="k-transport__play"
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={onToggle}
      >
        {playing ? <Pause width={13} height={13} /> : <Play width={13} height={13} />}
      </button>
      <TBtn label="Next" onClick={onNext}>
        <SkipFwd width={13} height={13} />
      </TBtn>
      <TBtn label="Repeat" active={repeat} onClick={onRepeat}>
        <Repeat width={12} height={12} />
      </TBtn>
      <span className="k-transport__time mono">
        {fmt(elapsed)} <i>/</i> {fmt(duration)}
      </span>
      <span className="k-transport__grow" />
      <button
        type="button"
        className="k-transport__btn"
        aria-label={muted ? 'Unmute' : 'Mute'}
        onClick={() => setMuted((m) => !m)}
      >
        <Speaker width={12} height={12} />
      </button>
      <input
        type="range"
        className="k-transport__range"
        min="0"
        max="100"
        value={shown}
        aria-label="Volume"
        onChange={(e) => {
          setMuted(false)
          onVolume?.(Number(e.target.value))
        }}
        style={{ '--v': `${shown}%` }}
      />
      <span className="k-transport__vol mono">{shown}</span>
    </div>
  )
}

export function CrtScreen({ children, scanlines = true, flicker = false, className }) {
  return (
    <div className={cx('k-crt', className)} data-flicker={flicker || undefined}>
      <div className="k-crt__inner">{children}</div>
      {scanlines && <span className="k-crt__scan" aria-hidden="true" />}
      <span className="k-crt__glare" aria-hidden="true" />
    </div>
  )
}

export function VideoPlayer({
  title = 'Neon alley — cut 04',
  meta = 'prores 422 · 1920×1080',
  duration = 182,
  chapters = [12, 48, 96, 140],
  className,
}) {
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(38)
  const [volume, setVolume] = useState(80)
  const [hover, setHover] = useState(false)
  const [quality, setQuality] = useState('1080p')

  useEffect(() => {
    if (!playing) return undefined
    const id = setInterval(() => setT((v) => (v + 0.5 >= duration ? 0 : v + 0.5)), 500)
    return () => clearInterval(id)
  }, [playing, duration])

  const ratio = t / duration
  const showControls = hover || !playing

  return (
    <div
      className={cx('k-video', className)}
      data-playing={playing || undefined}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <CrtScreen className="k-video__screen" flicker={playing}>
        <div className="k-video__scene" aria-hidden="true">
          <span className="k-video__sun" />
          <span className="k-video__horizon" />
          <span className="k-video__road" />
          <span className="k-video__grain" />
        </div>
        <div className="k-video__stamp mono">{fmt(t)}</div>
        <div className="k-video__stamp k-video__stamp--right mono">
          <i />
          {playing ? 'play' : 'hold'}
        </div>
        <div className="k-video__title">
          <span className="k-video__name">{title}</span>
          <span className="k-video__meta mono">{meta}</span>
        </div>
        <button
          type="button"
          className="k-video__bigplay"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause width={16} height={16} /> : <Play width={16} height={16} />}
        </button>
      </CrtScreen>

      <div className="k-video__bar" data-hidden={!showControls || undefined}>
        <button
          type="button"
          className="k-video__btn"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause width={12} height={12} /> : <Play width={12} height={12} />}
        </button>
        <span className="k-video__time mono">
          {fmt(t)} <i>/ {fmt(duration)}</i>
        </span>
        <div
          className="k-video__track"
          role="slider"
          tabIndex={0}
          aria-label="Video position"
          aria-valuenow={Math.round(ratio * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            setT(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * duration)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setT((v) => Math.min(duration, v + 5))
            if (e.key === 'ArrowLeft') setT((v) => Math.max(0, v - 5))
          }}
        >
          <span className="k-video__fill" style={{ width: `${ratio * 100}%` }} />
          <span className="k-video__knob" style={{ left: `${ratio * 100}%` }} />
          {chapters.map((c) => (
            <span key={c} className="k-video__chapter" style={{ left: `${(c / duration) * 100}%` }} />
          ))}
        </div>
        <input
          type="range"
          className="k-transport__range k-video__vol"
          min="0"
          max="100"
          value={volume}
          aria-label="Volume"
          onChange={(e) => setVolume(Number(e.target.value))}
          style={{ '--v': `${volume}%` }}
        />
        <button
          type="button"
          className="k-video__btn k-video__q"
          aria-label="Quality"
          onClick={() => setQuality((q) => (q === '1080p' ? '720p' : '1080p'))}
        >
          {quality}
        </button>
        <button type="button" className="k-video__btn" aria-label="Fullscreen">
          <Expand width={12} height={12} />
        </button>
      </div>
    </div>
  )
}

export function Playlist({ items = TRACKS, active = 0, onPick, title, className }) {
  return (
    <div className={cx('k-playlist', className)}>
      {title && <span className="k-playlist__title">{title}</span>}
      <div className="k-playlist__rows">
        {items.map((t, i) => {
          const on = i === active
          return (
            <button
              key={t.id}
              type="button"
              className="k-playlist__row"
              data-active={on || undefined}
              onClick={() => onPick?.(i)}
            >
              <span className="k-playlist__num">
                {on ? (
                  <span className="k-eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  String(i + 1).padStart(2, '0')
                )}
              </span>
              <span className="k-playlist__body">
                <span className="k-playlist__name">{t.title}</span>
                <span className="k-playlist__artist">{t.artist}</span>
              </span>
              <span className="k-playlist__dur mono">{t.duration}</span>
              <span className="k-playlist__play">
                {on ? <Pause width={10} height={10} /> : <Play width={10} height={10} />}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

const JUKE_TRACKS = [
  { id: 'a1', code: 'A1', title: 'Tape Hiss', artist: 'Kinetic Studio' },
  { id: 'a2', code: 'A2', title: 'Copper Wires', artist: 'A. Mercer' },
  { id: 'a3', code: 'A3', title: 'Slow Elevator', artist: 'Night Shift' },
  { id: 'a4', code: 'A4', title: 'Hairline', artist: 'K. Lund' },
  { id: 'b1', code: 'B1', title: 'Solder Song', artist: 'Bench Test' },
  { id: 'b2', code: 'B2', title: 'Air Gap', artist: 'Kinetic Studio' },
]

export function Jukebox({ tracks = JUKE_TRACKS, className }) {
  const [credit, setCredit] = useState(2)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [volume, setVolume] = useState(64)
  const track = tracks[active]

  const pick = (i) => {
    if (credit <= 0) return
    setCredit((c) => c - 1)
    setActive(i)
    setPlaying(true)
  }

  return (
    <div className={cx('k-juke', className)}>
      <div className="k-juke__marquee">
        <span className="k-juke__brand mono">KINETIC</span>
        <span className="k-juke__bulbs" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </span>
        <span className="k-juke__brand mono">JUKEBOX</span>
      </div>

      <div className="k-juke__body">
        <div className="k-juke__deck">
          <span className={`k-juke__disc${playing ? ' is-spin' : ''}`} aria-hidden="true">
            <i />
            <b />
          </span>
          <div className="k-juke__now">
            <span className="k-juke__eyebrow">Now playing</span>
            <span className="k-juke__track">{track.title}</span>
            <span className="k-juke__artist">{track.artist}</span>
            <span className="k-juke__side mono">
              side {track.code[0]} · track {track.code[1]} · 45 rpm
            </span>
          </div>
        </div>

        <div className="k-juke__right">
          <div className="k-juke__keys">
            {tracks.map((t, i) => (
              <button
                key={t.id}
                type="button"
                className="k-juke__key"
                data-active={i === active || undefined}
                disabled={credit <= 0 && i !== active}
                onClick={() => pick(i)}
              >
                <span className="k-juke__code mono">{t.code}</span>
                <span className="k-juke__keytitle">{t.title}</span>
              </button>
            ))}
          </div>
          <div className="k-juke__vu">
            <Meter value={playing ? 66 : 0} label="L" segments={10} peak={false} />
            <Meter value={playing ? 58 : 0} label="R" segments={10} peak={false} />
          </div>
          <p className="k-juke__note">Pick a side, or insert a coin for another play.</p>
        </div>
      </div>

      <div className="k-juke__foot">
        <span className="k-juke__led" data-low={credit <= 0 || undefined}>
          <i />
          credit {String(credit).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="k-juke__coin"
          onClick={() => setCredit((c) => Math.min(9, c + 1))}
        >
          Insert coin
        </button>
        <button
          type="button"
          className="k-juke__play"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause width={12} height={12} /> : <Play width={12} height={12} />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <span className="k-juke__vol">
          <Knob value={volume} onChange={setVolume} label="Vol" size={52} unit="" />
        </span>
      </div>
    </div>
  )
}

const SCORES = [
  { rank: 1, who: 'AM', score: 184220, tag: 'wave 24' },
  { rank: 2, who: 'KL', score: 151900, tag: 'wave 21' },
  { rank: 3, who: 'YO', score: 120450, tag: 'NEW', fresh: true },
  { rank: 4, who: 'JD', score: 98760, tag: 'wave 18' },
  { rank: 5, who: 'RT', score: 76400, tag: 'wave 15' },
]

export function HighScores({ rows = SCORES, title = 'High scores', onCoin, className }) {
  return (
    <div className={cx('k-scores', className)}>
      <div className="k-scores__head">
        <span className="k-scores__title mono">{title}</span>
        <span className="k-scores__blink mono">1 credit</span>
      </div>
      <CrtScreen className="k-scores__screen">
        <ol className="k-scores__list">
          {rows.map((r) => (
            <li key={r.rank} className="k-scores__row" data-first={r.rank === 1 || undefined}>
              <span className="k-scores__rank mono">{String(r.rank).padStart(2, '0')}</span>
              <span className="k-scores__who mono">{r.who}</span>
              <span className="k-scores__tag">{r.tag}</span>
              <span className="k-scores__score mono">{r.score.toLocaleString()}</span>
              <span className="k-scores__spark" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i key={i} style={{ height: `${20 + ((r.rank * 7 + i * 9) % 70)}%` }} />
                ))}
              </span>
            </li>
          ))}
        </ol>
      </CrtScreen>
      <button type="button" className="k-scores__coin" onClick={onCoin}>
        <span className="k-scores__slot" aria-hidden="true" />
        Insert coin
        <span className="mono">⌘ ↵</span>
      </button>
    </div>
  )
}
