import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard, Icon, imgSrc } from '../components/ui'
import { getProduct, relatedProducts } from '../db/db'
import { fmtNum } from '../i18n'

export default function ProductPage() {
  const { slug = '' } = useParams()
  const { t, store, categories, name, tagline, desc, material, badge, money, lang, add, favs, toggleFav, catName } = useStore()
  const nav = useNavigate()
  const p = store ? getProduct(store, slug) : null
  const sizes = p ? (lang === 'ar' ? p.sizes_ar : p.sizes_en).split(',') : []
  const colors = p ? (lang === 'ar' ? p.colors_ar : p.colors_en).split(',') : []
  const [size, setSize] = useState<string | null>(null)
  const [color, setColor] = useState<string | null>(null)
  const [qty, setQty] = useState(1)

  if (!p) {
    return (<><Header /><main className="shell empty"><h2>{t('common.loading')}</h2></main></>)
  }
  const chosenSize = size || sizes[0]
  const chosenColor = color || colors[0]
  const on = favs.includes(p.id)
  const related = store ? relatedProducts(store, p, 3) : []
  const save = p.compare_at ? p.compare_at - p.price : 0

  return (
    <>
      <Header />
      <main className="shell">
        <div className="crumbs">
          <Link to="/">{t('nav.home')}</Link><span>/</span>
          <Link to="/shop">{t('nav.shop')}</Link><span>/</span>
          <Link to={`/shop?cat=${p.cat_slug}`}>{catName(categories.find((c) => c.slug === p.cat_slug) || { name_ar: p.cat_slug, name_en: p.cat_slug })}</Link><span>/</span>
          <span>{name(p)}</span>
        </div>
        <div className="pdp">
          <div className="pdp__media">
            <img src={imgSrc(p.image)} alt={name(p)} />
            <div className="pdp__strip">
              <div>{t('product.material')}<b>{material(p)}</b></div>
              <div>{t('product.size')}<b>{sizes.join(' · ')}</b></div>
              <div>{t('product.qty')}<b>{p.stock} {t('product.inStock')}</b></div>
            </div>
          </div>
          <div>
            <p className="label">{material(p)}</p>
            <h1>{name(p)}</h1>
            <p className="pdp__tag">{tagline(p)}</p>
            <div className="pdp__meta">
              <span className="rate" style={{ margin: 0 }}><Icon.Star />{p.rating.toFixed(1)}</span>
              <span>{p.reviews} {t('product.reviews')}</span>
              {badge(p) && <span className="badge" style={{ position: 'static' }}>{badge(p)}</span>}
            </div>
            <div className="pdp__price">
              <span className="price">{money(p.price)}</span>
              {p.compare_at ? <span className="was">{fmtNum(p.compare_at)}</span> : null}
              {save > 0 && <span className="save">{t('product.save')} {money(save)}</span>}
            </div>
            <div className="opt">
              <div className="opt__head"><span className="label">{t('product.color')}</span><span>{chosenColor}</span></div>
              <div className="swatches">
                {colors.map((c) => (
                  <button key={c} data-c={c} className={`swatch ${chosenColor === c ? 'on' : ''}`} onClick={() => setColor(c)} aria-label={c} />
                ))}
              </div>
            </div>
            <div className="opt">
              <div className="opt__head"><span className="label">{t('product.size')}</span><span>{sizes.join(' · ')}</span></div>
              <div className="sizes">
                {sizes.map((s) => (
                  <button key={s} className={`size ${chosenSize === s ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>
                ))}
              </div>
            </div>
            <div className="buy">
              <div className="stepper">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-"><Icon.Minus /></button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="+"><Icon.Plus /></button>
              </div>
              <button className="btn btn--accent" onClick={() => add(p, chosenSize, chosenColor, qty)}>{t('product.addToCart')}</button>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="btn btn--ghost btn--sm" style={{ flex: 1 }} onClick={() => { add(p, chosenSize, chosenColor, qty); nav('/cart') }}>{t('product.buyNow')}</button>
              <button className="btn btn--ghost btn--sm" onClick={() => toggleFav(p.id)}>
                <Icon.Heart filled={on} />{on ? t('product.unfav') : t('product.fav')}
              </button>
            </div>
            <div className="note">
              <Icon.Truck />
              <span>{lang === 'ar' ? 'توصيل القاهرة والجيزة خلال 48 ساعة · شحن مجاني فوق 2,500 ج.م · إرجاع 14 يوم' : 'Cairo & Giza in 48 hours · free shipping over EGP 2,500 · 14-day returns'}</span>
            </div>
            <div className="acc">
              <details open>
                <summary>{t('product.material')}</summary>
                <p>{desc(p)}</p>
              </details>
              <details>
                <summary>{t('product.care')}</summary>
                <p>{t('product.care.body')}</p>
              </details>
              <details>
                <summary>{t('product.shipping')}</summary>
                <p>{t('product.shipping.body')}</p>
              </details>
            </div>
          </div>
        </div>
        {related.length > 0 && (
          <section className="sec">
            <div className="sec__head"><div><p className="label">{t('product.related')}</p><h2>{t('product.related')}</h2></div></div>
            <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
          </section>
        )}
        <div style={{ height: 30 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
