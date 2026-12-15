import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard, Icon } from '../components/ui'
import { listProducts } from '../db/db'

export default function Search() {
  const { t, store, categories, catName } = useStore()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [text, setText] = useState(q)
  useEffect(() => setText(q), [q])
  const results = store && q ? listProducts(store, { q }) : []

  return (
    <>
      <Header />
      <main className="shell">
        <div style={{ paddingBlock: 24 }}>
          <form className="searchbar" onSubmit={(e) => { e.preventDefault(); setParams({ q: text }) }}>
            <Icon.Search />
            <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={t('search.placeholder')} />
            {text && <button type="button" onClick={() => { setText(''); setParams({}) }} aria-label={t('common.close')}><Icon.Close /></button>}
          </form>
          <div className="chips" style={{ marginTop: 16 }}>
            {categories.map((c) => (
              <Link key={c.slug} to={`/shop?cat=${c.slug}`} className="chip">{catName(c)}</Link>
            ))}
          </div>
        </div>
        {q && (
          <div className="pagehead" style={{ paddingTop: 0 }}>
            <div><h1>{t('search.title')}</h1><p>{q} · {results.length} {t('common.products')}</p></div>
          </div>
        )}
        {q && results.length === 0 ? (
          <div className="empty"><h2>{t('search.empty')}</h2><Link to="/shop" className="btn btn--primary">{t('cart.empty.cta')}</Link></div>
        ) : (
          <div className="grid">{results.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
        <div style={{ height: 40 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
