import records from './checkout.json'

export const { addresses: savedAddresses, banks } = records
export const popularBanks = banks.slice(0, 4)
