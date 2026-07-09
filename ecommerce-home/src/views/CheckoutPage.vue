<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getSessionId } from '../utils/session.js'
import { getCart } from '../api/cart.js'
import { createOrder } from '../api/orders.js'

const router = useRouter()

const cart = ref(null)
const loading = ref(true)
const error = ref('')
const address = ref('')
const submitting = ref(false)
const submitError = ref('')

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

async function loadCart() {
  loading.value = true
  error.value = ''
  try {
    cart.value = await getCart(getSessionId())
    if (cart.value && cart.value.itemCount > 0) {
      const saved = localStorage.getItem('lastAddress')
      if (saved) address.value = saved
    }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(loadCart)

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/cart')
}

function goShop() {
  router.push('/')
}

async function submitOrder() {
  if (submitting.value) return
  if (!cart.value || cart.value.itemCount === 0) return
  const addr = address.value.trim()
  if (!addr) {
    submitError.value = '请填写收货地址'
    return
  }
  submitting.value = true
  submitError.value = ''
  try {
    const order = await createOrder(getSessionId(), addr)
    localStorage.setItem('lastAddress', addr)
    router.push(`/orders/${order.id}`)
  } catch (e) {
    submitError.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="co">
    <div class="co__topbar">
      <button class="co__back" @click="goBack" aria-label="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <div class="co__title">
        <span class="co__title-stamp">结</span>
        <span class="co__title-text">订 单 确 认</span>
        <span v-if="cart" class="co__title-count">（{{ cart.itemCount }} 件）</span>
      </div>
      <div class="co__topbar-spacer"></div>
    </div>

    <div v-if="loading" class="co__state">载入中 ...</div>
    <div v-else-if="error" class="co__state co__state--err">{{ error }}</div>

    <div v-else-if="!cart || cart.itemCount === 0" class="co__empty">
      <div class="co__empty-icon">
        <div class="co__empty-stamp">空</div>
      </div>
      <div class="co__empty-text">— 购 物 车 空 空 · 无 法 结 算 —</div>
      <button class="co__empty-btn" @click="goShop">去 逛 逛</button>
    </div>

    <template v-else>
      <section class="co__card co__address">
        <div class="co__card-head">
          <span class="co__card-stamp">址</span>
          <span class="co__card-title">收 货 地 址</span>
        </div>
        <div class="co__divider"></div>
        <textarea
          v-model="address"
          class="co__address-input"
          rows="3"
          placeholder="请填写收货人 / 电话 / 详细地址"
        ></textarea>
      </section>

      <section class="co__card co__list">
        <div class="co__card-head">
          <span class="co__card-stamp">物</span>
          <span class="co__card-title">商 品 清 单</span>
        </div>
        <div class="co__divider"></div>

        <article v-for="it in cart.items" :key="it.id" class="co__item">
          <div class="co__item-cover">
            <img :src="it.product.img" :alt="it.product.name" loading="lazy" />
          </div>
          <div class="co__item-body">
            <div class="co__item-name">
              {{ it.product.name }}
              <span v-if="it.product.pinyin" class="co__item-pinyin">{{ it.product.pinyin }}</span>
            </div>
            <div class="co__item-meta">
              <span class="co__item-price-now">{{ formatPrice(it.product.price) }}</span>
              <span class="co__item-qty">× {{ it.quantity }}</span>
              <span class="co__item-subtotal">{{ formatPrice(it.product.price * it.quantity) }}</span>
            </div>
          </div>
        </article>
      </section>

      <div v-if="submitError" class="co__submit-err">— {{ submitError }} —</div>

      <div class="co__checkout">
        <div class="co__total">
          <span class="co__total-label">应 付 总 额</span>
          <span class="co__total-num">{{ formatPrice(cart.total) }}</span>
        </div>
        <button
          class="co__checkout-btn"
          :class="{ 'is-loading': submitting }"
          :disabled="submitting"
          @click="submitOrder"
        >
          <span class="co__checkout-stamp">{{ submitting ? '…' : '交' }}</span>
          <span>{{ submitting ? '提 交 中 ...' : '提 交 订 单' }}</span>
        </button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.co {
  max-width: 750px;
  margin: 16px auto 40px;
  padding: 0 16px;
}

.co__topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  margin-bottom: 14px;
}
.co__back {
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
.co__back:hover { background: rgba(139, 0, 0, 0.15); }
.co__topbar-spacer { width: 32px; flex-shrink: 0; }

.co__title {
  flex: 1; min-width: 0;
  display: flex; align-items: center; gap: 10px;
  font-family: var(--serif);
  letter-spacing: 3px;
}
.co__title-stamp {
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
.co__title-text {
  font-weight: 900;
  font-size: 19px;
  color: var(--ink);
}
.co__title-count {
  font-size: 13px;
  color: var(--ink-3);
  font-weight: 500;
  letter-spacing: 1px;
}

.co__state {
  padding: 60px 0;
  text-align: center;
  font-family: var(--serif);
  color: var(--ink-3);
  letter-spacing: 4px;
  font-size: 14px;
}
.co__state--err { color: var(--red); }

.co__empty {
  text-align: center;
  padding: 60px 20px 80px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  position: relative;
}
.co__empty::before, .co__empty::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--red);
}
.co__empty::before { top: 8px; left: 8px; border-right: none; border-bottom: none; }
.co__empty::after  { bottom: 8px; right: 8px; border-left: none; border-top: none; }
.co__empty-icon {
  display: flex; justify-content: center;
  margin-bottom: 22px;
}
.co__empty-stamp {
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
.co__empty-text {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-3);
  letter-spacing: 4px;
  margin-bottom: 22px;
}
.co__empty-btn {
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
.co__empty-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 0 var(--red-2); }
.co__empty-btn:active { transform: translateY(1px); box-shadow: 0 2px 0 var(--red-2); }

.co__card {
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  padding: 16px 18px;
  margin-bottom: 14px;
  position: relative;
}
.co__card::before, .co__card::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--red);
}
.co__card::before { top: 6px; left: 6px; border-right: none; border-bottom: none; }
.co__card::after  { bottom: 6px; right: 6px; border-left: none; border-top: none; }

.co__card-head {
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 12px;
}
.co__card-stamp {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--paper-3), inset 0 0 0 2.5px var(--red);
  transform: rotate(-4deg);
  flex-shrink: 0;
}
.co__card-title {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 16px;
  color: var(--ink);
  letter-spacing: 4px;
}

.co__divider {
  width: 32px; height: 2px;
  background: var(--gold);
  margin-bottom: 14px;
}

.co__address-input {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink);
  background: var(--paper);
  border: 1px solid rgba(139, 0, 0, 0.25);
  border-radius: 2px;
  resize: vertical;
  min-height: 80px;
  line-height: 1.7;
  letter-spacing: 1.5px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.co__address-input::placeholder { color: var(--ink-3); letter-spacing: 2px; }
.co__address-input:focus {
  border-color: var(--red);
  box-shadow: 0 0 0 2px rgba(183, 28, 28, 0.1);
}

.co__item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px dashed rgba(139, 0, 0, 0.18);
}
.co__item:last-child { border-bottom: none; padding-bottom: 4px; }
.co__item:first-of-type { padding-top: 4px; }

.co__item-cover {
  width: 80px; height: 80px;
  flex-shrink: 0;
  background: var(--paper-2);
  border-radius: 2px;
  overflow: hidden;
}
.co__item-cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: contrast(1.05) brightness(0.96);
}
.co__item-body {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column;
  justify-content: space-between;
}
.co__item-name {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 1.5px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.co__item-pinyin {
  display: block;
  font-size: 10px;
  color: var(--red);
  letter-spacing: 1px;
  margin-top: 2px;
  font-weight: 400;
  opacity: 0.7;
}
.co__item-meta {
  display: flex; align-items: baseline; gap: 10px;
  margin-top: 6px;
}
.co__item-price-now {
  font-family: var(--serif);
  font-size: 15px;
  font-weight: 900;
  color: var(--red);
  letter-spacing: 0.5px;
}
.co__item-qty {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 1px;
}
.co__item-subtotal {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-2);
  letter-spacing: 1px;
  margin-left: auto;
  font-weight: 600;
}

.co__submit-err {
  margin: 4px 4px 8px;
  padding: 10px 14px;
  background: rgba(183, 28, 28, 0.08);
  border: 1px dashed rgba(183, 28, 28, 0.4);
  border-radius: 2px;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--red);
  letter-spacing: 2px;
  text-align: center;
}

.co__checkout {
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
.co__total {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column;
}
.co__total-label {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 3px;
}
.co__total-num {
  font-family: var(--serif);
  font-size: 22px;
  font-weight: 900;
  color: var(--red);
  letter-spacing: 0.5px;
  margin-top: 2px;
}
.co__checkout-btn {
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
.co__checkout-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 0 #5e0000, inset 0 0 0 1px var(--paper-3), inset 0 0 0 2px var(--red);
}
.co__checkout-btn:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow: 0 2px 0 #5e0000, inset 0 0 0 1px var(--paper-3), inset 0 0 0 2px var(--red);
}
.co__checkout-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.co__checkout-btn.is-loading {
  background: var(--red-2);
}
.co__checkout-stamp {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px;
  background: var(--paper-3);
  color: var(--red);
  font-weight: 900;
  font-size: 13px;
  border-radius: 50%;
}
</style>
