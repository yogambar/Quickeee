import { Package, ShoppingBag } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import './components/components.css'
import './components/shopping.css'
import { useShop } from './hooks/useShop'
import { MAX_QUANTITY } from './context/shopState'
import { StoreErrorBoundary } from './components/StoreErrorBoundary'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'

const Catalog = lazy(() => import('./pages/Catalog'))
const Bag = lazy(() => import('./pages/Bag'))
const Coupons = lazy(() => import('./pages/Coupons'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Success = lazy(() => import('./pages/Success'))

const pageTitles: Record<string, string> = { '/bag': 'Your Bag', '/coupons': 'Coupons', '/checkout': 'Checkout', '/success': 'Order Confirmed' }

function RouteSkeleton({ listing }: { listing: boolean }) {
  return (
    <div className="site-width page-section" role="status">
      <span className="sr-only">{listing ? 'Loading sneakers' : 'Loading page'}</span>
      <div className={`skeleton ${listing ? 'skeleton-hero' : 'skeleton-page'}`} aria-hidden="true" />
      {listing && <div className="skeleton-grid" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <div className="skeleton skeleton-card" key={i} />)}</div>}
    </div>
  )
}

export default function App() {
  const { count, dispatch, state } = useShop()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  useEffect(() => {
    const title = pageTitles[pathname.replace(/\/$/, '')]
    document.title = title ? `${title} | SOLE DISTRICT` : 'SOLE DISTRICT | Sneaker Store'
    if (previousPath.current !== pathname) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
      previousPath.current = pathname
    }
  }, [pathname])
  function add(productId: string, size: number) {
    const existing = state.items.find((item) => item.productId === productId && item.size === size)
    if (!state.orderPending && existing && existing.quantity >= MAX_QUANTITY) return false
    dispatch({ type: 'cart/add', productId, size })
    return true
  }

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
          <nav aria-label="Store" className="header-nav">
            <Link to="/">Sneakers</Link><Link to="/coupons">Offers</Link>
          </nav>
          <Link to="/bag" className="bag-link" aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}><ShoppingBag size={20} /> Bag <span>{count}</span></Link>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <StoreErrorBoundary key={pathname}>
        <Suspense fallback={<RouteSkeleton listing={pathname === '/'} />}>
          <Routes>
            <Route index element={<Catalog add={add} />} />
            <Route path="bag" element={<Bag />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="success" element={<Success />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        </StoreErrorBoundary>
      </main>
      <footer className="site-footer"><div className="site-width footer-inner"><strong>SOLE DISTRICT</strong><p>Made with ❤️ by Yogambar Singh</p></div></footer>
    </>
  )
}
