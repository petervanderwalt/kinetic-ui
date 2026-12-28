import React from 'react'
import { cx, glowHandlers } from './motion.js'

/**
 * Button. Variants: default | solid | ghost | soft | danger | lime
 * Sizes: sm | md | lg. shape: "square" | "round".
 */
export function Button({
  variant = 'default',
  size = 'md',
  block = false,
  loading = false,
  icon,
  iconRight,
  className,
  children,
  ...rest
}) {
  return (
    <button
      className={cx(
        'k-btn',
        'k-glow',
        variant !== 'default' && `k-btn--${variant}`,
        size !== 'md' && `k-btn--${size}`,
        block && 'k-btn--block',
        className
      )}
      {...glowHandlers()}
      {...rest}
    >
      {loading ? <span className="k-spinner" /> : icon}
      {children}
      {iconRight}
    </button>
  )
}

export function IconButton({ label, size = 'md', round = false, className, children, ...rest }) {
  return (
    <button
      aria-label={label}
      title={undefined}
      className={cx(
        'k-btn',
        'k-iconbtn',
        'k-glow',
        size !== 'md' && `k-btn--${size}`,
        round && 'k-iconbtn--round',
        className
      )}
      {...glowHandlers()}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Kbd({ children }) {
  return <kbd className="k-kbd">{children}</kbd>
}

export function Label({ children, className, ...rest }) {
  return (
    <span className={cx('k-label', className)} {...rest}>
      {children}
    </span>
  )
}
