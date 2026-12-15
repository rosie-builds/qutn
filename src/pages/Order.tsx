import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, Icon, imgSrc } from '../components/ui'
import { getOrder, orderLines } from '../db/db'

export function statusLabel(status: string, lang: 'ar' | 'en') {
  const map: Record<string, { ar: string; en: string }> = {
    preparing: { ar: 'قيد التجهيز', en: 'Preparing' },
    shipped: { ar: 'في الطريق', en: 'On the way' },
    delivered: { ar: 'تم التسليم', en: 'Delivered' },
  }
  const m = map[status] || { ar: status, en: status }
  return lang === 'ar' ? m.ar : m.en
}

export default function OrderPage() {
  const { code = '' } = useParams()
  const { t, store, money, lang } = useStore()
  const order = store ? getOrder(store, code) : null
  const lines = order && store ? orderLines(store, order.id) : []
  const fresh = typeof window !== 'undefined' && sessionStorage.getItem('qutn.last') === code

  if (!order) {
    return (<><Header /><main className="shell empty"><h2>{t('common.loading')}</h2><Link to="/orders" className="btn btn--ghost">{t('orders.title')}</Link></main><Footer /></>)
  }

  return (
    <>
      <Header />
      <main className="shell">
        {fresh ? (
          <div className="done">
            <div className="tick"><Icon.Check /></div>
            <h1>{t('order.done')}</h1>
            <p>{t('order.done.body')}</p>
            <div className="codebox"><span className="label">{t('order.code')}</span><b>{order.code}</b></div>
            <div className="timeline">
              <div className="now"><b>{t('checkout.step1')}</b><span className="dot" />{new Date(order.created_at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</div>
              <div><b>{t('checkout.step2')}</b><span className="dot" />{order.payment === 'cod' ? t('checkout.cod') : t('checkout.card')}</div>
              <div><b>{t('checkout.step3')}</b><span className="dot" />{statusLabel(order.status, lang)}</div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 28 }}>
              <Link to="/orders" className="btn btn--primary">{t('order.track')}</Link>
              <Link to="/shop" className="btn btn--ghost">{t('order.more')}</Link>
            </div>
          </div>
        ) : null}

        <div style={{ maxWidth: 640, marginInline: 'auto', marginTop: fresh ? 46 : 30 }}>
          <div className="sec__head" style={{ marginBottom: 18 }}>
            <div><p className="label">{t('order.code')}</p><h2>{order.code}</h2></div>
            <span className="status">{statusLabel(order.status, lang)}</span>
          </div>
          <div className="co-items">
            {lines.map((l) => (
              <div className="co-item" key={l.id}>
                <img src={imgSrc(l.image)} alt="" />
                <div>
                  <div>{lang === 'ar' ? l.name_ar : l.name_en}</div>
                  <div className="shipnote">{l.color} · {l.size} · {money(l.price)}</div>
                </div>
                <span className="q">×{l.qty}</span>
              </div>
            ))}
          </div>
          <div className="srow"><span>{t('cart.subtotal')}</span><span className="v">{money(order.subtotal)}</span></div>
          <div className="srow"><span>{t('cart.shipping')}</span><span className="v">{order.shipping === 0 ? t('cart.freeShip') : money(order.shipping)}</span></div>
          {order.discount > 0 && <div className="srow"><span>{t('cart.discount')} ({order.promo})</span><span className="v">−{money(order.discount)}</span></div>}
          <div className="srow total"><span>{t('cart.total')}</span><span className="v">{money(order.total)}</span></div>
          <div className="note" style={{ marginTop: 22 }}>
            <Icon.Truck />
            <span>
              <b style={{ fontWeight: 500 }}>{t('orders.delivery')}:</b> {order.name} · {order.phone}<br />
              {order.address}، {order.city}
            </span>
          </div>
        </div>
        <div style={{ height: 40 }} />
      </main>
      <Footer />
    </>
  )
}
