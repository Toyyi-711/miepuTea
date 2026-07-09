<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSessionId } from '../utils/session.js'
import { addCartItem } from '../api/cart.js'
import { useCartCount } from '../composables/useCartCount.js'

const route = useRoute()
const router = useRouter()
const { refresh: refreshCart, notifyChanged } = useCartCount()

const product = ref(null)
const loading = ref(true)
const error = ref('')
const cartState = ref('idle')
const cartMsg = ref('')

const catMap = {
  jingxuan: '精 选',
  tuijian:  '推 荐',
  jiadian:  '家 电',
  shenghuo: '生 活',
  meishi:   '美 食',
}
const subMap = {
  tv: '电 视', fridge: '冰 箱', ac: '空 调', washer: '洗 衣 机', kitchen: '厨 房 小 电', clean: '清 洁 电 器',
  chuan: '川 菜', yue: '粤 菜', lu: '鲁 菜', su: '苏 菜',
}

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

function formatSales(n) {
  if (typeof n !== 'number') return '0'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return String(n)
}

async function loadProduct(id) {
  loading.value = true
  error.value = ''
  product.value = null
  try {
    const res = await fetch(`/api/products/${id}`)
    const json = await res.json()
    if (json.code !== 0) throw new Error(json.message)
    product.value = json.data
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  window.scrollTo({ top: 0 })
}

async function addToCart() {
  if (!product.value || cartState.value === 'loading') return
  cartState.value = 'loading'
  cartMsg.value = ''
  try {
    await addCartItem(getSessionId(), product.value.id, 1)
    cartState.value = 'success'
    cartMsg.value = '已加入购物车'
    notifyChanged()
    refreshCart()
    setTimeout(() => {
      cartState.value = 'idle'
      cartMsg.value = ''
    }, 2000)
  } catch (e) {
    cartState.value = 'error'
    cartMsg.value = '加入失败: ' + e.message
  }
}

onMounted(() => loadProduct(route.params.id))
watch(() => route.params.id, (id) => loadProduct(id))

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

function goCategory() {
  router.push('/')
}
</script>

<template>
  <section class="pd">
    <!-- 顶部 bar -->
    <div class="pd__topbar">
      <button class="pd__back" @click="goBack" aria-label="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <div class="pd__breadcrumb">
        <span class="pd__crumb" @click="goCategory">首 页</span>
        <span class="pd__crumb-sep">›</span>
        <span class="pd__crumb pd__crumb--current">{{ catMap[product?.cat] || '' }}</span>
        <template v-if="product?.sub && subMap[product.sub]">
          <span class="pd__crumb-sep">›</span>
          <span class="pd__crumb pd__crumb--current">{{ subMap[product.sub] }}</span>
        </template>
        <span class="pd__crumb-sep">›</span>
        <span class="pd__crumb pd__crumb--name">{{ product?.name || '' }}</span>
      </div>
    </div>

    <!-- 加载 / 错误 -->
    <div v-if="loading" class="pd__state">载入中 ...</div>
    <div v-else-if="error" class="pd__state pd__state--err">{{ error }}</div>

    <template v-else-if="product">
      <!-- 大图 -->
      <div class="pd__cover">
        <img :src="product.img" :alt="product.name" />
        <span v-if="product.tag" class="pd__cover-stamp">{{ product.tag }}</span>
      </div>

      <!-- 信息区 -->
      <div class="pd__info">
        <div class="pd__name">{{ product.name }}</div>
        <div v-if="product.pinyin" class="pd__pinyin">{{ product.pinyin }}</div>
        <div class="pd__divider"></div>

        <div class="pd__price-row">
          <span class="pd__price">{{ formatPrice(product.price) }}</span>
          <span v-if="product.oldPrice && product.oldPrice > product.price" class="pd__old">¥{{ formatPrice(product.oldPrice).replace('¥', '') }}</span>
          <span class="pd__sales">已售 {{ formatSales(product.sales) }}</span>
        </div>

        <div v-if="product.summary" class="pd__summary">
          <div class="pd__summary-title">— 商 品 简 介 —</div>
          <p class="pd__summary-text">{{ product.summary }}</p>
        </div>

        <div class="pd__meta">
          <div class="pd__meta-row">
            <span class="pd__meta-label">分 类</span>
            <span class="pd__meta-value">{{ catMap[product.cat] }}</span>
            <template v-if="product.sub && subMap[product.sub]">
              <span class="pd__meta-sep">·</span>
              <span class="pd__meta-value">{{ subMap[product.sub] }}</span>
            </template>
          </div>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="pd__action">
        <button class="pd__btn pd__btn--ghost" disabled>
          <span class="pd__btn-stamp">收</span>
          <span>收 藏</span>
        </button>
        <button
          class="pd__btn pd__btn--primary"
          :class="{ 'is-loading': cartState === 'loading', 'is-success': cartState === 'success', 'is-error': cartState === 'error' }"
          :disabled="cartState === 'loading'"
          @click="addToCart"
        >
          <span class="pd__btn-stamp">{{ cartState === 'success' ? '✓' : cartState === 'error' ? '×' : '加' }}</span>
          <span>{{ cartState === 'loading' ? '加 入 中 ...' : cartState === 'success' ? '已 加 入 购 物 车' : cartState === 'error' ? '加 入 失 败' : '加 入 购 物 车' }}</span>
        </button>
        <button class="pd__btn pd__btn--solid" disabled>
          <span class="pd__btn-stamp pd__btn-stamp--dark">购</span>
          <span>立 即 购 买</span>
        </button>
      </div>
      <div class="pd__action-hint" v-if="cartMsg && cartState === 'error'">— {{ cartMsg }} —</div>
      <div class="pd__action-hint" v-else>— 收 藏 / 立 即 购 买 功 能 敬 请 期 待 —</div>
    </template>
  </section>
</template>

<style scoped>
.pd {
  max-width: 750px;
  margin: 16px auto 40px;
  padding: 0 16px;
}

/* ============ Top bar ============ */
.pd__topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  margin-bottom: 16px;
}
.pd__back {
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
.pd__back:hover { background: rgba(139, 0, 0, 0.15); }

.pd__breadcrumb {
  display: flex; align-items: center; gap: 6px;
  flex: 1; min-width: 0;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pd__crumb {
  cursor: pointer;
  transition: color 0.15s;
}
.pd__crumb:hover { color: var(--red); }
.pd__crumb--current { cursor: default; color: var(--ink-2); }
.pd__crumb--current:hover { color: var(--ink-2); }
.pd__crumb--name { color: var(--red); font-weight: 600; max-width: 180px; overflow: hidden; text-overflow: ellipsis; }
.pd__crumb--name:hover { color: var(--red); }
.pd__crumb-sep { color: var(--red); opacity: 0.6; }

/* ============ 状态 ============ */
.pd__state {
  padding: 60px 0;
  text-align: center;
  font-family: var(--serif);
  color: var(--ink-3);
  letter-spacing: 4px;
  font-size: 14px;
}
.pd__state--err { color: var(--red); }

/* ============ 大图 ============ */
.pd__cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  max-height: 480px;
  background: var(--paper-2);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  overflow: hidden;
}
.pd__cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: contrast(1.05) brightness(0.96);
}
.pd__cover-stamp {
  position: absolute;
  top: 12px; left: 12px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  padding: 6px 12px;
  letter-spacing: 3px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3), inset 0 0 0 1px var(--paper-3);
  z-index: 2;
}

/* ============ 信息区 ============ */
.pd__info {
  margin-top: 18px;
  padding: 18px 18px 20px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  position: relative;
}
.pd__info::before, .pd__info::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--red);
}
.pd__info::before { top: 6px; left: 6px; border-right: none; border-bottom: none; }
.pd__info::after  { bottom: 6px; right: 6px; border-left: none; border-top: none; }

.pd__name {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 22px;
  color: var(--ink);
  letter-spacing: 3px;
  line-height: 1.3;
}
.pd__pinyin {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--red);
  letter-spacing: 2px;
  margin-top: 6px;
  opacity: 0.75;
}
.pd__divider {
  width: 32px; height: 2px;
  background: var(--gold);
  margin: 12px 0 14px;
}

.pd__price-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}
.pd__price {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 32px;
  color: var(--red);
  letter-spacing: 1px;
}
.pd__old {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-3);
  text-decoration: line-through;
  letter-spacing: 1px;
}
.pd__sales {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 1px;
  margin-left: auto;
}

.pd__summary {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px dashed rgba(139, 0, 0, 0.2);
}
.pd__summary-title {
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--red);
  letter-spacing: 4px;
  text-align: center;
  margin-bottom: 10px;
}
.pd__summary-text {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-2);
  line-height: 1.9;
  letter-spacing: 1.5px;
  margin: 0;
  text-align: justify;
}

.pd__meta {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed rgba(139, 0, 0, 0.2);
}
.pd__meta-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 1.5px;
}
.pd__meta-label { color: var(--ink-3); margin-right: 4px; }
.pd__meta-value { color: var(--ink-2); font-weight: 600; }
.pd__meta-sep { color: var(--red); opacity: 0.5; }

/* ============ 底部按钮 ============ */
.pd__action {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}
.pd__btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 6px;
  font-family: var(--serif);
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 3px;
  border: 1.5px solid var(--red);
  background: var(--paper-3);
  color: var(--red);
  cursor: pointer;
  border-radius: 2px;
  transition: all 0.2s;
  box-shadow: 0 2px 0 var(--red-2);
}
.pd__btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  box-shadow: 0 1px 0 var(--red-2);
}
.pd__btn:not(:disabled):hover {
  background: var(--red);
  color: var(--paper-3);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--red-2);
}
.pd__btn:not(:disabled):active {
  transform: translateY(1px);
  box-shadow: 0 1px 0 var(--red-2);
}
.pd__btn--primary {
  background: var(--red);
  color: var(--paper-3);
  flex: 1.4;
}
.pd__btn--primary:not(:disabled):hover {
  background: var(--red-2);
}
.pd__btn--primary.is-loading {
  background: var(--red-2);
  cursor: wait;
}
.pd__btn--primary.is-success {
  background: linear-gradient(180deg, #2e7d32 0%, #1b5e20 100%);
  box-shadow: 0 2px 0 #1b5e20;
  cursor: default;
}
.pd__btn--primary.is-error {
  background: var(--red-2);
  cursor: not-allowed;
}
.pd__btn--solid {
  background: linear-gradient(180deg, var(--red) 0%, var(--red-2) 100%);
  color: var(--paper-3);
}

.pd__btn-stamp {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px; height: 22px;
  background: var(--paper-3);
  color: var(--red);
  font-weight: 900;
  font-size: 13px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--red);
}
.pd__btn--primary .pd__btn-stamp,
.pd__btn--solid .pd__btn-stamp {
  background: var(--red-2);
  color: var(--paper-3);
  box-shadow: inset 0 0 0 1px var(--paper-3);
}
.pd__btn-stamp--dark {
  background: var(--red-2);
  color: var(--paper-3);
}

.pd__action-hint {
  text-align: center;
  margin-top: 12px;
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 3px;
}
</style>
