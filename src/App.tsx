import { Package, ShoppingBag } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import './components/components.css'
import { Link } from 'react-router-dom'

const Catalog = lazy(() => import('./pages/Catalog'))

function CatalogSkeleton() {
  return (
    <div className="site-width page-section" role="status">
      <span className="sr-only">Loading sneakers</span>
      <div className="skeleton skeleton-hero" aria-hidden="true" />
      <div className="catalog-grid" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <div className="skeleton skeleton-card" key={i} />)}</div>
    </div>
  )
}

export default function App() {
  const [count, setCount] = useState(0)
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="promo"><Package size={14} aria-hidden="true" /> Free delivery on orders over ₹999</div>
      <header className="site-header">
        <div className="site-width header-inner">
          <Link to="/" className="wordmark" aria-label="Sole District home">
            <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" width="32" height="32" />
            SOLE<span>DISTRICT</span>
          </Link>
          <Link to="/" className="bag-link"><ShoppingBag size={20} /> Bag <span>{count}</span></Link>
        </div>
      </header>
      <main id="main">
        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog add={() => setCount((value) => value + 1)} />
        </Suspense>
      </main>
      <footer className="site-footer"><div className="site-width footer-inner"><strong>SOLE DISTRICT</strong><p>Made with ❤️ by Yogambar Singh</p></div></footer>
    </>
  )
}
