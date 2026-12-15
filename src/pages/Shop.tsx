import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard, Icon } from '../components/ui'
import { listProducts } from '../db/db'

export default function Shop() {
  const { t, store, categories, catName, lang } = useStore()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const cat = params.get('cat') || 'all'
  const sort = params.get('sort') || 'new'
  const items = store ? listProducts(store, { cat, sort }) : []
  const activeCat = categories.find((c) => c.slug === cat)

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v === 'all' || v === 'new') next.delete(k); else next.set(k, v)
    setParams(next)
  }

  return (
    <>
      <Header />
      <main className="shell">
        <form
          className="searchbar"
          onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`) }}
        >
          <Icon.Search />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search.placeholder')} />
          <button type="submit" className="filter" aria-label={t('nav.search')}><Icon.Filter /></button>
        </form>

        <div className="controls">
          <div className="chips">
            <button className={`chip ${cat === 'all' ? 'on' : ''}`} onClick={() => set('cat', 'all')}>{t('common.all')}</button>
            {categories.map((c) => (
              <button key={c.slug} className={`chip ${cat === c.slug ? 'on' : ''}`} onClick={() => set('cat', c.slug)}>
                {catName(c)}
              </button>
            ))}
          </div>
        </div>

        <div className="sec__head" style={{ marginBottom: 12 }}>
          <div>
            <h2>{activeCat ? catName(activeCat) : (lang === 'ar' ? 'كل المنتجات' : 'All products')}</h2>
            <p>{items.length} {t('common.products')}</p>
          </div>
          <div className="select">
            <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label={t('common.filter')}>
              <option value="new">{t('common.sort.new')}</option>
              <option value="price-asc">{t('common.sort.priceAsc')}</option>
              <option value="price-desc">{t('common.sort.priceDesc')}</option>
              <option value="rating">{t('common.sort.rating')}</option>
            </select>
            <Icon.Chevron />
          </div>
        </div>

        <div className="grid">
          {items.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div style={{ height: 20 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
