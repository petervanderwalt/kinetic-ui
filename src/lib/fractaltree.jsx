import React, { useEffect, useRef } from 'react'
import { cx } from './motion.js'

export function FractalTree({ className }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const resize = () => { canvas.width = canvas.clientWidth * devicePixelRatio; canvas.height = canvas.clientHeight * devicePixelRatio }
    resize()
    const draw = (x, y, len, ang, depth) => {
      if (depth === 0) return
      const x2 = x + Math.cos(ang) * len
      const y2 = y + Math.sin(ang) * len
      ctx.strokeStyle = `hsl(${120 + depth * 10}, 60%, ${40 + depth * 4}%)`
      ctx.lineWidth = depth * 0.6 * devicePixelRatio
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      draw(x2, y2, len * 0.72, ang - 0.45, depth - 1)
      draw(x2, y2, len * 0.72, ang + 0.45, depth - 1)
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    draw(canvas.width / 2, canvas.height, 70 * devicePixelRatio, -Math.PI / 2, 10)
  }, [])
  return <canvas ref={ref} className={cx('k-fractal', className)} />
}
