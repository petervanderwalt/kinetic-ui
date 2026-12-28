import React, { forwardRef, useId, useState } from 'react'
import { cx } from './motion.js'
import { Check } from './icons.jsx'

export function Field({ label, hint, htmlFor, children, className }) {
  const auto = useId()
  const id = htmlFor || `${auto}-field`
  const link = React.isValidElement(children) && children.props.id == null
  return (
    <div className={cx('k-field', className)}>
      {label && (
        <div className="k-field__head">
          <label className="k-label" htmlFor={id}>
            {label}
          </label>
          {hint && <span className="k-field__hint">{hint}</span>}
        </div>
      )}
      {link ? React.cloneElement(children, { id }) : children}
    </div>
  )
}

export const Input = forwardRef(function Input({ icon, tail, className, ...rest }, ref) {
  if (!icon && !tail) return <input ref={ref} className={cx('k-input', className)} {...rest} />
  return (
    <div className="k-inputwrap">
      {icon && <span className="k-inputwrap__icon">{icon}</span>}
      <input ref={ref} className={cx('k-input', className)} {...rest} />
      {tail && <span className="k-inputwrap__tail">{tail}</span>}
    </div>
  )
})

export function Textarea({ className, ...rest }) {
  return <textarea className={cx('k-input', className)} {...rest} />
}

export function Select({ className, children, ...rest }) {
  return (
    <select className={cx('k-input', 'k-select', className)} {...rest}>
      {children}
    </select>
  )
}

export function Checkbox({ label, className, ...rest }) {
  const id = useId()
  return (
    <label className={cx('k-check', className)} htmlFor={rest.id || id}>
      <input id={rest.id || id} type="checkbox" {...rest} />
      <span className="k-check__box">
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 6.2l2.6 2.6L10 3.2" />
        </svg>
      </span>
      {label && <span>{label}</span>}
    </label>
  )
}

export function Switch({ checked, onChange, label, className, ...rest }) {
  const id = useId()
  const textId = `${id}-label`
  return (
    <span className={cx('k-check', className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={rest['aria-label'] || (label ? undefined : 'Switch')}
        aria-labelledby={label && !rest['aria-label'] ? textId : undefined}
        className="k-switch"
        {...rest}
        onClick={(e) => {
          onChange?.(!checked)
          rest.onClick?.(e)
        }}
      >
        <span className="k-switch__knob" />
      </button>
      {label && (
        <span id={textId} onClick={() => onChange?.(!checked)}>
          {label}
        </span>
      )}
    </span>
  )
}

export function Slider({ value, min = 0, max = 100, onChange, label, suffix, ...rest }) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="k-field">
      {label && (
        <div className="k-field__head">
          <label className="k-label" htmlFor={rest.id || id}>
            {label}
          </label>
          <span className="k-field__hint" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {value}
            {suffix}
          </span>
        </div>
      )}
      <input
        id={rest.id || id}
        type="range"
        className="k-range"
        style={{ '--k-pct': `${pct}%` }}
        value={value}
        min={min}
        max={max}
        aria-label={rest['aria-label'] || (label ? undefined : 'Slider')}
        onChange={(e) => onChange?.(Number(e.target.value))}
        {...rest}
      />
    </div>
  )
}

export function SearchInput(props) {
  return <Input type="search" {...props} />
}

/* local state helper for demos */
export function useToggle(initial = false) {
  return useState(initial)
}
