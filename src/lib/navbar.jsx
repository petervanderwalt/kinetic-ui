import React from 'react'
import { cx } from './motion.js'

export const NAV_LINKS = ['Products', 'Pricing', 'Docs', 'Blog']

export function Navbar({ links = NAV_LINKS, className }) {
  return (
    <nav className={cx('k-navbar', className)}>
      <span className="k-navbar__brand">Kinetic</span>
      <div className="k-navbar__links">
        {links.map((l) => (
          <a key={l} href="#" className="k-navbar__link">{l}</a>
        ))}
      </div>
      <button type="button" className="k-navbar__cta">Get started</button>
    </nav>
  )
}
