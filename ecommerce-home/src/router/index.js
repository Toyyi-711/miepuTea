import { createRouter, createWebHashHistory } from 'vue-router'
import Recommend from '../views/Recommend.vue'
import Featured from '../views/Featured.vue'
import HomeAppliance from '../views/HomeAppliance.vue'
import LifePage from '../views/LifePage.vue'
import MeishiPage from '../views/MeishiPage.vue'
import Placeholder from '../views/Placeholder.vue'
import ProductDetail from '../views/ProductDetail.vue'
import Cart from '../views/Cart.vue'
import CheckoutPage from '../views/CheckoutPage.vue'
import OrderListPage from '../views/OrderListPage.vue'
import OrderDetailPage from '../views/OrderDetailPage.vue'
import Search from '../views/Search.vue'

export const tabs = [
  { label: '精选', path: '/jingxuan' },
  { label: '推荐', path: '/' },
  { label: '家电', path: '/jiadian' },
  { label: '生活', path: '/shenghuo' },
  { label: '美食', path: '/meishi' }
]

export const filterCategories = [
  { code: 'all',      label: '全 部' },
  { code: 'jingxuan', label: '精 选' },
  { code: 'tuijian',  label: '推 荐' },
  { code: 'jiadian',  label: '家 电' },
  { code: 'shenghuo', label: '生 活' },
  { code: 'meishi',   label: '美 食' }
]

const routes = [
  { path: '/',             name: 'recommend', component: Recommend,     meta: { tab: '推荐' } },
  { path: '/jingxuan',     name: 'jingxuan',  component: Featured,      meta: { tab: '精选' } },
  { path: '/jiadian',      name: 'jiadian',   component: HomeAppliance, meta: { tab: '家电' } },
  { path: '/shenghuo',     name: 'shenghuo',  component: LifePage,      meta: { tab: '生活' } },
  { path: '/meishi',       name: 'meishi',    component: MeishiPage,    meta: { tab: '美食' } },
  { path: '/product/:id',  name: 'product',   component: ProductDetail, props: true },
  { path: '/cart',         name: 'cart',      component: Cart },
  { path: '/checkout',     name: 'checkout',  component: CheckoutPage },
  { path: '/orders',       name: 'orders',    component: OrderListPage },
  { path: '/orders/:id',   name: 'order',     component: OrderDetailPage, props: true },
  { path: '/search',       name: 'search',    component: Search,        meta: { tab: '搜索' } }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router