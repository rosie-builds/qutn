import { useState } from 'react'
import { useStore } from '../store'
import { Header, Footer, TabBar, Icon } from '../components/ui'
import { CITIES_AR, CITIES_EN } from '../i18n'

export default function Account() {
  const { t, profile, saveUser, ordersCount, favs, cartCount, lang, setLang, resetAll, notify } = useStore()
  const [form, setForm] = useState({ name: profile.name, phone: profile.phone, email: profile.email, city: profile.city, address: profile.address })
  const [confirm, setConfirm] = useState(false)
  const cities = lang === 'ar' ? CITIES_AR : CITIES_EN
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <>
      <Header />
      <main className="shell">
        <div className="pagehead">
          <div><h1>{t('account.title')}</h1><p>{profile.name || (lang === 'ar' ? 'زائر' : 'Guest')}</p></div>
        </div>
        <div className="acct">
          <div>
            <div className="stat3">
              <div><b>{ordersCount}</b><span>{t('account.orders')}</span></div>
              <div><b>{favs.length}</b><span>{t('account.favs')}</span></div>
              <div><b>{cartCount}</b><span>{t('account.cart')}</span></div>
            </div>
            <div className="card">
              <h2>{t('account.profile')}</h2>
              <div className="form">
                <div className="field field--wide">
                  <label>{t('checkout.name')}</label>
                  <input value={form.name} onChange={(e) => set('name', e.target.value)} />
                </div>
                <div className="field">
                  <label>{t('checkout.phone')}</label>
                  <input value={form.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" />
                </div>
                <div className="field">
                  <label>{t('checkout.email')}</label>
                  <input value={form.email} onChange={(e) => set('email', e.target.value)} type="email" />
                </div>
                <div className="field">
                  <label>{t('checkout.city')}</label>
                  <select value={form.city} onChange={(e) => set('city', e.target.value)}>
                    {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>{t('checkout.address')}</label>
                  <input value={form.address} onChange={(e) => set('address', e.target.value)} />
                </div>
              </div>
              <button className="btn btn--primary" style={{ marginTop: 18 }} onClick={() => saveUser(form)}>{t('account.save')}</button>
            </div>
          </div>
          <aside>
            <div className="card" style={{ marginBottom: 16 }}>
              <h2>{t('account.language')}</h2>
              <div className="chips">
                <button className={`chip ${lang === 'ar' ? 'on' : ''}`} onClick={() => setLang('ar')}>العربية</button>
                <button className={`chip ${lang === 'en' ? 'on' : ''}`} onClick={() => setLang('en')}>English</button>
              </div>
            </div>
            <div className="card">
              <h2>{t('account.storage')}</h2>
              <p className="muted">{t('account.storage.body')}</p>
              {!confirm ? (
                <button className="btn btn--ghost btn--sm" style={{ marginTop: 14 }} onClick={() => setConfirm(true)}>{t('account.reset')}</button>
              ) : (
                <div style={{ marginTop: 14 }}>
                  <p className="muted" style={{ marginBottom: 10 }}>{t('account.reset.confirm')}</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn--accent btn--sm" onClick={async () => { await resetAll(); setConfirm(false); notify(t('account.saved')) }}>{t('account.reset')}</button>
                    <button className="btn btn--ghost btn--sm" onClick={() => setConfirm(false)}>{t('common.close')}</button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
        <div style={{ height: 40 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
