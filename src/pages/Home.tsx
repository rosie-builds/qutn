import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard, InstallBanner, Icon, imgSrc } from '../components/ui'
import { getProduct, listProducts } from '../db/db'

const CAT_IMG: Record<string, string> = {
  bedding: 'p1-sheets-satin', towels: 'p5-towel-set', robes: 'p8-waffle-robe', kitchen: 'p12-apron', pillows: 'p13-pillow',
}

export default function Home() {
  const { t, store, categories, catName, name, money, material, lang } = useStore()
  const hero = store ? getProduct(store, 'sateen-400-sheet-set') : null
  const all = store ? listProducts(store, {}) : []
  const offers = all.filter((p) => p.compare_at).slice(0, 4)
  const newest = store ? listProducts(store, { notFeatured: true, limit: 4 }) : []

  return (
    <>
      <Header />
      <main>
        <section className="shell hero">
          <div className="hero__blob" />
          <div className="hero__head">
            <p className="label">{t('hero.eyebrow')}</p>
            <h1>
              {lang === 'ar'
                ? <>قطن مصري، <span className="hl">يتلمس</span> قبل ما يتشاف.</>
                : <>Egyptian cotton you <span className="hl">feel</span> before you see.</>}
            </h1>
            <div className="hero__aside">
              <p>{t('hero.body')}</p>
              <div className="hero__cta">
                <Link to="/shop" className="btn btn--primary">{t('hero.cta')}<Icon.Arrow /></Link>
              </div>
            </div>
          </div>
          <figure className="hero__media" style={{ margin: 0 }}>
            <img src={imgSrc('hero-bed')} alt="" />
            {hero && (
              <Link to={`/product/${hero.slug}`} className="hero__card">
                <div>
                  <span className="label">{t('hero.cardLabel')}</span>
                  <strong>{name(hero)}</strong>
                  <span className="price">{money(hero.price)}</span>
                </div>
              </Link>
            )}
            <div className="hero__dots"><i className="on" /><i /><i /></div>
          </figure>
          <div className="hero__specs">
            <div><b>400</b><span>{t('hero.spec1')}</span></div>
            <div><b>Giza 86</b><span>{t('hero.spec2')}</span></div>
            <div><b>48h</b><span>{t('hero.spec3')}</span></div>
          </div>
        </section>

        <section className="shell sec">
          <div className="sec__head">
            <div>
              <h2>{t('home.categories')}</h2>
            </div>
            <Link to="/shop" className="link-arrow">{t('common.viewAll')}<Icon.Arrow /></Link>
          </div>
          <div className="cats">
            {categories.map((c) => (
              <Link key={c.slug} to={`/shop?cat=${c.slug}`}>
                <span className="thumb"><img src={imgSrc(CAT_IMG[c.slug] || 'p1-sheets-satin')} alt="" loading="lazy" /></span>
                <h3>{catName(c)}</h3>
              </Link>
            ))}
          </div>
        </section>

        <section className="shell sec sec--offers">
          <div className="sec__head">
            <div>
              <h2><Icon.Flame />{lang === 'ar' ? 'عروض خاصة' : 'Special offers'}</h2>
            </div>
            <Link to="/shop" className="link-arrow">{t('common.viewAll')}<Icon.Arrow /></Link>
          </div>
          <div className="grid">
            {offers.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>

        <section className="shell">
          <div className="promo-banner">
            <div>
              <h3>{lang === 'ar' ? 'شحن مجاني' : 'Free shipping'}</h3>
              <p>{lang === 'ar' ? 'على الطلبات فوق 2,500 ج.م · القاهرة والجيزة خلال 48 ساعة' : 'On orders over EGP 2,500 · Cairo & Giza in 48 hours'}</p>
              <Link to="/shop" className="btn btn--teal">{lang === 'ar' ? 'تسوّق دلوقتي' : 'Shop now'}<Icon.Arrow /></Link>
            </div>
            <img src={imgSrc('p5-towel-set')} alt="" loading="lazy" />
          </div>
        </section>

        <section className="shell sec">
          <div className="sec__head">
            <div><h2>{t('home.new')}</h2></div>
            <Link to="/shop?sort=new" className="link-arrow">{t('common.viewAll')}<Icon.Arrow /></Link>
          </div>
          <div className="grid">
            {newest.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>

        <section className="shell">
          <div className="band">
            <div className="band__inner">
              <div className="band__media"><img src={imgSrc('p1-sheets-satin')} alt="" /></div>
              <div>
                <p className="label">{t('home.why')}</p>
                <h2>{lang === 'ar' ? 'جيزة 86، مش أي قطن مصري' : 'Giza 86, not just any Egyptian cotton'}</h2>
                <p className="lead">{t('home.why.body')}</p>
                <div className="stats">
                  {[1, 2, 3].map((i) => (
                    <div key={i}>
                      <b>{t(`home.stat${i}.v`)}</b>
                      <div>
                        <div className="sl">{t(`home.stat${i}.l`)}</div>
                        <div className="sd">{t(`home.stat${i}.d`)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="shell workshop">
          <img src={imgSrc('atelier')} alt="" />
          <div>
            <p className="label">{t('home.workshop')}</p>
            <h2>{t('home.workshop')}</h2>
            <p>{t('home.workshop.body')}</p>
            <div style={{ marginTop: 12 }}>
              <Link to="/story" className="link-arrow">{t('home.workshop.link')}<Icon.Arrow /></Link>
            </div>
          </div>
        </section>
        <InstallBanner />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
