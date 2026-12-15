import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard, Icon } from '../components/ui'
import { listProducts } from '../db/db'

export default function Shop() {
  const { t, store, categories, catName } = useStore()
  const [params, setParams] = useSearchParams()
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
        <div className="crumbs">
          <Link to="/">{t('nav.home')}</Link><span>/</span>
          <span>{activeCat ? catName(activeCat) : t('nav.shop')}</span>
        </div>
        <div className="pagehead">
          <div>
            <h1>{activeCat ? catName(activeCat) : t('nav.shop')}</h1>
            <p>{activeCat ? (useBlurbText(activeCat)) : t('hero.spec2')} · {items.length} {t('common.products')}</p>
          </div>
        </div>
        <div className="controls">
          <div className="chips">
            <button className={`chip ${cat === 'all' ? 'on' : ''}`} onClick={() => set('cat', 'all')}>{t('common.all')}</button>
            {categories.map((c) => (
              <button key={c.slug} className={`chip ${cat === c.slug ? 'on' : ''}`} onClick={() => set('cat', c.slug)}>
                {catName(c)} <small>{c.count}</small>
              </button>
            ))}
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
        <div style={{ height: 40 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}

function useBlurbText(c: { blurb_ar: string; blurb_en: string }) {
  const { lang } = useStore()
  return lang === 'ar' ? c.blurb_ar : c.blurb_en
}
