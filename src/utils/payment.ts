import { banks } from '../data/checkout'
import type { Payment, PaymentReceipt } from '../types/shop'
import { indiaDay } from './dates'

export const COD_LIMIT = 5_000
export type CardBrand = 'Visa' | 'Mastercard' | 'RuPay'
export type PaymentErrors = Partial<Record<'upiId' | 'number' | 'name' | 'expiry' | 'cvv' | 'bank' | 'cod', string>>

export const digitsOnly = (value: string) => value.replace(/\D/g, '')

export function formatCardNumber(value: string) {
  return digitsOnly(value).slice(0, 19).match(/.{1,4}/g)?.join(' ') ?? ''
}

export function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function detectCardBrand(value: string): CardBrand | undefined {
  const digits = digitsOnly(value)
  if (digits.startsWith('4')) return 'Visa'
  if (/^5[1-5]/.test(digits) || (digits.length >= 4 && Number(digits.slice(0, 4)) >= 2221 && Number(digits.slice(0, 4)) <= 2720)) return 'Mastercard'
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay'
}

export function passesLuhn(digits: string) {
  if (!/^\d+$/.test(digits)) return false
  let sum = 0
  for (let i = digits.length - 1; i >= 0; i--) {
    const digit = Number(digits[i])
    const addend = (digits.length - 1 - i) % 2 ? digit * 2 : digit
    sum += addend > 9 ? addend - 9 : addend
  }
  return sum % 10 === 0
}

export function validCardNumber(value: string) {
  if (!/^[\d ]+$/.test(value)) return false
  const digits = digitsOnly(value)
  const brand = detectCardBrand(digits)
  const lengthAllowed = brand === 'Visa' ? [13, 16, 19].includes(digits.length) :
    brand === 'RuPay' ? [16, 19].includes(digits.length) : brand === 'Mastercard' && digits.length === 16
  return lengthAllowed && passesLuhn(digits)
}

export function validExpiry(expiry: string, date = new Date()) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return false
  const [month, year] = expiry.split('/')
  return `20${year}-${month}` >= indiaDay(date).slice(0, 7)
}

export function validUpiId(value: string) {
  return /^[a-z0-9][a-z0-9._-]{1,63}@[a-z][a-z0-9]{1,31}$/i.test(value.trim())
}

export function codEligible(payable: number) {
  return payable > 0 && payable < COD_LIMIT
}

export function validatePayment(payment: Payment, payable: number, date = new Date()): PaymentErrors {
  switch (payment.method) {
    case 'upi':
      return payment.app || validUpiId(payment.upiId) ? {} : { upiId: 'Enter an ID like name@upi.' }
    case 'card': {
      const errors: PaymentErrors = {}
      if (!validCardNumber(payment.number)) errors.number = 'Enter a valid test Visa, Mastercard or RuPay number.'
      if (!/\p{L}/u.test(payment.name)) errors.name = 'Enter the cardholder name.'
      if (!validExpiry(payment.expiry, date)) errors.expiry = 'Enter a current expiry in MM/YY format.'
      if (!/^\d{3}$/.test(payment.cvv)) errors.cvv = 'Enter a 3-digit CVV.'
      return errors
    }
    case 'bank':
      return banks.includes(payment.bank) ? {} : { bank: 'Choose a bank to continue.' }
    case 'cod':
      return codEligible(payable) ? {} : { cod: 'Cash on delivery is available for orders under ₹5,000.' }
  }
}

export function paymentReceipt(payment: Payment): PaymentReceipt {
  switch (payment.method) {
    case 'upi': return { method: 'upi', label: payment.app ? `UPI · ${payment.app}` : 'UPI' }
    case 'card': return { method: 'card', label: `${detectCardBrand(payment.number) ?? 'Card'} card` }
    case 'bank': return { method: 'bank', label: `Net banking · ${payment.bank}` }
    case 'cod': return { method: 'cod', label: 'Cash on delivery' }
  }
}

export function shouldFailPayment(payment: Payment) {
  return payment.method === 'upi' && !payment.app && payment.upiId.trim().toLowerCase() === 'fail@upi'
}
