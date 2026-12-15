import React from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import type { Product } from '../db/db'
import { fmtNum } from '../i18n'

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const Icon = {
  Search: () => (<svg viewBox="0 0 24 24" {...S}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>),
  Cart: () => (<svg viewBox="0 0 24 24" {...S}><path d="M5 8h14l-1.2 11H6.2L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>),
  Heart: ({ filled }: { filled?: boolean }) => (<svg viewBox="0 0 24 24" {...S} fill={filled ? 'currentColor' : 'none'}><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z" /></svg>),
  User: () => (<svg viewBox="0 0 24 24" {...S}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.3-3.6 3.9-5.2 7-5.2s5.7 1.6 7 5.2" /></svg>),
  Home: () => (<svg viewBox="0 0 24 24" {...S}><path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z" /></svg>),
  Grid: () => (<svg viewBox="0 0 24 24" {...S}><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>),
  Box: () => (<svg viewBox="0 0 24 24" {...S}><path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" /><path d="M4 7l8 4 8-4M12 11v10" /></svg>),
  Star: () => (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.6 6.8 19.4 8 13.6l-4.4-4 5.9-.7L12 3.5Z" /></svg>),
  Arrow: () => (<svg viewBox="0 0 24 24" {...S}><path d="M5 12h14M13 6l6 6-6 6" /></svg>),
  Truck: () => (<svg viewBox="0 0 24 24" {...S}><path d="M3 7h10v9H3zM13 11h4l4 3v2h-8z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17.5" cy="18" r="1.6" /></svg>),
  Check: () => (<svg viewBox="0 0 24 24" {...S}><path d="M5 12.5l4.5 4.5L19 7" /></svg>),
  Menu: () => (<svg viewBox="0 0 24 24" {...S}><path d="M4 7h16M4 12h16M4 17h16" /></svg>),
  Close: () => (<svg viewBox="0 0 24 24" {...S}><path d="M6 6l12 12M18 6L6 18" /></svg>),
  Chevron: () => (<svg viewBox="0 0 24 24" {...S}><path d="M6 9l6 6 6-6" /></svg>),
  Plus: () => (<svg viewBox="0 0 24 24" {...S}><path d="M12 5v14M5 12h14" /></svg>),
  Minus: () => (<svg viewBox="0 0 24 24" {...S}><path d="M5 12h14" /></svg>),
  Bag: () => (<svg viewBox="0 0 24 24" {...S}><path d="M6 8h12l-1 12H7L6 8Z" /><path d="M9.5 8V6.6a2.5 2.5 0 0 1 5 0V8" /></svg>),
  CartFill: () => (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.2 6.5h13.1l-1.6 8.2a2 2 0 0 1-2 1.6H9.4a2 2 0 0 1-2-1.6L6 3.9H3.2V2h3.3a1 1 0 0 1 1 .8l.7 3.7Zm1.3 12.6a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Zm9.4 0a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z"/></svg>),
  Filter: () => (<svg viewBox="0 0 24 24" {...S}><path d="M4 7h16M7 12h10M10 17h4" /></svg>),
  Flame: () => (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2c.6 3-1.2 4.3-2.4 5.6C9.2 9 7.6 10.5 7.6 13.4A5.7 5.7 0 0 0 13 19a5.6 5.6 0 0 0 5.6-5.6c0-2.2-1-3.6-2-5-.3 1-.9 1.7-1.6 2 .3-2.6-.4-6.3-2-8.4Z"/></svg>),
  Spark: () => (<svg viewBox="0 0 24 24" {...S}><path d="M12 3v5M12 16v5M3 12h5M16 12h5M6.5 6.5l3 3M14.5 14.5l3 3M17.5 6.5l-3 3M9.5 14.5l-3 3" /></svg>),
}

export function Money({ value, className = '' }: { value: number; className?: string }) {
  const { lang } = useStore()
  return <span className={`num ${className}`}>{fmtNum(value)} <i>{lang === 'ar' ? 'ج.م' : 'EGP'}</i></span>
}

export function imgSrc(name: string) {
  return `${import.meta.env.BASE_URL}img/${name}.jpg`
}

export function Header() {
  const { t, cartCount, lang, setLang, favs } = useStore()
  const [open, setOpen] = React.useState(false)
  const nav = useNavigate()
  const [q, setQ] = React.useState('')
  const loc = useLocation()
  React.useEffect(() => setOpen(false), [loc.pathname])

  const links = [
    { to: '/shop', label: t('nav.shop') },
    { to: '/shop?cat=bedding', label: t('nav.bedding') },
    { to: '/shop?cat=towels', label: t('nav.towels') },
    { to: '/shop?cat=robes', label: t('nav.robes') },
    { to: '/shop?cat=kitchen', label: t('nav.kitchen') },
    { to: '/story', label: t('nav.story') },
  ]

  return (
    <>
      <header className="header">
        <div className="shell header__inner">
          <Link to="/" className="brand" aria-label="QUTN">
            <span className="brand__ico" aria-hidden>
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M16 27V15" /><path d="M16 15c-4.6 0-8-2.7-8-6.2C8 5.6 11.4 3 16 3s8 2.6 8 5.8c0 3.5-3.4 6.2-8 6.2Z" fill="currentColor" fillOpacity=".12" />
                <path d="M16 15c-3 1.6-6.4 1.4-9-.4M16 15c3 1.6 6.4 1.4 9-.4" />
              </svg>
            </span>
            <span className="brand__mark">{lang === 'ar' ? <>قُ<span>طن</span></> : <>QUT<span>N</span></>}</span>
            <span className="brand__latin">{lang === 'ar' ? 'قطن مصري · القاهرة' : 'EGYPTIAN COTTON'}</span>
          </Link>
          <nav className="nav">
            {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive && !l.to.includes('?') ? 'active' : '')}>{l.label}</NavLink>)}
          </nav>
          <div className="header__actions">
            <form
              onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`) }}
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <button className="iconbtn" type="submit" aria-label={t('nav.search')}><Icon.Search /></button>
            </form>
            <button className="langbtn desk-only" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'ع'}</button>
            <Link to="/favourites" className="iconbtn desk-only" aria-label={t('nav.favourites')}>
              <Icon.Heart filled={favs.length > 0} />
            </Link>
            <Link to="/account" className="iconbtn desk-only" aria-label={t('nav.account')}><Icon.User /></Link>
            <Link to="/cart" className="iconbtn" aria-label={t('nav.cart')}>
              <Icon.Cart />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>
            <button className="iconbtn menu-btn" onClick={() => setOpen((o) => !o)} aria-label={t('common.menu')}>
              {open ? <Icon.Close /> : <Icon.Menu />}
            </button>
          </div>
        </div>
        {open && (
          <div style={{ borderTop: '1px solid var(--line)', background: 'var(--paper-2)' }}>
            <div className="shell" style={{ paddingBlock: 10 }}>
              {links.map((l) => (
                <Link key={l.to} to={l.to} style={{ display: 'block', padding: '11px 0', borderBottom: '1px solid var(--line)', fontSize: 14 }}>{l.label}</Link>
              ))}
              <div style={{ display: 'flex', gap: 8, paddingTop: 12 }}>
                <Link to="/favourites" className="chip">{t('nav.favourites')}</Link>
                <Link to="/account" className="chip">{t('nav.account')}</Link>
                <button className="chip" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  )
}

export function TabBar() {
  const { t, cartCount } = useStore()
  const loc = useLocation()
  const items = [
    { to: '/', label: t('nav.home'), icon: <Icon.Home /> },
    { to: '/shop', label: t('nav.shop'), icon: <Icon.Grid /> },
    { to: '/favourites', label: t('nav.favourites'), icon: <Icon.Heart /> },
    { to: '/orders', label: t('nav.orders'), icon: <Icon.Box /> },
    { to: '/cart', label: t('nav.cart'), icon: <Icon.Cart /> },
  ]
  return (
    <nav className="tabbar">
      {items.map((i) => (
        <Link key={i.to} to={i.to} className={loc.pathname === i.to ? 'on' : ''}>
          {i.icon}
          <span>{i.label}{i.to === '/cart' && cartCount > 0 ? ` (${cartCount})` : ''}</span>
        </Link>
      ))}
    </nav>
  )
}

export function Footer() {
  const { t, categories, catName } = useStore()
  const [email, setEmail] = React.useState('')
  const { notify } = useStore()
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__top">
          <div className="footer__brand">
            <span className="brand__mark">{t('brand.name')}</span>
            <p>{t('brand.sub')}</p>
          </div>
          <div>
            <h4>{t('footer.shop')}</h4>
            <ul>
              <li><Link to="/shop">{t('footer.all')}</Link></li>
              {categories.map((c) => <li key={c.slug}><Link to={`/shop?cat=${c.slug}`}>{catName(c)}</Link></li>)}
            </ul>
          </div>
          <div>
            <h4>{t('footer.help')}</h4>
            <ul>
              <li><Link to="/story">{t('footer.shipping')}</Link></li>
              <li><Link to="/story">{t('footer.returns')}</Link></li>
              <li><Link to="/story">{t('footer.sizes')}</Link></li>
              <li><Link to="/orders">{t('footer.track')}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t('footer.house')}</h4>
            <ul>
              <li><Link to="/story">{t('footer.story')}</Link></li>
              <li><Link to="/story">{t('footer.fabrics')}</Link></li>
              <li><Link to="/story">{t('footer.care')}</Link></li>
              <li><Link to="/story">{t('footer.wholesale')}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t('footer.newsletter')}</h4>
            <p style={{ fontSize: 12, color: '#9C927F' }}>{t('footer.newsletter.body')}</p>
            <form className="news" onSubmit={(e) => { e.preventDefault(); setEmail(''); notify(t('footer.subscribe') + ' ✓') }}>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" type="email" />
              <button type="submit">{t('footer.subscribe')}</button>
            </form>
          </div>
        </div>
        <div className="footer__bottom">
          <span>{t('footer.rights')}</span>
          <span>{t('footer.pay')}</span>
        </div>
        <div className="footer__bottom" style={{ borderTop: 0, paddingTop: 0 }}>
          <span>{t('footer.demo')}</span>
          <span>SQLite · React + Vite · PWA</span>
        </div>
      </div>
    </footer>
  )
}

export function ProductCard({ p }: { p: Product }) {
  const { t, name, money, favs, toggleFav, add } = useStore()
  const on = favs.includes(p.id)
  const off = p.compare_at ? Math.round((1 - p.price / p.compare_at) * 100) : 0
  return (
    <article className="pcard">
      <div className="pcard__media">
        <Link to={`/product/${p.slug}`} aria-label={name(p)}>
          <img src={imgSrc(p.image)} alt={name(p)} loading="lazy" />
        </Link>
        {off > 0 && <span className="badge">-{off}%</span>}
        <button className={`fav ${on ? 'on' : ''}`} onClick={() => toggleFav(p.id)} aria-label={on ? t('product.unfav') : t('product.fav')}>
          <Icon.Heart filled={on} />
        </button>
        <button className="quick" onClick={() => add(p)} aria-label={t('product.addToCart')}><Icon.CartFill /></button>
      </div>
      <div className="pcard__body">
        <h3 className="pcard__name"><Link to={`/product/${p.slug}`}>{name(p)}</Link></h3>
        <div className="pcard__row">
          <span className="price">{money(p.price)}</span>
          {p.compare_at ? <span className="was">{fmtNum(p.compare_at)}</span> : null}
        </div>
        <div className="pcard__rate"><Icon.Star />{p.rating.toFixed(1)} <span>({p.reviews})</span></div>
      </div>
    </article>
  )
}

export function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return <div className="toast">{toast}</div>
}

export function InstallBanner() {
  const { t, canInstall, install } = useStore()
  if (!canInstall) return null
  return (
    <div className="shell" style={{ marginTop: 20 }}>
      <div className="note" style={{ alignItems: 'center' }}>
        <Icon.Spark />
        <span style={{ flex: 1 }}>{t('common.install.body')}</span>
        <button className="btn btn--ghost btn--sm" onClick={install}>{t('common.install')}</button>
      </div>
    </div>
  )
}
