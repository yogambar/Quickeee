import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { Dialog } from './Dialog'
import { ProductImage } from './ProductImage'
import type { Product } from '../types/shop'
import { money } from '../utils/pricing'

interface Props {
  product: Product
  current?: number
  onClose: () => void
  onSelect: (size: number) => void
}

export function SizeDialog({ product, current, onClose, onSelect }: Props) {
  const [selected, setSelected] = useState(current)
  return (
    <Dialog title={current ? 'Change size' : 'Choose your size'} onClose={onClose}>
      <div className="size-product">
        <ProductImage product={product} />
        <div><p className="eyebrow muted">{product.brand}</p><h3>{product.name}</h3><p>{money(product.price)}</p></div>
      </div>
      <fieldset className="size-field">
        <legend>UK shoe size</legend>
        <div className="size-options">
          {product.sizes.map((size) => (
            <label className="choice size-choice" key={size}>
              <input type="radio" name="size" value={size} checked={selected === size} onChange={() => setSelected(size)} />
              <span>{size}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button className="button full" disabled={selected === undefined || selected === current}
        onClick={() => { if (selected !== undefined) onSelect(selected) }}>
        <ShoppingBag size={17} /> {current ? 'Save size' : 'Add to bag'}
      </button>
    </Dialog>
  )
}
