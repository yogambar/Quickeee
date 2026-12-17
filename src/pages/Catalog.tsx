import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, Plus, Search, SearchX, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { ProductImage } from '../components/ProductImage'
import { EmptyState } from '../components/EmptyState'
import { SizeDialog } from '../components/SizeDialog'
import { categories, products, sizes } from '../data/catalogue'
import type { Product } from '../types/shop'
import { discountPercent, money } from '../utils/pricing'
import './catalog.css'

type Sort = 'featured' | 'low' | 'high' | 'discount'
type Filters = { query: string; category: string; size: string; price: string }
const initialFilters: Filters = { query: '', category: '', size: '', price: '' }

const sorters: Record<Exclude<Sort, 'featured'>, (first: Product, second: Product) => number> = {
  low: (first, second) => first.price - second.price,
  high: (first, second) => second.price - first.price,
  discount: (first, second) => discountPercent(second.price, second.mrp) - discountPercent(first.price, first.mrp),
}

function CatalogCard({ product, onChoose }: { product: Product; onChoose: () => void }) {
  const discount = discountPercent(product.price, product.mrp)
  return (
    <article className="catalog-card">
      <div className="product-photo">
        <ProductImage product={product} />
        <span className="discount-tag">−{discount}%</span>
        <button className="quick-add" onClick={onChoose} aria-label={`Choose size for ${product.name}`}>
          <Plus size={21} aria-hidden="true" />
        </button>
      </div>
      <div className="product-details">
        <p className="product-brand">{product.brand} <span aria-hidden="true">/</span> {product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-color">{product.color}</p>
        <p className="product-price"><strong>{money(product.price)}</strong><s aria-label={`MRP ${money(product.mrp)}`}>{money(product.mrp)}</s></p>
      </div>
    </article>
  )
}

export default function Catalog({ add }: { add: (id: string, size: number) => boolean }) {
  const [filters, setFilters] = useState(initialFilters)
  const [sort, setSort] = useState<Sort>('featured')
  const [chosen, setChosen] = useState<Product>()
  const [notice, setNotice] = useState<{ id: number; text: string }>()
  const hasFilters = Object.values(filters).some(Boolean) || sort !== 'featured'
  const query = filters.query.trim().toLowerCase()
  const visible = products.filter((product) =>
    `${product.brand} ${product.name} ${product.color} ${product.category}`.toLowerCase().includes(query) &&
    (!filters.category || product.category === filters.category) &&
    (!filters.size || product.sizes.includes(Number(filters.size))) &&
    (!filters.price || product.price <= Number(filters.price)),
  )
  if (sort !== 'featured') visible.sort(sorters[sort])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(undefined), 4800)
    return () => window.clearTimeout(timer)
  }, [notice])

  function clear() {
    setFilters(initialFilters)
    setSort('featured')
  }

  function changeFilter(name: keyof Filters, value: string) {
    setFilters((previous) => ({ ...previous, [name]: value }))
  }

  return (
    <>
      <section className="campaign site-width" aria-labelledby="campaign-title">
        <picture>
          <source media="(max-width: 639px)" srcSet={import.meta.env.BASE_URL + 'images/night-run-mobile.webp'} />
          <img src={import.meta.env.BASE_URL + 'images/night-run.webp'} alt="Black and lime Night Runner on a concrete plinth" fetchPriority="high" width={1774} height={887} />
        </picture>
        <div className="campaign-content">
          <p className="eyebrow"><span aria-hidden="true" /> THE SNEAKER EDIT</p>
          <h1 id="campaign-title">STREET<br />LEVEL<span>.</span></h1>
          <p className="campaign-description">Court classics, city runners and everything in between.</p>
          <a className="button" href="#collection">Shop sneakers <ArrowDownRight size={17} /></a>
        </div>
      </section>

      <section className="site-width collection" id="collection" aria-labelledby="collection-title">
        <div className="collection-heading">
          <h2 id="collection-title" className="display">THE COLLECTION</h2>
          <span>{products.length} styles</span>
        </div>
        <div className="category-bar" aria-label="Filter by category">
          {['', ...categories].map((category) => (
            <button className="category-chip" aria-pressed={filters.category === category} key={category}
              onClick={() => changeFilter('category', category)}>{category || 'All sneakers'}</button>
          ))}
        </div>
        <div className="catalog-tools">
          <label className="search-box">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search sneakers</span>
            <input type="search" placeholder="Search sneakers" value={filters.query} onChange={(event) => changeFilter('query', event.target.value)} />
          </label>
          <div className="catalog-selects">
            <label><span className="sr-only">Filter by UK size</span><select value={filters.size} onChange={(event) => changeFilter('size', event.target.value)}>
              <option value="">All sizes</option>{sizes.map((size) => <option key={size} value={size}>UK {size}</option>)}
            </select></label>
            <label><span className="sr-only">Filter by maximum price</span><select value={filters.price} onChange={(event) => changeFilter('price', event.target.value)}>
              <option value="">Any price</option>{[1000, 2000, 3500, 5000].map((price) => <option key={price} value={price}>{money(price)} or less</option>)}
            </select></label>
            <label className="catalog-sort"><span className="sr-only">Sort sneakers</span><select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
              <option value="featured">Featured</option><option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option><option value="discount">Highest discount</option>
            </select></label>
          </div>
        </div>
        <div className="results-line"><p role="status">{visible.length} {visible.length === 1 ? 'result' : 'results'}</p>
          {hasFilters && <button className="link-button" onClick={clear}><X size={14} /> Clear filters</button>}
        </div>
        {visible.length ? (
          <div className="catalog-grid">{visible.map((product) => <CatalogCard key={product.id} product={product} onChoose={() => setChosen(product)} />)}</div>
        ) : (
          <EmptyState icon={SearchX} title="No sneakers found" description="Try a different search or remove a filter.">
            <button className="button dark" onClick={clear}>Clear all filters <ArrowRight size={16} /></button>
          </EmptyState>
        )}
      </section>
      {chosen && <SizeDialog product={chosen} onClose={() => setChosen(undefined)} onSelect={(size) => {
        const added = add(chosen.id, size)
        setNotice({
          id: Date.now(),
          text: added ? `${chosen.name} · UK ${size} added to your bag` : 'This size has reached the 99-pair bag limit.',
        })
        setChosen(undefined)
      }} />}
      {notice && <motion.div key={notice.id} className="toast" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {notice.text}<button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice(undefined)}><X size={18} /></button>
      </motion.div>}
    </>
  )
}
