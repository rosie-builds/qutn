import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, SHIPPING_FEE, FREE_SHIPPING_OVER } from '../store'
import { Header, Footer, TabBar, Icon, imgSrc } from '../components/ui'
import { checkPromo } from '../db/db'

export function usePromo() {
  const { store, notify, t } = useStore()
  const [code, setCode] = useState(() => localStorage.getItem('qutn.promo') || '')
  const [percent, setPercent] = useState(() => Number(localStorage.getItem('qutn.promo.percent') || 0))
  const apply = (raw: string) => {
    if (!store) return
    const found = checkPromo(store, raw)
    if (found) {
      setPercent(found.percent); setCode(found.code)
      localStorage.setItem('qutn.promo', found.code)
      localStorage.setItem('qutn.promo.percent', String(found.percent))
      notify(t('cart.promoOk'))
    } else {
      setPercent(0); setCode('')
      localStorage.removeItem('qutn.promo'); localStorage.removeItem('qutn.promo.percent')
      notify(t('cart.promoBad'))
    }
  }
  const clear = () => { setPercent(0); setCode(''); localStorage.removeItem('qutn.promo'); localStorage.removeItem('qutn.promo.percent') }
  return { code, percent, apply, clear }
}

export default function Cart() {
  const { t, cart, subtotal, money, setQty, removeLine, lang } = useStore()
  const { code, percent, apply, clear } = usePromo()
  const [input, setInput] = useState('')
  const nav = useNavigate()
  const shipping = cart.length === 0 ? 0 : subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE
  const discount = Math.round((subtotal * percent) / 100)
  const total = Math.max(0, subtotal - discount) + shipping
  const remaining = Math.max(0, FREE_SHIPPING_OVER - subtotal)
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100)

  return (
    <>
      <Header />
      <main className="shell">
        <div className="pagehead">
          <div>
            <h1>{t('cart.title')}</h1>
            <p>{cart.length} {t('common.products')}</p>
          </div>
          <Link to="/shop" className="link-arrow">{t('cart.continue')}<Icon.Arrow /></Link>
        </div>
        {cart.length === 0 ? (
          <div className="empty">
            <h2>{t('cart.empty')}</h2>
            <p>{t('hero.spec2')}</p>
            <Link to="/shop" className="btn btn--primary">{t('cart.empty.cta')}</Link>
          </div>
        ) : (
          <div className="cart">
            <div className="lines">
              {cart.map((l) => (
                <div className="line" key={l.id}>
                  <Link to={`/product/${l.slug}`}><img src={imgSrc(l.image)} alt="" /></Link>
                  <div className="line__body">
                    <div className="line__top">
                      <span className="line__name">{lang === 'ar' ? l.name_ar : l.name_en}</span>
                      <span className="line__price">{money(l.price * l.qty)}</span>
                    </div>
                    <div className="line__meta">{l.color} · {l.size} · {lang === 'ar' ? l.material_ar : l.material_en}</div>
                    <div className="line__foot">
                      <div className="stepper" style={{ height: 34 }}>
                        <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="-"><Icon.Minus /></button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="+"><Icon.Plus /></button>
                      </div>
                      <button className="line__rm" onClick={() => removeLine(l.id)}>{t('cart.remove')}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <aside className="summary">
              <h2>{t('cart.summary')}</h2>
              <div className="shipbar"><i style={{ width: `${pct}%` }} /></div>
              {remaining > 0 && (
                <div className="shipnote">{`${t('cart.freeShipLeft')} ${money(remaining)} ${t('cart.freeShipLeft2')}`}</div>
              )}
              <div style={{ marginTop: 14 }}>
                <div className="srow"><span>{t('cart.subtotal')}</span><span className="v">{money(subtotal)}</span></div>
                <div className="srow"><span>{t('cart.shipping')}</span><span className="v">{shipping === 0 ? t('cart.freeShip') : money(shipping)}</span></div>
                {discount > 0 && <div className="srow"><span>{t('cart.discount')} ({code})</span><span className="v" style={{ color: 'var(--accent)' }}>−{money(discount)}</span></div>}
                <div className="srow total"><span>{t('cart.total')}</span><span className="v">{money(total)}</span></div>
              </div>
              <div className="promo">
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('cart.promo')} />
                <button className="btn btn--ghost btn--sm" onClick={() => apply(input)}>{t('cart.promoApply')}</button>
              </div>
              {percent > 0 && (
                <div className="shipnote" style={{ marginBottom: 10, color: 'var(--accent)' }}>
                  {code} · −{percent}% <button onClick={clear} style={{ textDecoration: 'underline', marginInlineStart: 6 }}>{t('cart.remove')}</button>
                </div>
              )}
              <button className="btn btn--accent btn--block" onClick={() => nav('/checkout')}>{t('cart.checkout')}</button>
              <p className="shipnote" style={{ marginTop: 12, textAlign: 'center' }}>{t('cart.cod')}</p>
            </aside>
          </div>
        )}
        <div style={{ height: 40 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
