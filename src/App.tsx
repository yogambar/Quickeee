import { ArrowUpRight, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="promo">Free delivery on orders over ₹999</div>
      <header className="site-header">
        <div className="site-width header-inner">
          <Link to="/" className="wordmark" aria-label="Sole District home">
            <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" width="32" height="32" />
            SOLE<span>DISTRICT</span>
          </Link>
          <Link to="/" className="bag-link"><ShoppingBag size={20} /> Bag <span>0</span></Link>
        </div>
      </header>
      <main id="main" className="site-width page-section">
        <h1>SOLE DISTRICT</h1>
        <p>A curated sneaker store.</p>
        <a href="#main" className="button">Explore the collection <ArrowUpRight size={17} /></a>
      </main>
      <footer className="site-footer"><div className="site-width footer-inner"><strong>SOLE DISTRICT</strong><p>Made with ❤️ by Yogambar Singh</p></div></footer>
    </>
  )
}
