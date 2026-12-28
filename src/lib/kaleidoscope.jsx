import React, { useEffect, useRef } from 'react'
import { cx } from './motion.js'

export function Kaleidoscope({ className }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf
    const resize = () => { canvas.width = canvas.clientWidth * devicePixelRatio; canvas.height = canvas.clientHeight * devicePixelRatio }
    resize()
    let t = 0
    const loop = () => {
      t += 0.02
      ctx.fillStyle = 'rgba(10,10,14,0.18)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const cx0 = canvas.width / 2, cy0 = canvas.height / 2
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + t
        const x = cx0 + Math.cos(a) * 60 * devicePixelRatio
        const y = cy0 + Math.sin(a) * 60 * devicePixelRatio
        ctx.fillStyle = `hsl(${(t * 60 + k * 60) % 360}, 70%, 60%)`
        ctx.beginPath()
        ctx.arc(x, y, 8 * devicePixelRatio, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className={cx('k-kaleido', className)} />
}
