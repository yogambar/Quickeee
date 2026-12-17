import { useState } from 'react'
import { ArrowRight, Minus, Plus, ShoppingBag, TicketPercent, Trash2, Truck, X } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { findCoupon } from '../data/offers'
import { itemKey, MAX_QUANTITY } from '../context/shopState'
import { useShop } from '../hooks/useShop'
import type { CartLine } from '../types/shop'
import { money } from '../utils/pricing'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { PriceSummary } from '../components/PriceSummary'
import { ProductImage } from '../components/ProductImage'
import { SizeDialog } from '../components/SizeDialog'

export default function Bag() {
  const { state, dispatch, lines, pricing, count } = useShop()
  const applied = findCoupon(state.couponCode)
  const [editing, setEditing] = useState<CartLine>()
  const [notice, setNotice] = useState('')

  if (state.orderPending) return <Navigate to="/success" replace />

  return (
    <div className="site-width page-section">
      <PageHeader title="Your bag" back="/" backText="Keep shopping">
        <p className="muted">{count} {count === 1 ? 'item' : 'items'}</p>
      </PageHeader>
      {!count ? <EmptyState icon={ShoppingBag} title="Your bag is empty" description="Find a pair you’ll want to wear on repeat.">
        <Link className="button dark" to="/">Continue shopping <ArrowRight size={17} /></Link>
      </EmptyState> : (
        <div className="shopping-columns">
          <section aria-label="Items in your bag">
            <div className="delivery-note">
              <Truck aria-hidden="true" size={21} />
              <p>{pricing.amountToFreeDelivery ?
                <>Add <strong>{money(pricing.amountToFreeDelivery)}</strong> more for free delivery.</> :
                <><strong>Free delivery</strong> is unlocked for this bag.</>}
              </p>
            </div>
            <ul className="bag-items">
              {lines.map((line) => <li className="bag-item" key={itemKey(line)}>
                <div className="bag-photo"><ProductImage product={line.product} /></div>
                <div className="bag-details">
                  <p className="eyebrow muted">{line.product.brand}</p>
                  <h2>{line.product.name}</h2>
                  <p className="bag-variant">{line.product.color} <span aria-hidden="true">·</span> UK {line.size}</p>
                  <p className="bag-unit-price">{money(line.product.price)} <s>{money(line.product.mrp)}</s></p>
                  <div className="bag-controls">
                    <div className="stepper" aria-label={`Quantity for ${line.product.name}, UK ${line.size}`}>
                      <button disabled={line.quantity <= 1} aria-label={`Decrease quantity for ${line.product.name}, UK ${line.size}`} onClick={() => dispatch({ type: 'cart/quantity', item: line, quantity: line.quantity - 1 })}><Minus size={15} /></button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button disabled={line.quantity >= MAX_QUANTITY} aria-label={`Increase quantity for ${line.product.name}, UK ${line.size}`} onClick={() => dispatch({ type: 'cart/quantity', item: line, quantity: line.quantity + 1 })}><Plus size={15} /></button>
                    </div>
                    <button className="link-button" aria-label={`Change size for ${line.product.name}, UK ${line.size}`} onClick={() => setEditing(line)}>Change size</button>
                  </div>
                </div>
                <div className="bag-line-right">
                  <button className="icon-button" aria-label={`Remove ${line.product.name}, UK ${line.size}`} onClick={() => {
                    dispatch({ type: 'cart/remove', item: line })
                    setNotice(`${line.product.name} removed from the bag`)
                  }}><Trash2 size={17} /></button>
                  <strong>{money(line.product.price * line.quantity)}</strong>
                </div>
              </li>)}
            </ul>
          </section>
          <aside className="shopping-aside" aria-label="Bag totals">
            <div className="bag-coupon">
              <TicketPercent size={20} aria-hidden="true" />
              {applied ? (
                <><div><strong>{applied.code} applied</strong><p>You saved {money(pricing.couponDiscount)}</p></div>
                <button className="link-button" onClick={() => dispatch({ type: 'coupon/remove' })}>Remove</button>
                <Link className="link-button" to="/coupons">Change</Link></>
              ) : (
                <><div><strong>Coupons</strong><p>Find the best deal for your bag.</p></div>
                <Link className="link-button" to="/coupons">View offers <ArrowRight size={15} /></Link></>
              )}
            </div>
            <PriceSummary pricing={pricing} count={count} />
            <Link className="button full" to="/checkout">Go to checkout <ArrowRight size={17} /></Link>
          </aside>
        </div>
      )}
      {editing && <SizeDialog product={editing.product} current={editing.size} onClose={() => setEditing(undefined)}
        onSelect={(size) => {
          const matching = lines.find((line) => line.productId === editing.productId && line.size === size)
          if (matching && matching.quantity + editing.quantity > MAX_QUANTITY) {
            setNotice(`Only ${MAX_QUANTITY} pairs of each size can go in the bag.`)
          } else {
            dispatch({ type: 'cart/size', item: editing, size })
            setNotice(`${editing.product.name} changed to UK ${size}`)
          }
          setEditing(undefined)
        }} />}
      {notice && <div className="toast" role="status">{notice}<button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={18} /></button></div>}
    </div>
  )
}
