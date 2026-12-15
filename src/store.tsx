import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  openStore, Store, type CartLine, type Category, type Profile, type Product,
  addToCart, setCartQty, removeCartLine, listCart, listCategories, listFavourites,
  favouriteIds, toggleFavourite, getProfile, saveProfile, countOrders, createOrder, type NewOrder, type Order,
} from './db/db'
import { fmtNum, makeT, type Lang } from './i18n'

export const SHIPPING_FEE = 60
export const FREE_SHIPPING_OVER = 2500

type Ctx = {
  ready: boolean
  lang: Lang
  dir: 'rtl' | 'ltr'
  setLang: (l: Lang) => void
  t: (k: string) => string
  name: (p: Product) => string
  tagline: (p: Product) => string
  desc: (p: Product) => string
  material: (p: Product) => string
  badge: (p: Product) => string | null
  catName: (c: { name_ar: string; name_en: string }) => string
  money: (n: number) => string
  store: Store | null
  categories: Category[]
  cart: CartLine[]
  cartCount: number
  subtotal: number
  favs: number[]
  favProducts: Product[]
  profile: Profile
  ordersCount: number
  add: (p: Product, size?: string, color?: string, qty?: number) => void
  setQty: (id: number, qty: number) => void
  removeLine: (id: number) => void
  toggleFav: (id: number) => void
  saveUser: (p: Omit<Profile, 'id'>) => void
  placeOrder: (o: NewOrder) => Order | null
  resetAll: () => Promise<void>
  notify: (msg: string) => void
  toast: string | null
  canInstall: boolean
  install: () => void
  online: boolean
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [store, setStore] = useState<Store | null>(null)
  const [bump, setBump] = useState(0)
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('qutn.lang') as Lang) || 'ar')
  const [toast, setToast] = useState<string | null>(null)
  const [installEvt, setInstallEvt] = useState<any>(null)
  const [online, setOnline] = useState(navigator.onLine)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    openStore().then((s) => { setStore(s); setReady(true) })
  }, [])

  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    const bip = (e: Event) => { e.preventDefault(); setInstallEvt(e) }
    window.addEventListener('beforeinstallprompt', bip)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); window.removeEventListener('beforeinstallprompt', bip) }
  }, [])

  const refresh = useCallback(() => setBump((b) => b + 1), [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem('qutn.lang', l)
  }, [])

  const notify = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const data = useMemo(() => {
    if (!store) return { categories: [], cart: [], favs: [], favProducts: [], profile: { id: 1, name: '', phone: '', email: '', city: '', address: '' } as Profile, ordersCount: 0 }
    return {
      categories: listCategories(store),
      cart: listCart(store),
      favs: favouriteIds(store),
      favProducts: listFavourites(store),
      profile: getProfile(store),
      ordersCount: countOrders(store),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, bump])

  const t = useMemo(() => makeT(lang), [lang])
  const money = useCallback((n: number) => `${fmtNum(n)} ${lang === 'ar' ? 'ج.م' : 'EGP'}`, [lang])

  const value: Ctx = {
    ready,
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    setLang,
    t,
    name: (p) => (lang === 'ar' ? p.name_ar : p.name_en),
    tagline: (p) => (lang === 'ar' ? p.tagline_ar : p.tagline_en),
    desc: (p) => (lang === 'ar' ? p.desc_ar : p.desc_en),
    material: (p) => (lang === 'ar' ? p.material_ar : p.material_en),
    badge: (p) => (lang === 'ar' ? p.badge_ar : p.badge_en),
    catName: (c) => (lang === 'ar' ? c.name_ar : c.name_en),
    money,
    store,
    categories: data.categories,
    cart: data.cart,
    cartCount: data.cart.reduce((n, l) => n + l.qty, 0),
    subtotal: data.cart.reduce((n, l) => n + l.qty * l.price, 0),
    favs: data.favs,
    favProducts: data.favProducts,
    profile: data.profile,
    ordersCount: data.ordersCount,
    add: (p, size, color, qty = 1) => {
      if (!store) return
      const s = size || (lang === 'ar' ? p.sizes_ar : p.sizes_en).split(',')[0]
      const c = color || (lang === 'ar' ? p.colors_ar : p.colors_en).split(',')[0]
      addToCart(store, p.id, s, c, qty)
      refresh()
      notify(t('product.added'))
    },
    setQty: (id, qty) => { if (store) { setCartQty(store, id, qty); refresh() } },
    removeLine: (id) => { if (store) { removeCartLine(store, id); refresh() } },
    toggleFav: (id) => { if (store) { toggleFavourite(store, id); refresh() } },
    saveUser: (p) => { if (store) { saveProfile(store, p); refresh(); notify(t('account.saved')) } },
    placeOrder: (o) => {
      if (!store) return null
      const order = createOrder(store, o)
      refresh()
      return order
    },
    resetAll: async () => { if (store) { await store.reset(); refresh() } },
    notify,
    toast,
    canInstall: !!installEvt,
    install: () => { if (installEvt) { installEvt.prompt(); setInstallEvt(null) } },
    online,
  }

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore(): Ctx {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore outside provider')
  return ctx
}
