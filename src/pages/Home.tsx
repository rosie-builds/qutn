import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, ProductCard, InstallBanner, Icon, imgSrc } from '../components/ui'
import { getProduct, listProducts } from '../db/db'

export default function Home() {
  const { t, store, categories, catName, name, money, material, lang } = useStore()
  const hero = store ? getProduct(store, 'sateen-400-sheet-set') : null
  const featured = store ? listProducts(store, { featured: true }).filter((p) => p.slug !== 'sateen-400-sheet-set').slice(0, 3) : []
  const newest = store ? listProducts(store, { notFeatured: true, limit: 4 }) : []

  return (
    <>
      <Header />
      <main>
        <section className="shell hero">
          <div className="hero__head">
            <div>
              <p className="label">{t('hero.eyebrow')}</p>
              <h1>{t('hero.title')}</h1>
            </div>
            <div className="hero__aside">
              <p>{t('hero.body')}</p>
              <div className="hero__cta">
                <Link to="/shop" className="btn btn--primary">{t('hero.cta')}<Icon.Arrow /></Link>
                <Link to="/story" className="btn btn--ghost">{t('hero.cta2')}</Link>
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
                </div>
                <span className="price">{money(hero.price)}</span>
              </Link>
            )}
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
              <p className="label">{t('home.categories')}</p>
              <h2>{t('home.categories')}</h2>
            </div>
            <Link to="/shop" className="link-arrow">{t('common.viewAll')}<Icon.Arrow /></Link>
          </div>
          <div className="cats">
            {categories.map((c, i) => (
              <Link key={c.slug} to={`/shop?cat=${c.slug}`}>
                <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                <h3>{catName(c)}</h3>
                <p>{lang === 'ar' ? c.blurb_ar : c.blurb_en}</p>
                <div className="count"><span>{c.count} {t('common.products')}</span><Icon.Arrow /></div>
              </Link>
            ))}
          </div>
        </section>

        <section className="shell sec">
          <div className="sec__head">
            <div>
              <p className="label">{t('home.featured.sub')}</p>
              <h2>{t('home.featured')}</h2>
            </div>
            <Link to="/shop" className="link-arrow">{t('common.viewAll')}<Icon.Arrow /></Link>
          </div>
          <div className="fsplit">
            {hero && (
              <Link to={`/product/${hero.slug}`} className="fsplit__big">
                <img src={imgSrc(hero.image)} alt={name(hero)} />
                <div className="fsplit__overlay">
                  <span className="label">{t('hero.cardLabel')}</span>
                  <h3>{name(hero)}</h3>
                  <p>{money(hero.price)} · {material(hero)}</p>
                </div>
              </Link>
            )}
            <div className="fsplit__list">
              {featured.map((p) => (
                <Link key={p.id} to={`/product/${p.slug}`} className="frow">
                  <img src={imgSrc(p.image)} alt={name(p)} loading="lazy" />
                  <div className="frow__body">
                    <p className="pcard__mat">{material(p)}</p>
                    <h3>{name(p)}</h3>
                    <div className="pcard__row">
                      <span className="price">{money(p.price)}</span>
                      {p.compare_at ? <span className="was">{p.compare_at}</span> : null}
                    </div>
                  </div>
                  <Icon.Arrow />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="band">
          <div className="shell band__inner">
            <div className="band__media">
              <img src={imgSrc('p1-sheets-satin')} alt="" />
            </div>
            <div>
              <p className="label">{t('home.why')}</p>
              <h2>{t('home.why')}</h2>
              <p className="lead">{t('home.why.body')}</p>
              <div className="stats">
                {[1, 2, 3, 4].map((i) => (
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
        </section>

        <section className="shell sec">
          <div className="sec__head">
            <div>
              <p className="label">{t('home.new.sub')}</p>
              <h2>{t('home.new')}</h2>
            </div>
            <Link to="/shop?sort=new" className="link-arrow">{t('common.viewAll')}<Icon.Arrow /></Link>
          </div>
          <div className="grid">
            {newest.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>

        <section className="shell workshop">
          <img src={imgSrc('atelier')} alt="" />
          <div>
            <p className="label">{t('home.workshop')}</p>
            <h2>{t('home.workshop')}</h2>
            <p>{t('home.workshop.body')}</p>
            <div style={{ marginTop: 22 }}>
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
