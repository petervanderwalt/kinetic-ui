import React from 'react'
import { cx } from './motion.js'

export function MorphShape({ className }) {
  return <div className={cx('k-morph', className)} aria-hidden="true" />
}
