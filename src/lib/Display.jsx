import React from 'react'
import { cx, glowHandlers } from './motion.js'

export function Card({ lift = true, glow = true, className, children, ...rest }) {
  return (
    <div
      className={cx('k-card', 'k-glow', 'k-glow--ink', lift && 'k-card--lift', className)}
      {...(glow ? glowHandlers() : {})}
      {...rest}
    >
      {children}
    </div>
  )
}
export function CardHead({ title, right }) {
  return (
    <div className="k-card__head">
      <span className="k-card__title">{title}</span>
      {right}
    </div>
  )
}
export function CardBody({ className, children }) {
  return <div className={cx('k-card__body', className)}>{children}</div>
}

export function Badge({ tone, dot, pulse, children, className }) {
  return (
    <span className={cx('k-badge', tone && `k-badge--${tone}`, className)}>
      {dot && <span className={cx('k-badge__dot', pulse && 'k-badge__dot--pulse')} />}
      {children}
    </span>
  )
}

export function Avatar({ initials, size, className }) {
  return (
    <span className={cx('k-avatar', size && `k-avatar--${size}`, className)}>{initials}</span>
  )
}

export function AvatarGroup({ people, size = 'sm' }) {
  return (
    <span className="k-avatars">
      {people.map((p) => (
        <Avatar key={p} initials={p} size={size} />
      ))}
    </span>
  )
}

export function Tooltip({ tip, children }) {
  return (
    <span className="k-tip" data-tip={tip} tabIndex={0}>
      {children}
    </span>
  )
}

export function Progress({ value, indeterminate = false, className }) {
  return (
    <div
      className={cx('k-progress', indeterminate && 'k-progress--indeterminate', className)}
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="k-progress__bar"
        style={indeterminate ? undefined : { width: `${value}%` }}
      />
    </div>
  )
}
