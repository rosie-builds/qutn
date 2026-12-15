import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, Icon } from '../components/ui'
import { listOrders } from '../db/db'
import { statusLabel } from './Order'

export default function Orders() {
  const { t, store, money, lang } = useStore()
  const orders = store ? listOrders(store) : []
  return (
    <>
      <Header />
      <main className="shell">
        <div className="pagehead">
          <div><h1>{t('orders.title')}</h1><p>{orders.length} {t('orders.items')}</p></div>
          <Link to="/shop" className="link-arrow">{t('cart.continue')}<Icon.Arrow /></Link>
        </div>
        {orders.length === 0 ? (
          <div className="empty">
            <h2>{t('orders.empty')}</h2>
            <p>{t('hero.spec2')}</p>
            <Link to="/shop" className="btn btn--primary">{t('cart.empty.cta')}</Link>
          </div>
        ) : (
          <div className="olist">
            {orders.map((o) => (
              <Link to={`/order/${o.code}`} className="orow" key={o.id}>
                <div>
                  <b>{o.code}</b>
                  <div className="muted">{new Date(o.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')} · {o.items} {t('orders.items')}</div>
                </div>
                <span className="status">{statusLabel(o.status, lang)}</span>
                <span className="num" style={{ fontWeight: 600 }}>{money(o.total)}</span>
                <span className="muted">{t('orders.view')}</span>
              </Link>
            ))}
          </div>
        )}
        <div style={{ height: 40 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
