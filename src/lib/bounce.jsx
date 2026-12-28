import React from 'react'
import { cx } from './motion.js'

export function BounceBall({ className }) {
  return <div className={cx('k-bounce', className)} aria-hidden="true" />
}
