<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSessionId } from '../utils/session.js'
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../api/cart.js'
import { useCartCount } from '../composables/useCartCount.js'

const route = useRoute()
const router = useRouter()
const { refresh: refreshCart, notifyChanged } = useCartCount()

const cart = ref(null)
const loading = ref(true)
const error = ref('')
const editing = ref(false)
const busyId = ref(null)
const clearing = ref(false)

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

async function loadCart() {
  loading.value = true
  error.value = ''
  try {
    cart.value = await getCart(getSessionId())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(loadCart)

async function changeQty(item, delta) {
  if (busyId.value) return
  const newQty = item.quantity + delta
  if (newQty < 0) return
  if (newQty === 0) return removeItem(item)
  busyId.value = item.id
  try {
    cart.value = await updateCartItem(item.id, newQty)
    notifyChanged()
    refreshCart()
  } catch (e) {
    error.value = e.message
  } finally {
    busyId.value = null
  }
}

async function removeItem(item) {
  if (busyId.value) return
  busyId.value = item.id
  try {
    cart.value = await removeCartItem(item.id)
    notifyChanged()
    refreshCart()
  } catch (e) {
    error.value = e.message
  } finally {
    busyId.value = null
  }
}

async function doClear() {
  if (clearing.value) return
  if (!confirm('确定要清空购物车吗？')) return
  clearing.value = true
  try {
    cart.value = await clearCart(getSessionId())
    editing.value = false
    notifyChanged()
    refreshCart()
  } catch (e) {
    error.value = e.message
  } finally {
    clearing.value = false
  }
}

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

function goProduct(id) {
  router.push(`/product/${id}`)
}

function goShop() {
  router.push('/')
}

function goCheckout() {
  router.push('/checkout')
}
</script>

<template>
  <section class="cart">
    <!-- 顶部 bar -->
    <div class="cart__topbar">
      <button class="cart__back" @click="goBack" aria-label="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <div class="cart__title">
        <span class="cart__title-stamp">车</span>
        <span class="cart__title-text">购 物 车</span>
        <span v-if="cart" class="cart__title-count">（{{ cart.itemCount }} 件）</span>
      </div>
      <button
        v-if="cart && cart.itemCount > 0"
        class="cart__edit"
        :class="{ 'is-editing': editing }"
        @click="editing = !editing"
      >{{ editing ? '完 成' : '编 辑' }}</button>
      <div v-else class="cart__edit-spacer"></div>
    </div>

    <!-- 加载 / 错误 -->
    <div v-if="loading" class="cart__state">载入中 ...</div>
    <div v-else-if="error" class="cart__state cart__state--err">{{ error }}</div>

    <!-- 空购物车 -->
    <div v-else-if="!cart || cart.itemCount === 0" class="cart__empty">
      <div class="cart__empty-icon">
        <div class="cart__empty-stamp">空</div>
      </div>
      <div class="cart__empty-text">— 空 空 如 也 · 暂 无 商 品 —</div>
      <button class="cart__empty-btn" @click="goShop">去 逛 逛</button>
    </div>

    <!-- 商品列表 -->
    <div v-else class="cart__list">
      <article
        v-for="it in cart.items"
        :key="it.id"
        class="cart__item"
        :class="{ 'is-busy': busyId === it.id }"
      >
        <div class="cart__item-cover" @click="goProduct(it.product.id)">
          <img :src="it.product.img" :alt="it.product.name" loading="lazy" />
          <span v-if="it.product.tag" class="cart__item-tag">{{ it.product.tag }}</span>
        </div>
        <div class="cart__item-body">
          <div class="cart__item-name" @click="goProduct(it.product.id)">
            {{ it.product.name }}
            <span v-if="it.product.pinyin" class="cart__item-pinyin">{{ it.product.pinyin }}</span>
          </div>
          <div class="cart__item-price">
            <span class="cart__item-price-now">{{ formatPrice(it.product.price) }}</span>
            <span v-if="it.product.oldPrice && it.product.oldPrice > it.product.price" class="cart__item-price-old">
              ¥{{ formatPrice(it.product.oldPrice).replace('¥', '') }}
            </span>
          </div>
          <div class="cart__item-subtotal">小计 {{ formatPrice(it.product.price * it.quantity) }}</div>

          <div class="cart__item-actions">
            <div v-if="!editing" class="cart__qty">
              <button class="cart__qty-btn" :disabled="it.quantity <= 1 || busyId === it.id" @click="changeQty(it, -1)">−</button>
              <span class="cart__qty-num">{{ it.quantity }}</span>
              <button class="cart__qty-btn" :disabled="busyId === it.id" @click="changeQty(it, +1)">+</button>
            </div>
            <button v-else class="cart__del" :disabled="busyId === it.id" @click="removeItem(it)">
              <span class="cart__del-stamp">删</span>
              <span>删 除</span>
            </button>
          </div>
        </div>
      </article>

      <div v-if="editing" class="cart__clear">
        <button class="cart__clear-btn" :disabled="clearing" @click="doClear">
          {{ clearing ? '清 空 中 ...' : '— 一 键 清 空 购 物 车 —' }}
        </button>
      </div>
    </div>

    <!-- 底部结算 -->
    <div v-if="cart && cart.itemCount > 0" class="cart__checkout">
      <div class="cart__total">
        <span class="cart__total-label">合 计</span>
        <span class="cart__total-num">{{ formatPrice(cart.total) }}</span>
      </div>
      <button class="cart__checkout-btn" @click="goCheckout">
        <span class="cart__checkout-stamp">结</span>
        <span>去 结 算（{{ cart.itemCount }}）</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.cart {
  max-width: 750px;
  margin: 16px auto 40px;
  padding: 0 16px;
}

/* ============ Top bar ============ */
.cart__topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  margin-bottom: 14px;
}
.cart__back {
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(139, 0, 0, 0.08);
  border: 1px solid rgba(139, 0, 0, 0.25);
  border-radius: 50%;
  color: var(--red);
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;
}
.cart__back:hover { background: rgba(139, 0, 0, 0.15); }

.cart__title {
  flex: 1; min-width: 0;
  display: flex; align-items: center; gap: 10px;
  font-family: var(--serif);
  letter-spacing: 3px;
}
.cart__title-stamp {
  width: 28px; height: 28px;
  background: var(--red);
  color: var(--paper-3);
  font-weight: 900;
  font-size: 15px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--paper-3), inset 0 0 0 2.5px var(--red);
  transform: rotate(-4deg);
  flex-shrink: 0;
}
.cart__title-text {
  font-weight: 900;
  font-size: 19px;
  color: var(--ink);
}
.cart__title-count {
  font-size: 13px;
  color: var(--ink-3);
  font-weight: 500;
  letter-spacing: 1px;
}
.cart__edit,
.cart__edit-spacer {
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 3px;
  color: var(--red);
  background: transparent;
  border: 1.5px solid var(--red);
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.18s;
}
.cart__edit:hover,
.cart__edit.is-editing {
  background: var(--red);
  color: var(--paper-3);
}
.cart__edit-spacer { visibility: hidden; }

/* ============ 状态 ============ */
.cart__state {
  padding: 60px 0;
  text-align: center;
  font-family: var(--serif);
  color: var(--ink-3);
  letter-spacing: 4px;
  font-size: 14px;
}
.cart__state--err { color: var(--red); }

/* ============ 空购物车 ============ */
.cart__empty {
  text-align: center;
  padding: 60px 20px 80px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  position: relative;
}
.cart__empty::before, .cart__empty::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--red);
}
.cart__empty::before { top: 8px; left: 8px; border-right: none; border-bottom: none; }
.cart__empty::after  { bottom: 8px; right: 8px; border-left: none; border-top: none; }
.cart__empty-icon {
  display: flex; justify-content: center;
  margin-bottom: 22px;
}
.cart__empty-stamp {
  width: 84px; height: 84px;
  background: var(--paper);
  color: var(--ink-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 38px;
  display: flex; align-items: center; justify-content: center;
  border: 2px dashed var(--red);
  border-radius: 50%;
  transform: rotate(-6deg);
}
.cart__empty-text {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-3);
  letter-spacing: 4px;
  margin-bottom: 22px;
}
.cart__empty-btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 11px 30px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 5px;
  border: none;
  cursor: pointer;
  border-radius: 2px;
  box-shadow: 0 3px 0 var(--red-2);
  transition: transform 0.15s, box-shadow 0.15s;
}
.cart__empty-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 0 var(--red-2); }
.cart__empty-btn:active { transform: translateY(1px); box-shadow: 0 2px 0 var(--red-2); }

/* ============ 列表 ============ */
.cart__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cart__item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  position: relative;
  transition: opacity 0.2s;
}
.cart__item.is-busy { opacity: 0.55; }

.cart__item-cover {
  position: relative;
  width: 100px; height: 100px;
  flex-shrink: 0;
  background: var(--paper-2);
  border-radius: 2px;
  overflow: hidden;
  cursor: pointer;
}
.cart__item-cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: contrast(1.05) brightness(0.96);
}
.cart__item-tag {
  position: absolute;
  top: 4px; left: 4px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 10px;
  padding: 2px 6px;
  letter-spacing: 1px;
  box-shadow: inset 0 0 0 1px var(--paper-3);
}

.cart__item-body {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column;
  gap: 4px;
}
.cart__item-name {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 1.5px;
  line-height: 1.4;
  cursor: pointer;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.cart__item-name:hover { color: var(--red); }
.cart__item-pinyin {
  display: block;
  font-size: 10px;
  color: var(--red);
  letter-spacing: 1px;
  margin-top: 2px;
  font-weight: 400;
  opacity: 0.7;
}
.cart__item-price {
  display: flex; align-items: baseline; gap: 8px;
  margin-top: 2px;
}
.cart__item-price-now {
  font-family: var(--serif);
  font-size: 18px;
  font-weight: 900;
  color: var(--red);
  letter-spacing: 0.5px;
}
.cart__item-price-old {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  text-decoration: line-through;
  letter-spacing: 0.5px;
}
.cart__item-subtotal {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 1px;
}

.cart__item-actions {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
}

.cart__qty {
  display: inline-flex; align-items: center;
  border: 1.5px solid var(--red);
  border-radius: 2px;
  background: var(--paper);
  overflow: hidden;
}
.cart__qty-btn {
  width: 28px; height: 28px;
  background: transparent;
  color: var(--red);
  border: none;
  font-family: var(--serif);
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  line-height: 1;
}
.cart__qty-btn:hover:not(:disabled) { background: rgba(139, 0, 0, 0.08); }
.cart__qty-btn:disabled { color: var(--ink-3); cursor: not-allowed; }
.cart__qty-num {
  min-width: 36px;
  text-align: center;
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  border-left: 1px solid rgba(139, 0, 0, 0.25);
  border-right: 1px solid rgba(139, 0, 0, 0.25);
  height: 28px;
  line-height: 28px;
}

.cart__del {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 6px 14px;
  background: transparent;
  color: var(--red);
  border: 1.5px solid var(--red);
  font-family: var(--serif);
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 2px;
  cursor: pointer;
  border-radius: 999px;
  transition: all 0.18s;
}
.cart__del:hover:not(:disabled) {
  background: var(--red);
  color: var(--paper-3);
}
.cart__del:disabled { opacity: 0.5; cursor: not-allowed; }
.cart__del-stamp {
  display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 18px;
  background: var(--red);
  color: var(--paper-3);
  font-weight: 900;
  font-size: 11px;
  border-radius: 50%;
}
.cart__del:hover:not(:disabled) .cart__del-stamp {
  background: var(--paper-3);
  color: var(--red);
}

/* ============ 清空 ============ */
.cart__clear {
  text-align: center;
  margin-top: 6px;
}
.cart__clear-btn {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 3px;
  background: transparent;
  border: none;
  padding: 8px 16px;
  cursor: pointer;
  transition: color 0.15s;
}
.cart__clear-btn:hover:not(:disabled) { color: var(--red); }
.cart__clear-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* ============ 底部结算 ============ */
.cart__checkout {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 16px;
  padding: 14px 18px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-top: 2px solid var(--red);
  border-radius: 2px;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
}
.cart__total {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column;
}
.cart__total-label {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 3px;
}
.cart__total-num {
  font-family: var(--serif);
  font-size: 22px;
  font-weight: 900;
  color: var(--red);
  letter-spacing: 0.5px;
  margin-top: 2px;
}
.cart__checkout-btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(180deg, var(--red) 0%, var(--red-2) 100%);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 3px;
  border: none;
  cursor: pointer;
  border-radius: 2px;
  box-shadow: 0 3px 0 #5e0000, inset 0 0 0 1px var(--paper-3), inset 0 0 0 2px var(--red);
  transition: transform 0.15s, box-shadow 0.15s;
}
.cart__checkout-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 0 #5e0000, inset 0 0 0 1px var(--paper-3), inset 0 0 0 2px var(--red);
}
.cart__checkout-btn:active {
  transform: translateY(1px);
  box-shadow: 0 2px 0 #5e0000, inset 0 0 0 1px var(--paper-3), inset 0 0 0 2px var(--red);
}
.cart__checkout-stamp {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px;
  background: var(--paper-3);
  color: var(--red);
  font-weight: 900;
  font-size: 13px;
  border-radius: 50%;
}
</style>
