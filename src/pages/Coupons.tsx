import { useState, type FormEvent } from 'react'
import { ArrowRight, Tag, TicketPercent } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { coupons, findCoupon } from '../data/offers'
import { useShop } from '../hooks/useShop'
import type { Coupon } from '../types/shop'
import { couponDiscount, couponEligibility, ineligibilityMessage } from '../utils/coupons'
import { shortDate } from '../utils/dates'
import { money } from '../utils/pricing'

function CouponCard({ coupon, subtotal, day, best, applied, onApply }: {
  coupon: Coupon; subtotal: number; day: string; best: boolean; applied: boolean; onApply: () => void
}) {
  const eligibility = couponEligibility(coupon, subtotal, day)

  return <article className={`coupon-card${best ? ' best' : ''}`}>
    <div className="coupon-stub">
      <TicketPercent size={20} aria-hidden="true" />
      <strong>{coupon.type === 'flat' ? money(coupon.value) : `${coupon.value}%`}</strong>
      <span>OFF</span>
    </div>
    <div className="coupon-content">
      <div className="coupon-code"><span>{coupon.code}</span>{best && <strong>Best offer</strong>}</div>
      <h3>{coupon.title}</h3>
      <p>{coupon.description}</p>
      <p className="coupon-terms">Min. {money(coupon.minimum)} <span aria-hidden="true">·</span> Ends <time dateTime={coupon.expires}>{shortDate(coupon.expires)}</time></p>
      {eligibility.eligible ? (
        <button className="button outline coupon-apply" aria-label={applied ? `${coupon.code} applied` : `Apply ${coupon.code}`}
          disabled={applied} onClick={onApply}>
          {applied ? 'Applied' : `Apply · Save ${money(couponDiscount(coupon, subtotal, day))}`}
          {!applied && <ArrowRight size={15} />}
        </button>
      ) : <p className="coupon-reason">{ineligibilityMessage(eligibility)}</p>}
    </div>
  </article>
}

export default function Coupons() {
  const { state, dispatch, pricing } = useShop()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const { subtotal } = pricing
  const { day } = state
  const available = coupons.filter((coupon) => couponEligibility(coupon, subtotal, day).eligible)
    .sort((a, b) => couponDiscount(b, subtotal, day) - couponDiscount(a, subtotal, day))
  const unavailable = coupons.filter((coupon) => !couponEligibility(coupon, subtotal, day).eligible)

  function apply(coupon: Coupon) {
    dispatch({ type: 'coupon/apply', code: coupon.code })
    navigate('/bag')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const coupon = findCoupon(code)
    if (!coupon) {
      setError(code.trim() ? 'That coupon code wasn’t found.' : 'Enter a coupon code.')
      return
    }
    const eligibility = couponEligibility(coupon, subtotal, day)
    if (!eligibility.eligible) {
      setError(ineligibilityMessage(eligibility))
      return
    }
    apply(coupon)
  }

  function card(coupon: Coupon) {
    return <CouponCard key={coupon.code} coupon={coupon} subtotal={subtotal} day={day} best={coupon === available[0]}
      applied={coupon.code === state.couponCode} onApply={() => apply(coupon)} />
  }

  if (state.orderPending) return <Navigate to="/success" replace />

  return (
    <div className="site-width page-section">
      <PageHeader title="Coupons" back="/bag" backText="Back to bag" />
      <div className="coupons-layout">
        <aside className="manual-coupon">
          <div className="coupon-icon"><Tag size={21} aria-hidden="true" /></div>
          <h2>Have a code?</h2>
          <p>Enter it below. One coupon can be used per bag.</p>
          <form noValidate onSubmit={submit}>
            <label htmlFor="coupon-code">Coupon code</label>
            <input id="coupon-code" value={code} placeholder="e.g. SOLE15" autoComplete="off" spellCheck={false}
              aria-invalid={!!error} aria-describedby={error ? 'coupon-error' : undefined}
              onChange={(event) => { setCode(event.target.value); setError('') }} />
            {error && <p id="coupon-error" className="form-error" role="alert">{error}</p>}
            <button className="button full" type="submit">Apply code <ArrowRight size={16} /></button>
          </form>
          <div className="coupon-subtotal"><span>Bag subtotal</span><strong>{money(subtotal)}</strong></div>
        </aside>
        <div className="coupon-groups">
          <section aria-labelledby="available-coupons">
            <h2 id="available-coupons" className="section-title">Available <span>{available.length}</span></h2>
            {available.length ? <div className="coupon-grid">{available.map(card)}</div> :
              <p className="coupon-empty">No offers are available for your current bag.</p>}
          </section>
          <section aria-labelledby="unavailable-coupons">
            <h2 id="unavailable-coupons" className="section-title">Unavailable <span>{unavailable.length}</span></h2>
            <div className="coupon-grid">{unavailable.map(card)}</div>
          </section>
        </div>
      </div>
    </div>
  )
}
