import React from 'react'
import { cx } from './motion.js'

export const FOOTER_COLS = [
  { title: 'Product', items: ['Features', 'Pricing', 'Changelog'] },
  { title: 'Company', items: ['About', 'Blog', 'Careers'] },
  { title: 'Legal', items: ['Privacy', 'Terms'] },
]

export function Footer({ columns = FOOTER_COLS, className }) {
  return (
    <footer className={cx('k-footer', className)}>
      <div className="k-footer__cols">
        {columns.map((c) => (
          <div key={c.title} className="k-footer__col">
            <span className="k-footer__title">{c.title}</span>
            {c.items.map((it) => (
              <a key={it} href="#" className="k-footer__link">{it}</a>
            ))}
          </div>
        ))}
      </div>
      <span className="k-footer__copy">© 2026 Kinetic UI</span>
    </footer>
  )
}
