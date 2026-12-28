import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { ZoomIn, ZoomOut, Check, RotateCcw } from './icons.jsx'

export const CROP_PRESETS = [
  { label: 'Free', value: 0 },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
]

export function ImageCropper({ src = 'https://picsum.photos/seed/kinetic/640/420', className }) {
  const box = useRef(null)
  const [zoom, setZoom] = useState(100)
  const [aspect, setAspect] = useState(0)
  const [frame, setFrame] = useState({ x: 18, y: 14, w: 64, h: 56 })
  const drag = useRef(null)

  const onPointerDown = (e) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    drag.current = { startX: e.clientX, startY: e.clientY, frame: { ...frame }, rect: r }
    e.target.setPointerCapture?.(e.pointerId)
  }

  useEffect(() => {
    const move = (e) => {
      if (!drag.current) return
      const d = drag.current
      const dx = ((e.clientX - d.startX) / d.rect.width) * 100
      const dy = ((e.clientY - d.startY) / d.rect.height) * 100
      setFrame({
        x: Math.max(0, Math.min(100 - d.frame.w, d.frame.x + dx)),
        y: Math.max(0, Math.min(100 - d.frame.h, d.frame.y + dy)),
        w: d.frame.w,
        h: d.frame.h,
      })
    }
    const up = () => { drag.current = null }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  const reset = () => {
    setFrame({ x: 18, y: 14, w: 64, h: 56 })
    setZoom(100)
    setAspect(0)
  }

  return (
    <div className={cx('k-crop', className)}>
      <div className="k-crop__stage" ref={box}>
        <img
          className="k-crop__img"
          src={src}
          alt="Crop source"
          style={{ transform: `scale(${zoom / 100})` }}
          draggable={false}
        />
        <div
          className="k-crop__frame"
          style={{ left: `${frame.x}%`, top: `${frame.y}%`, width: `${frame.w}%`, height: `${frame.h}%` }}
          onPointerDown={onPointerDown}
        >
          <span className="k-crop__handle k-crop__handle--nw" />
          <span className="k-crop__handle k-crop__handle--ne" />
          <span className="k-crop__handle k-crop__handle--sw" />
          <span className="k-crop__handle k-crop__handle--se" />
        </div>
        <div className="k-crop__mask" aria-hidden="true" />
      </div>

      <div className="k-crop__tools">
        <div className="k-crop__row">
          <span className="k-label">Aspect</span>
          <div className="row" style={{ gap: 6 }}>
            {CROP_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="k-btn k-btn--ghost k-btn--sm"
                data-on={aspect === p.value || undefined}
                onClick={() => setAspect(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="k-crop__row">
          <span className="k-label">Zoom {zoom}%</span>
          <input
            type="range"
            min={50}
            max={200}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
          />
        </div>
        <div className="k-crop__row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="k-btn k-btn--ghost k-btn--sm" onClick={reset}>
            <RotateCcw width={11} height={11} /> Reset
          </button>
          <button type="button" className="k-btn k-btn--solid k-btn--sm">
            <Check width={11} height={11} /> Apply
          </button>
        </div>
      </div>
    </div>
  )
}