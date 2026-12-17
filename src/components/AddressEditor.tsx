import { useState, type FormEvent } from 'react'
import { MapPin, Plus } from 'lucide-react'
import { Dialog } from './Dialog'
import { useShop } from '../hooks/useShop'
import type { Address, AddressFields } from '../types/shop'
import { addressErrors, emptyAddress } from '../utils/address'

const fields: { key: keyof AddressFields; label: string; mode?: 'numeric' | 'tel'; wide?: boolean; max?: number }[] = [
  { key: 'name', label: 'Full name', max: 80, wide: true },
  { key: 'mobile', label: 'Mobile number', mode: 'tel', max: 10 },
  { key: 'pin', label: 'PIN code', mode: 'numeric', max: 6 },
  { key: 'line1', label: 'House number and street', wide: true, max: 120 },
  { key: 'line2', label: 'Locality (optional)', wide: true, max: 100 },
  { key: 'city', label: 'City', max: 60 },
  { key: 'state', label: 'State or union territory', max: 60 },
]

function AddressText({ address }: { address: Address }) {
  return <div className="address-text">
    <strong>{address.name}</strong>
    <p>{[address.line1, address.line2, address.city, address.state].filter(Boolean).join(', ')} {address.pin}</p>
    <p>+91 {address.mobile}</p>
  </div>
}

export function AddressEditor({ address, disabled }: { address: Address; disabled: boolean }) {
  const { state, dispatch } = useShop()
  const [mode, setMode] = useState<'change' | 'add'>()
  const [draft, setDraft] = useState(emptyAddress)
  const [errors, setErrors] = useState<ReturnType<typeof addressErrors>>({})

  function addAddress() {
    setDraft(emptyAddress)
    setErrors({})
    setMode('add')
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const issues = addressErrors(draft)
    setErrors(issues)
    const firstError = fields.find(({ key }) => issues[key])
    if (firstError) {
      document.getElementById(`address-${firstError.key}`)?.focus()
      return
    }
    dispatch({ type: 'address/add', address: { ...draft, id: crypto.randomUUID() } })
    setMode(undefined)
  }

  return (
    <section className="checkout-panel" aria-labelledby="address-heading">
      <div className="checkout-panel-heading">
        <MapPin size={20} aria-hidden="true" />
        <h2 id="address-heading">Delivery address</h2>
        <button className="link-button" disabled={disabled} onClick={() => setMode('change')}>Change</button>
      </div>
      <div className="selected-address">
        <AddressText address={address} />
        <button className="link-button" disabled={disabled} onClick={addAddress}><Plus size={16} /> Add new address</button>
      </div>

      {mode && <Dialog title={mode === 'change' ? 'Choose an address' : 'Add an address'} onClose={() => setMode(undefined)}>
        {mode === 'change' ? (
          <div className="saved-addresses">
            {state.addresses.map((item) => <button className="saved-address" aria-pressed={state.addressId === item.id} key={item.id}
              onClick={() => { dispatch({ type: 'address/select', id: item.id }); setMode(undefined) }}>
              <AddressText address={item} />
            </button>)}
            <button className="button outline full" onClick={addAddress}><Plus size={17} /> Add new address</button>
          </div>
        ) : (
          <form className="address-form field-grid" onSubmit={save} noValidate>
            {fields.map(({ key, label, mode, wide, max }) => (
              <div className={`field${wide ? ' field-wide' : ''}`} key={key}>
                <label htmlFor={`address-${key}`}>{label}</label>
                <input id={`address-${key}`} value={draft[key]} inputMode={mode} maxLength={max} required={key !== 'line2'}
                  autoComplete="off" aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `address-error-${key}` : undefined}
                  onChange={(event) => {
                    const value = mode ? event.target.value.replace(/\D/g, '') : event.target.value
                    setDraft((previous) => ({ ...previous, [key]: value }))
                    setErrors((previous) => ({ ...previous, [key]: undefined }))
                  }} />
                {errors[key] && <p className="form-error" id={`address-error-${key}`} role="alert">{errors[key]}</p>}
              </div>
            ))}
            <button className="button full field-wide" type="submit">Save delivery address</button>
          </form>
        )}
      </Dialog>}
    </section>
  )
}
