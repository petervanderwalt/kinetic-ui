import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export function FullscreenToggle({ targetRef, label = 'Fullscreen', className }) {
  const ref = useRef(targetRef?.current || null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const onFs = () => setOn(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])
  const toggle = async () => {
    const el = targetRef?.current || document.documentElement
    if (!document.fullscreenElement) await el.requestFullscreen?.()
    else await document.exitFullscreen?.()
  }
  return (
    <button type="button" className={cx('k-fs', className)} onClick={toggle} data-on={on || undefined}>
      {on ? 'Exit fullscreen' : label}
    </button>
  )
}
