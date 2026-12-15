import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './store'
import { Toast } from './components/ui'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductPage from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderPage from './pages/Order'
import Orders from './pages/Orders'
import Favourites from './pages/Favourites'
import Account from './pages/Account'
import Search from './pages/Search'
import Story from './pages/Story'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { ready, dir, lang, t } = useStore()

  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = lang
  }, [dir, lang])

  if (!ready) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: 34, marginBottom: 8 }}>قُطن</div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{t('common.loading')}</div>
        </div>
      </div>
    )
  }

  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:code" element={<OrderPage />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/account" element={<Account />} />
        <Route path="/search" element={<Search />} />
        <Route path="/story" element={<Story />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Toast />
    </>
  )
}
