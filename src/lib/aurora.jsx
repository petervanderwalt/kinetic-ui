import React from 'react'
import { cx } from './motion.js'

export function Aurora({ className }) {
  return <div className={cx('k-aurora', className)} aria-hidden="true" />
}
