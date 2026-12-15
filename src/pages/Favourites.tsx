import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard } from '../components/ui'

export default function Favourites() {
  const { t, favProducts } = useStore()
  return (
    <>
      <Header />
      <main className="shell">
        <div className="pagehead">
          <div><h1>{t('fav.title')}</h1><p>{favProducts.length} {t('common.products')}</p></div>
        </div>
        {favProducts.length === 0 ? (
          <div className="empty">
            <h2>{t('fav.title')}</h2>
            <p>{t('fav.empty')}</p>
            <Link to="/shop" className="btn btn--primary">{t('cart.empty.cta')}</Link>
          </div>
        ) : (
          <div className="grid">{favProducts.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
        <div style={{ height: 40 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
