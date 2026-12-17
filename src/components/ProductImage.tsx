import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import type { Product } from '../types/shop'

export function ProductImage({ product }: { product: Product }) {
  const [failedImage, setFailedImage] = useState('')
  const alt = `${product.brand} ${product.name} sneaker in ${product.color}`

  return failedImage === product.image ? (
    <div className="image-fallback" role="img" aria-label={`${alt}. Image unavailable.`}>
      <ImageOff size={22} aria-hidden="true" />
    </div>
  ) : (
    <img
      src={import.meta.env.BASE_URL + 'images/' + product.image}
      alt={alt}
      width={512}
      height={422}
      loading="lazy"
      decoding="async"
      onError={() => setFailedImage(product.image)}
    />
  )
}
