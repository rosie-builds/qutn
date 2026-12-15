import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Header, Footer, TabBar, Icon, imgSrc } from '../components/ui'

export default function Story() {
  const { t, lang } = useStore()
  const ar = lang === 'ar'
  return (
    <>
      <Header />
      <main className="shell">
        <div className="crumbs"><Link to="/">{t('nav.home')}</Link><span>/</span><span>{t('nav.story')}</span></div>
        <div className="pagehead">
          <div>
            <p className="label">{t('home.workshop')}</p>
            <h1>{ar ? 'الورشة والخامة' : 'The workshop and the cloth'}</h1>
            <p>{ar ? 'كل حاجة عن القطن اللي بنشتغل بيه، والشحن، والإرجاع، والمقاسات.' : 'Everything about the cotton we use, plus shipping, returns and sizing.'}</p>
          </div>
        </div>
        <img src={imgSrc('atelier')} alt="" style={{ width: '100%', aspectRatio: '21 / 9', objectFit: 'cover', borderRadius: 3 }} />

        <div className="band" style={{ marginTop: 44 }}>
          <div className="shell band__inner">
            <div>
              <p className="label">{ar ? 'الخامة' : 'The cloth'}</p>
              <h2>{ar ? 'جيزة 86، مش أي قطن مصري' : 'Giza 86, not just any Egyptian cotton'}</h2>
              <p className="lead">
                {ar
                  ? 'بنشتري دفعات محدودة من قطن جيزة 86 طويل التيلة من مُحلج في المحلة، وبنغزله على خيط رفيع أكتر من القطن التجاري. النتيجة قماش أخف وأقوى، بيتنفس، وبيبقى أنعم بعد كل غسلة بدل ما يهل.'
                  : 'We buy limited lots of long-staple Giza 86 from a gin in El Mahalla and spin it finer than commercial cotton. The result is a lighter, stronger cloth that breathes and softens with every wash instead of thinning out.'}
              </p>
              <div className="stats">
                <div><b>400</b><div><div className="sl">{ar ? 'خيط في البوصة' : 'Threads per inch'}</div><div className="sd">{ar ? 'نسج ساتان للطقم الأساسي' : 'Sateen weave on the core set'}</div></div></div>
                <div><b>36 مم</b><div><div className="sl">{ar ? 'طول التيلة' : 'Staple length'}</div><div className="sd">{ar ? 'أطول من القطن العادي بحوالي 40%' : 'About 40% longer than ordinary cotton'}</div></div></div>
                <div><b>0%</b><div><div className="sl">{ar ? 'خلط بوليستر' : 'Polyester blend'}</div><div className="sd">{ar ? 'قطن 100% في كل المنتجات' : '100% cotton across the range'}</div></div></div>
              </div>
            </div>
            <div className="band__media"><img src={imgSrc('p5-towel-set')} alt="" /></div>
          </div>
        </div>

        <section className="sec">
          <div className="sec__head"><div><h2>{ar ? 'الشحن والإرجاع والمقاسات' : 'Shipping, returns and sizes'}</h2></div></div>
          <div className="stats" style={{ borderTop: '1px solid var(--line)' }}>
            <div><b>48h</b><div><div className="sl">{ar ? 'القاهرة والجيزة' : 'Cairo & Giza'}</div><div className="sd">{ar ? '60 ج.م، ومجانًا فوق 2,500 ج.م' : 'EGP 60, free over EGP 2,500'}</div></div></div>
            <div><b>2–4</b><div><div className="sl">{ar ? 'أيام عمل لباقي المحافظات' : 'Working days elsewhere'}</div><div className="sd">{ar ? 'شحن عبر أرامكس أو بوسطة' : 'Shipped with Aramex or Bosta'}</div></div></div>
            <div><b>14</b><div><div className="sl">{ar ? 'يوم إرجاع' : 'Day returns'}</div><div className="sd">{ar ? 'بشرط عدم الاستخدام وبالفاتورة' : 'Unused, with the invoice'}</div></div></div>
            <div><b>S–XXL</b><div><div className="sl">{ar ? 'المقاسات' : 'Sizes'}</div><div className="sd">{ar ? 'الملايات: مفرد، دوبل، كينج' : 'Bedding: single, double, king'}</div></div></div>
          </div>
          <div style={{ marginTop: 26 }}>
            <Link to="/shop" className="btn btn--primary">{t('hero.cta')}<Icon.Arrow /></Link>
          </div>
        </section>
        <div style={{ height: 30 }} />
      </main>
      <Footer />
      <TabBar />
    </>
  )
}
