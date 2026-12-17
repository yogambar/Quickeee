import { describe, expect, it } from 'vitest'
import { savedAddresses } from '../data/checkout'
import type { Payment } from '../types/shop'
import { addressErrors, emptyAddress } from '../utils/address'
import { indiaDay } from '../utils/dates'
import { codEligible, detectCardBrand, formatCardNumber, formatExpiry, passesLuhn, paymentReceipt, shouldFailPayment, validCardNumber, validExpiry, validUpiId, validatePayment } from '../utils/payment'

const now = new Date('2026-12-17T12:00:00.000Z')
const card: Payment = { method: 'card', number: '4111 1111 1111 1111', name: 'Test Shopper', expiry: '12/26', cvv: '123' }

describe('mock payments', () => {
  it.each([[4999, true], [5000, false], [0, false]])('checks the strict COD limit at ₹%i', (payable, expected) => {
    expect(codEligible(payable)).toBe(expected)
    expect(Object.keys(validatePayment({ method: 'cod' }, payable)).length === 0).toBe(expected)
  })

  it('validates manual UPI IDs and allows named demo apps', () => {
    expect(validUpiId(' Demo.Shop-2@upi ')).toBe(true)
    expect(validUpiId('demo @upi')).toBe(false)
    expect(validUpiId('@upi')).toBe(false)
    expect(validUpiId('test@example@upi')).toBe(false)
    expect(validatePayment({ method: 'upi', app: null, upiId: 'wrong' }, 1499)).toHaveProperty('upiId')
    expect(validatePayment({ method: 'upi', app: 'PhonePe', upiId: '' }, 1499)).toEqual({})
    expect(shouldFailPayment({ method: 'upi', app: null, upiId: ' FAIL@UPI ' })).toBe(true)
    expect(paymentReceipt({ method: 'upi', app: null, upiId: 'demo@upi' })).toEqual({ method: 'upi', label: 'UPI' })
  })

  it('formats card input and detects the supported schemes', () => {
    expect(formatCardNumber('4111-1111 1111x1111')).toBe('4111 1111 1111 1111')
    expect(formatExpiry('1231')).toBe('12/31')
    expect(detectCardBrand('4111')).toBe('Visa')
    expect(detectCardBrand('5555')).toBe('Mastercard')
    expect(detectCardBrand('2221')).toBe('Mastercard')
    expect(detectCardBrand('2721')).toBeUndefined()
    expect(detectCardBrand('6060')).toBe('RuPay')
  })

  it('checks lengths, supported prefixes and Luhn before approving a card', () => {
    expect(passesLuhn('4111111111111111')).toBe(true)
    expect(validCardNumber('4111 1111 1111 1112')).toBe(false)
    expect(validCardNumber('4111')).toBe(false)
    expect(validCardNumber('0000000000000000')).toBe(false)
    expect(validatePayment(card, 4999, now)).toEqual({})
    expect(validatePayment({ ...card, number: '4111', cvv: '9', name: '' }, 4999, now)).toMatchObject({
      number: expect.any(String), cvv: expect.any(String), name: expect.any(String),
    })
    expect(paymentReceipt(card)).toEqual({ method: 'card', label: 'Visa card' })
  })

  it('checks the expiry through the end of the current month in IST', () => {
    expect(validExpiry('12/26', now)).toBe(true)
    expect(validExpiry('11/26', now)).toBe(false)
    expect(validExpiry('13/27', now)).toBe(false)
    expect(validExpiry('00/27', now)).toBe(false)
    expect(indiaDay(new Date('2026-12-31T18:40:00Z'))).toBe('2027-01-01')
    expect(validExpiry('12/26', new Date('2026-12-31T18:40:00Z'))).toBe(false)
  })

  it('requires a listed bank', () => {
    expect(validatePayment({ method: 'bank', bank: '' }, 1499)).toHaveProperty('bank')
    expect(validatePayment({ method: 'bank', bank: 'Test Bank' }, 1499)).toHaveProperty('bank')
    expect(validatePayment({ method: 'bank', bank: 'Federal Bank' }, 1499)).toEqual({})
  })
})

describe('delivery address', () => {
  it('accepts the mock address and rejects missing fields or invalid Indian contact formats', () => {
    expect(addressErrors(savedAddresses[0])).toEqual({})
    expect(Object.keys(addressErrors(emptyAddress))).toHaveLength(6)
    expect(addressErrors({ ...savedAddresses[0], mobile: '5123456789', pin: '012345' })).toMatchObject({
      mobile: expect.any(String), pin: expect.any(String),
    })
  })
})
