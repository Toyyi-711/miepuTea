import { ref } from 'vue'
import { getCart } from '../api/cart.js'
import { getSessionId } from '../utils/session.js'

const count = ref(0)
let inflight = null
let listenersBound = false

async function refresh() {
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const data = await getCart(getSessionId())
      count.value = data?.itemCount ?? 0
    } catch {
      /* 静默失败,避免影响主流程 */
    } finally {
      inflight = null
    }
  })()
  return inflight
}

function notifyChanged() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('cart:updated'))
}

function bindAutoListeners() {
  if (listenersBound || typeof window === 'undefined') return
  listenersBound = true
  window.addEventListener('cart:updated', refresh)
  window.addEventListener('storage', (e) => {
    if (e.key === 'sid') refresh()
  })
}

export function useCartCount() {
  bindAutoListeners()
  return { count, refresh, notifyChanged }
}
