import type { AddressFields } from '../types/shop'

export const emptyAddress: AddressFields = {
  name: '', mobile: '', line1: '', line2: '', city: '', state: '', pin: '',
}

export function addressErrors(address: AddressFields) {
  const errors: Partial<Record<keyof AddressFields, string>> = {}
  if (!/\p{L}/u.test(address.name)) errors.name = 'Enter a recipient name.'
  if (!/^[6-9]\d{9}$/.test(address.mobile.trim())) errors.mobile = 'Enter a valid 10-digit Indian mobile number.'
  if (!address.line1.trim()) errors.line1 = 'Enter the house number and street.'
  if (!address.city.trim()) errors.city = 'Enter the city.'
  if (!address.state.trim()) errors.state = 'Enter the state or union territory.'
  if (!/^[1-9]\d{5}$/.test(address.pin.trim())) errors.pin = 'Enter a valid 6-digit Indian PIN code.'
  return errors
}
