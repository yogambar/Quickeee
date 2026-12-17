import { ArrowRight, Check, PackageCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link, Navigate } from 'react-router-dom'
import { ProductImage } from '../components/ProductImage'
import { itemKey } from '../context/shopState'
import { useShop } from '../hooks/useShop'
import { orderDate, shortDate } from '../utils/dates'
import { money } from '../utils/pricing'
import './success.css'

export default function Success() {
  const { state, dispatch } = useShop()
  const { order } = state
  if (!order) return <Navigate replace to="/bag" />
  const cod = order.payment.method === 'cod'

  return (
    <div className="site-width page-section success-page">
      <div className="success-banner">
        <motion.div className="success-icon" initial={{ scale: .65, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', duration: .45, bounce: .35 }}>
          <Check size={43} strokeWidth={3} aria-hidden="true" />
        </motion.div>
        <h1>Order confirmed<span>.</span></h1>
        <p>{cod ? 'Your sneakers are on the list. Pay when they arrive.' : 'Your mock payment went through. Your sneakers are on the list.'}</p>
        <p className="order-id"><span>Order</span> {order.id}</p>
      </div>
      <div className="success-grid">
        <section className="success-details" aria-labelledby="order-details">
          <h2 id="order-details" className="section-title">Order details</h2>
          <dl>
            <div><dt>{cod ? 'Payable on delivery' : 'Amount paid'}</dt><dd className="order-paid">{money(order.pricing.payable)}</dd></div>
            <div><dt>Payment method</dt><dd>{order.payment.label}</dd></div>
            <div><dt>Placed on</dt><dd><time dateTime={order.placedAt}>{orderDate(order.placedAt)} IST</time></dd></div>
          </dl>
          <div className="order-delivery"><PackageCheck size={22} aria-hidden="true" /><div><p>Estimated delivery</p><strong><time dateTime={order.deliveryDate}>{shortDate(order.deliveryDate)}</time></strong></div></div>
        </section>
        <section className="success-items" aria-labelledby="order-items">
          <h2 id="order-items" className="section-title">Your sneakers</h2>
          <ul>
            {order.items.map((item) => <li key={itemKey(item)}>
              <div className="order-photo"><ProductImage product={item.product} /></div>
              <div><p className="eyebrow muted">{item.product.brand}</p><h3>{item.product.name}</h3><p className="order-variant">UK {item.size} · Qty {item.quantity}</p></div>
              <strong>{money(item.product.price * item.quantity)}</strong>
            </li>)}
          </ul>
          <Link className="button full" to="/" onClick={() => dispatch({ type: 'order/continue' })}>Continue shopping <ArrowRight size={17} /></Link>
        </section>
      </div>
    </div>
  )
}
