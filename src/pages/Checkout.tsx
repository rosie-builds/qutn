import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, SHIPPING_FEE, FREE_SHIPPING_OVER } from '../store'
import { Header, Footer, Icon, imgSrc } from '../components/ui'
import { CITIES_AR, CITIES_EN } from '../i18n'
import { usePromo } from './Cart'

export default function Checkout() {
  const { t, cart, subtotal, money, profile, placeOrder, lang, notify } = useStore()
  const { code, percent } = usePromo()
  const nav = useNavigate()
  const [form, setForm] = useState({
    name: profile.name || '', phone: profile.phone || '', email: profile.email || '',
    city: profile.city || (lang === 'ar' ? 'القاهرة' : 'Cairo'), address: profile.address || '', notes: '',
  })
  const [payment, setPayment] = useState('cod')
  const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE
  const discount = Math.round((subtotal * percent) / 100)
  const total = Math.max(0, subtotal - discount) + shipping
  const cities = lang === 'ar' ? CITIES_AR : CITIES_EN
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || form.phone.trim().length < 8 || !form.address.trim()) {
      notify(t('checkout.required')); return
    }
    const order = placeOrder({
      ...form, payment, promo: percent > 0 ? code : null,
      subtotal, shipping, discount, total,
    })
    if (order) { sessionStorage.setItem('qutn.last', order.code); nav(`/order/${order.code}`) }
  }

  if (cart.length === 0) {
    return (<><Header /><main className="shell empty"><h2>{t('cart.empty')}</h2><Link className="btn btn--primary" to="/shop">{t('cart.empty.cta')}</Link></main><Footer /></>)
  }

  return (
    <>
      <Header />
      <main className="shell">
        <div className="pagehead">
          <div><h1>{t('checkout.title')}</h1><p>{t('checkout.demo')}</p></div>
          <Link to="/cart" className="link-arrow">{t('cart.title')}<Icon.Arrow /></Link>
        </div>
        <div className="steps">
          <div className="on"><b>1</b>{t('checkout.step1')}</div>
          <div className="on"><b>2</b>{t('checkout.step2')}</div>
          <div><b>3</b>{t('checkout.step3')}</div>
        </div>
        <form className="co-grid" onSubmit={submit}>
          <div>
            <div className="form">
              <div className="field field--wide">
                <label>{t('checkout.name')}</label>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder={lang === 'ar' ? 'محمد حسن' : 'Mohamed Hassan'} />
              </div>
              <div className="field">
                <label>{t('checkout.phone')}</label>
                <input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0100 000 0000" inputMode="tel" />
              </div>
              <div className="field">
                <label>{t('checkout.email')}</label>
                <input value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" type="email" />
              </div>
              <div className="field">
                <label>{t('checkout.city')}</label>
                <select value={form.city} onChange={(e) => set('city', e.target.value)}>
                  {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>{t('checkout.address')}</label>
                <input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder={lang === 'ar' ? 'شارع، رقم العمارة، الدور' : 'Street, building, floor'} />
              </div>
              <div className="field field--wide">
                <label>{t('checkout.notes')}</label>
                <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder={lang === 'ar' ? 'ملاحظات للمندوب' : 'Notes for the courier'} />
              </div>
            </div>
            <div className="opt">
              <div className="opt__head"><span className="label">{t('checkout.payment')}</span></div>
              <div className="pays">
                <label className={`pay ${payment === 'cod' ? 'on' : ''}`}>
                  <span className="dot" />
                  <input type="radio" name="pay" checked={payment === 'cod'} onChange={() => setPayment('cod')} style={{ display: 'none' }} />
                  <span><b>{t('checkout.cod')}</b><span>{t('checkout.cod.desc')}</span></span>
                </label>
                <label className={`pay ${payment === 'card' ? 'on' : ''}`}>
                  <span className="dot" />
                  <input type="radio" name="pay" checked={payment === 'card'} onChange={() => setPayment('card')} style={{ display: 'none' }} />
                  <span><b>{t('checkout.card')}</b><span>{t('checkout.card.desc')}</span></span>
                </label>
              </div>
            </div>
          </div>
          <aside className="co-side">
            <div className="summary">
              <h2>{t('checkout.review')}</h2>
              <div className="co-items">
                {cart.map((l) => (
                  <div className="co-item" key={l.id}>
                    <img src={imgSrc(l.image)} alt="" />
                    <div>
                      <div>{lang === 'ar' ? l.name_ar : l.name_en}</div>
                      <div className="shipnote">{l.color} · {l.size}</div>
                    </div>
                    <span className="q">×{l.qty}</span>
                  </div>
                ))}
              </div>
              <div className="srow"><span>{t('cart.subtotal')}</span><span className="v">{money(subtotal)}</span></div>
              <div className="srow"><span>{t('cart.shipping')}</span><span className="v">{shipping === 0 ? t('cart.freeShip') : money(shipping)}</span></div>
              {discount > 0 && <div className="srow"><span>{t('cart.discount')}</span><span className="v" style={{ color: 'var(--accent)' }}>−{money(discount)}</span></div>}
              <div className="srow total"><span>{t('cart.total')}</span><span className="v">{money(total)}</span></div>
              <button className="btn btn--accent btn--block" type="submit" style={{ marginTop: 14 }}>{t('checkout.place')}</button>
              <p className="shipnote" style={{ marginTop: 12, textAlign: 'center' }}>{t('checkout.demo')}</p>
            </div>
          </aside>
        </form>
        <div style={{ height: 40 }} />
      </main>
      <Footer />
    </>
  )
}
