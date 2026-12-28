import React, { useState } from 'react'
import { cx } from './motion.js'

export const CART_ITEMS = [
  { name: 'Kinetic Pro', price: 49, qty: 1 },
  { name: 'Theme pack', price: 12, qty: 2 },
]

export function Cart({ items = CART_ITEMS, className }) {
  const [list, setList] = useState(items)
  const remove = (i) => setList((l) => l.filter((_, idx) => idx !== i))
  const total = list.reduce((s, it) => s + it.price * it.qty, 0)
  return (
    <div className={cx('k-cart', className)}>
      <div className="k-cart__head">Basket</div>
      <div className="k-cart__items">
        {list.map((it, i) => (
          <div key={i} className="k-cart__item">
            <span>{it.name} ×{it.qty}</span>
            <span>${it.price * it.qty}</span>
            <button type="button" onClick={() => remove(i)} aria-label="Remove">✕</button>
          </div>
        ))}
      </div>
      <div className="k-cart__total">Total ${total}</div>
      <button type="button" className="k-cart__checkout">Checkout</button>
    </div>
  )
}
