import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ChevronUp, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AddressEditor } from '../components/AddressEditor'
import { PageHeader } from '../components/PageHeader'
import { PaymentForm } from '../components/PaymentForm'
import { PriceSummary } from '../components/PriceSummary'
import { useShop } from '../hooks/useShop'
import type { Payment } from '../types/shop'
import { addressErrors } from '../utils/address'
import { paymentReceipt, shouldFailPayment, validatePayment } from '../utils/payment'
import { money } from '../utils/pricing'
import './checkout.css'

function initialPayment(method: Payment['method']): Payment {
  switch (method) {
    case 'upi': return { method, app: null, upiId: '' }
    case 'card': return { method, number: '', name: '', expiry: '', cvv: '' }
    case 'bank': return { method, bank: '' }
    case 'cod': return { method }
  }
}

export default function Checkout() {
  const { state, count, pricing, dispatch } = useShop()
  const navigate = useNavigate()
  const [payment, setPayment] = useState<Payment>(() => initialPayment('upi'))
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [paid, setPaid] = useState(false)
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null)
  const address = state.addresses.find(({ id }) => id === state.addressId)
  const errors = validatePayment(payment, pricing.payable)
  const valid = !!address && !Object.keys(addressErrors(address)).length && !Object.keys(errors).length

  useEffect(() => () => {
    if (pending.current !== null) window.clearTimeout(pending.current)
  }, [])

  function changePayment(next: Payment) {
    setPayment(next)
    setError('')
  }

  function placeOrder() {
    if (!valid || pending.current !== null || paid || !count) return
    const failed = shouldFailPayment(payment)
    const receipt = paymentReceipt(payment)
    setError('')
    setProcessing(true)
    pending.current = window.setTimeout(() => {
      pending.current = null
      setProcessing(false)
      if (failed) {
        setError('The mock payment was declined. Try another UPI ID or choose a different method.')
        return
      }
      setPaid(true)
      setPayment(initialPayment(payment.method))
      dispatch({
        type: 'order/complete',
        id: 'SD-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase(),
        placedAt: new Date().toISOString(),
        receipt,
      })
      navigate('/success', { replace: true })
    }, 1300)
  }

  if (state.orderPending) return <Navigate to="/success" replace />
  if (!count || !address) return <Navigate to="/bag" replace />

  return (
    <div className="site-width page-section checkout-page">
      <PageHeader title="Checkout" back="/bag" backText="Back to bag" />
      <div className="checkout-demo">
        <ShieldCheck size={22} aria-hidden="true" />
        <div><strong>Demo checkout</strong><p>Use test information only. No money will be charged.</p></div>
      </div>
      <div className="shopping-columns checkout-columns">
        <div className="checkout-sections">
          <AddressEditor address={address} disabled={processing} />
          <PaymentForm key={payment.method} payment={payment} onMethod={(method) => changePayment(initialPayment(method))}
            onChange={changePayment} payable={pricing.payable} errors={errors} disabled={processing || paid} />
        </div>
        <aside className="shopping-aside checkout-aside" aria-label="Checkout totals">
          <div className="checkout-desktop-summary"><PriceSummary pricing={pricing} count={count} /></div>
          {error && <p className="payment-error" role="alert"><AlertCircle size={17} aria-hidden="true" />{error}</p>}
          <div className="checkout-action">
            <details className="mobile-summary">
              <summary className="mobile-total">
                <span>Amount payable <ChevronUp size={13} aria-hidden="true" /></span>
                <strong>{money(pricing.payable)}</strong>
              </summary>
              <div className="mobile-summary-panel">
                <PriceSummary pricing={pricing} count={count} heading="mobile-summary-heading" />
              </div>
            </details>
            <button type="button" className="button full pay-button" disabled={!valid || processing || paid} onClick={placeOrder}>
              {processing ? <><LoaderCircle size={17} className="spinner" aria-hidden="true" /> Processing…</> :
                <><LockKeyhole size={16} aria-hidden="true" />{payment.method === 'cod' ? 'Place order' : 'Pay'} {money(pricing.payable)}</>}
            </button>
          </div>
          <p className="sr-only" role="status">{processing ? 'Processing your mock payment' : paid ? 'Mock payment complete' : ''}</p>
        </aside>
      </div>
    </div>
  )
}
