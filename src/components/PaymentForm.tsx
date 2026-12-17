import { useState, type ComponentProps } from 'react'
import { Banknote, CreditCard, Landmark, Smartphone, Wallet, type LucideIcon } from 'lucide-react'
import { banks, popularBanks } from '../data/checkout'
import type { Payment, UpiApp } from '../types/shop'
import { codEligible, detectCardBrand, digitsOnly, formatCardNumber, formatExpiry, type PaymentErrors } from '../utils/payment'

const methods: { key: Payment['method']; title: string; description: string; icon: LucideIcon }[] = [
  { key: 'upi', title: 'UPI', description: 'Apps or UPI ID', icon: Smartphone },
  { key: 'card', title: 'Card', description: 'Credit or debit', icon: CreditCard },
  { key: 'bank', title: 'Net banking', description: 'Choose a bank', icon: Landmark },
  { key: 'cod', title: 'Cash on delivery', description: 'Pay at your door', icon: Banknote },
]
const upiApps: UpiApp[] = ['Google Pay', 'PhonePe', 'Paytm']

type ErrorKey = keyof PaymentErrors

interface PaymentFieldProps extends ComponentProps<'input'> {
  name: ErrorKey
  label: string
  error?: string
}

function PaymentField({ name, label, error, ...input }: PaymentFieldProps) {
  return <div className="field">
    <label htmlFor={`payment-${name}`}>{label}</label>
    <input {...input} id={`payment-${name}`} autoComplete="off" spellCheck={false} aria-invalid={!!error}
      aria-describedby={error ? `payment-error-${name}` : undefined} />
    {error && <p id={`payment-error-${name}`} className="form-error" aria-live="polite">{error}</p>}
  </div>
}

export function PaymentForm({ payment, onMethod, onChange, errors, payable, disabled }: {
  payment: Payment
  onMethod: (method: Payment['method']) => void
  onChange: (payment: Payment) => void
  errors: PaymentErrors
  payable: number
  disabled: boolean
}) {
  const [touched, setTouched] = useState<Partial<Record<ErrorKey, boolean>>>({})
  const codAvailable = codEligible(payable)
  const brand = payment.method === 'card' ? detectCardBrand(payment.number) : undefined

  function field(name: ErrorKey) {
    return {
      name,
      error: touched[name] ? errors[name] : undefined,
      onBlur: () => setTouched((values) => ({ ...values, [name]: true })),
    }
  }

  return <section className="checkout-panel" aria-labelledby="payment-heading">
    <div className="checkout-panel-heading"><Wallet size={20} aria-hidden="true" /><h2 id="payment-heading">Payment method</h2></div>
    <fieldset className="payment-options" disabled={disabled}>
      <legend className="sr-only">Select a payment method</legend>
      <div className="method-grid">
        {methods.map(({ key, title, description, icon: Icon }) => {
          const unavailable = key === 'cod' && !codAvailable
          return <label className="choice method-choice" key={key}>
            <input type="radio" name="payment-method" checked={payment.method === key} disabled={unavailable}
              aria-describedby={unavailable ? 'cod-unavailable' : undefined}
              onChange={() => onMethod(key)} />
            <Icon size={18} aria-hidden="true" />
            <span><strong>{title}</strong><small>{unavailable ? 'Unavailable' : description}</small></span>
          </label>
        })}
      </div>
      {!codAvailable && <p className="method-hint" id="cod-unavailable">Cash on delivery is available for orders under ₹5,000.</p>}
    </fieldset>

    <fieldset className="payment-fields" disabled={disabled}>
      <legend className="sr-only">Payment details</legend>
      {payment.method === 'upi' && <>
        <p className="field-title" id="upi-options">Choose a UPI app or enter an ID</p>
        <div className="payment-shortcuts" role="group" aria-labelledby="upi-options">
          {upiApps.map((app) => <button className="button outline" type="button" aria-pressed={payment.app === app}
            key={app} onClick={() => onChange({ ...payment, app })}>{app}</button>)}
          <button className="button outline" type="button" aria-pressed={!payment.app} onClick={() => onChange({ ...payment, app: null })}>UPI ID</button>
        </div>
        {payment.app ? <p className="method-hint">We’ll simulate a payment through {payment.app}.</p> :
          <PaymentField {...field('upiId')} label="UPI ID" value={payment.upiId} placeholder="demo@upi" maxLength={97}
            onChange={(event) => onChange({ ...payment, upiId: event.target.value })} />}
      </>}
      {payment.method === 'card' && <div className="field-grid">
        <div className="field-wide card-number">
          <PaymentField {...field('number')} label="Card number" value={payment.number} placeholder="4111 1111 1111 1111"
            inputMode="numeric" onChange={(event) => onChange({ ...payment, number: formatCardNumber(event.target.value) })} />
          {brand && <span className="card-brand" role="status">{brand}</span>}
        </div>
        <div className="field-wide"><PaymentField {...field('name')} label="Cardholder name" value={payment.name} maxLength={80}
          placeholder="Test Shopper" onChange={(event) => onChange({ ...payment, name: event.target.value })} /></div>
        <PaymentField {...field('expiry')} label="Expiry (MM/YY)" value={payment.expiry} inputMode="numeric"
          placeholder="MM/YY" onChange={(event) => onChange({ ...payment, expiry: formatExpiry(event.target.value) })} />
        <PaymentField {...field('cvv')} label="CVV" value={payment.cvv} inputMode="numeric" type="password" placeholder="123"
          onChange={(event) => onChange({ ...payment, cvv: digitsOnly(event.target.value).slice(0, 3) })} />
      </div>}
      {payment.method === 'bank' && <>
        <p className="field-title" id="popular-banks">Popular banks</p>
        <div className="payment-shortcuts" role="group" aria-labelledby="popular-banks">
          {popularBanks.map((bank) => <button className="button outline" type="button" aria-pressed={payment.bank === bank} key={bank}
            onClick={() => onChange({ ...payment, bank })}>{bank}</button>)}
        </div>
        <div className="field">
          <label htmlFor="bank">All banks</label>
          <select id="bank" value={payment.bank} onChange={(event) => onChange({ ...payment, bank: event.target.value })}>
            <option value="">Select a bank</option>{banks.map((bank) => <option key={bank}>{bank}</option>)}
          </select>
        </div>
      </>}
      {payment.method === 'cod' && <p className="method-hint">Pay the full amount when your order arrives.</p>}
    </fieldset>
  </section>
}
