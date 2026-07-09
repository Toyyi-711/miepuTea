<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSessionId } from '../utils/session.js'
import { getOrder, cancelOrder } from '../api/orders.js'

const route = useRoute()
const router = useRouter()

const order = ref(null)
const loading = ref(true)
const error = ref('')
const cancelling = ref(false)

const STATUS_LABEL = {
  pending:   '待付款',
  paid:      '待发货',
  shipped:   '配送中',
  completed: '已完成',
  cancelled: '已取消'
}

const STATUS_COLOR = {
  pending:   '#D4A017',
  paid:      '#3E5C76',
  shipped:   '#6B5B95',
  completed: '#2E7D32',
  cancelled: '#6E6E6E'
}

const STATUS_DESC = {
  pending:   '— 我 们 正 在 等 您 付 款 · 完 成 后 即 可 安 排 发 货 —',
  paid:      '— 我 们 已 收 到 款 项 · 正 在 紧 张 备 货 中 —',
  shipped:   '— 商 品 已 踏 上 旅 程 · 请 留 意 取 件 通 知 —',
  completed: '— 交 易 已 圆 满 完 成 · 感 谢 您 的 厚 爱 —',
  cancelled: '— 此 单 已 撤 销 · 欢 迎 再 次 光 临 —'
}

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

function formatDate(ms) {
  if (!ms) return ''
  const d = new Date(ms)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function loadOrder(id) {
  loading.value = true
  error.value = ''
  try {
    order.value = await getOrder(id, getSessionId())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(() => loadOrder(route.params.id))
watch(() => route.params.id, (id) => loadOrder(id))

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/orders')
}

async function doCancel() {
  if (!order.value || cancelling.value) return
  if (!confirm('确 定 要 取 消 此 订 单 吗 ？')) return
  cancelling.value = true
  try {
    order.value = await cancelOrder(order.value.id, getSessionId())
  } catch (e) {
    alert('取 消 失 败: ' + e.message)
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <section class="od">
    <div class="od__topbar">
      <button class="od__back" @click="goBack" aria-label="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <div class="od__title">
        <span class="od__title-stamp">单</span>
        <span class="od__title-text">订 单 详 情</span>
        <span v-if="order" class="od__title-id">#{{ String(order.id).padStart(6, '0') }}</span>
      </div>
      <div class="od__topbar-spacer"></div>
    </div>

    <div v-if="loading" class="od__state">载入中 ...</div>
    <div v-else-if="error" class="od__state od__state--err">{{ error }}</div>

    <template v-else-if="order">
      <section class="od__status" :style="{ background: STATUS_COLOR[order.status] }">
        <div class="od__status-label">{{ STATUS_LABEL[order.status] }}</div>
        <div class="od__status-desc">{{ STATUS_DESC[order.status] }}</div>
      </section>

      <section class="od__card od__info">
        <div class="od__card-head">
          <span class="od__card-stamp">息</span>
          <span class="od__card-title">订 单 信 息</span>
        </div>
        <div class="od__divider"></div>
        <div class="od__row">
          <span class="od__row-label">订 单 号</span>
          <span class="od__row-value">#{{ String(order.id).padStart(6, '0') }}</span>
        </div>
        <div class="od__row">
          <span class="od__row-label">下 单 时 间</span>
          <span class="od__row-value">{{ formatDate(order.created_at) }}</span>
        </div>
        <div v-if="order.address" class="od__row od__row--addr">
          <span class="od__row-label">收 货 地 址</span>
          <span class="od__row-value">{{ order.address }}</span>
        </div>
      </section>

      <section class="od__card od__items">
        <div class="od__card-head">
          <span class="od__card-stamp">物</span>
          <span class="od__card-title">商 品 清 单</span>
        </div>
        <div class="od__divider"></div>

        <article v-for="it in order.items" :key="it.id" class="od__item">
          <div class="od__item-cover">
            <img :src="it.cover" :alt="it.title" loading="lazy" />
          </div>
          <div class="od__item-body">
            <div class="od__item-name">{{ it.title }}</div>
            <div class="od__item-meta">
              <span class="od__item-price">{{ formatPrice(it.price) }}</span>
              <span class="od__item-qty">× {{ it.quantity }}</span>
            </div>
            <div class="od__item-subtotal">小 计 {{ formatPrice(it.subtotal) }}</div>
          </div>
        </article>
      </section>

      <section class="od__card od__total">
        <div class="od__row">
          <span class="od__row-label">商 品 总 数</span>
          <span class="od__row-value">{{ order.items.reduce((s, it) => s + it.quantity, 0) }} 件</span>
        </div>
        <div class="od__total-line">
          <span class="od__total-label">应 付 总 额</span>
          <span class="od__total-num">{{ formatPrice(order.total) }}</span>
        </div>
      </section>

      <div v-if="order.status === 'pending'" class="od__actions">
        <button class="od__cancel-btn" :disabled="cancelling" @click="doCancel">
          <span class="od__cancel-stamp">{{ cancelling ? '…' : '撤' }}</span>
          <span>{{ cancelling ? '取 消 中 ...' : '取 消 订 单' }}</span>
        </button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.od {
  max-width: 750px;
  margin: 16px auto 40px;
  padding: 0 16px;
}

.od__topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  margin-bottom: 14px;
}
.od__back {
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
.od__back:hover { background: rgba(139, 0, 0, 0.15); }
.od__topbar-spacer { width: 32px; flex-shrink: 0; }

.od__title {
  flex: 1; min-width: 0;
  display: flex; align-items: center; gap: 10px;
  font-family: var(--serif);
  letter-spacing: 3px;
}
.od__title-stamp {
  width: 28px; height: 28px;
  background: var(--red);
  color: var(--paper
-3);
  font-weight: 900;
  font-size: 15px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--paper-3), inset 0 0 0 2.5px var(--red);
  transform: rotate(-4deg);
  flex-shrink: 0;
}
.od__title-text {
  font-weight: 900;
  font-size: 19px;
  color: var(--ink);
}
.od__title-id {
  font-size: 13px;
  color: var(--ink-3);
  font-weight: 500;
  letter-spacing: 1.5px;
}

.od__state {
  padding: 60px 0;
  text-align: center;
  font-family: var(--serif);
  color: var(--ink-3);
  letter-spacing: 4px;
  font-size: 14px;
}
.od__state--err { color: var(--red); }

.od__status {
  position: relative;
  padding: 22px 20px;
  border-radius: 2px;
  margin-bottom: 14px;
  color: var(--paper-3);
  text-align: center;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2), 0 2px 6px rgba(0, 0, 0, 0.08);
}
.od__status::before, .od__status::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--paper-3);
}
.od__status::before { top: 6px; left: 6px; border-right: none; border-bottom: none; }
.od__status::after  { bottom: 6px; right: 6px; border-left: none; border-top: none; }
.od__status-label {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 22px;
  letter-spacing: 8px;
  margin-bottom: 6px;
}
.od__status-desc {
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 2px;
  opacity: 0.92;
}

.od__card {
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  padding: 16px 18px;
  margin-bottom: 14px;
  position: relative;
}
.od__card::before, .od__card::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--red);
}
.od__card::before { top: 6px; left: 6px; border-right: none; border-bottom: none; }
.od__card::after  { bottom: 6px; right: 6px; border-left: none; border-top: none; }

.od__card-head {
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 12px;
}
.od__card-stamp {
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
.od__card-title {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 16px;
  color: var(--ink);
  letter-spacing: 4px;
}
.od__divider {
  width: 32px; height: 2px;
  background: var(--gold);
  margin-bottom: 14px;
}

.od__row {
  display: flex; align-items: baseline; gap: 10px;
  padding: 8px 0;
  font-family: var(--serif);
  font-size: 13px;
  border-bottom: 1px dashed rgba(139, 0, 0, 0.15);
}
.od__row:last-child { border-bottom: none; }
.od__row-label {
  color: var(--ink-3);
  letter-spacing: 2px;
  flex-shrink: 0;
}
.od__row-value {
  color: var(--ink);
  letter-spacing: 1.5px;
  word-break: break-all;
}
.od__row--addr { align-items: flex-start; }
.od__row--addr .od__row-value { line-height: 1.7; }

.od__item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px dashed rgba(139, 0, 0, 0.18);
}
.od__item:last-child { border-bottom: none; padding-bottom: 4px; }
.od__item:first-of-type { padding-top: 4px; }

.od__item-cover {
  width: 80px; height: 80px;
  flex-shrink: 0;
  background: var(--paper-2);
  border-radius: 2px;
  overflow: hidden;
}
.od__item-cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: contrast(1.05) brightness(0.96);
}
.od__item-body {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column;
  justify-content: space-between;
}
.od__item-name {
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
.od__item-meta {
  display: flex; align-items: baseline; gap: 8px;
  margin-top: 6px;
}
.od__item-price {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-2);
  letter-spacing: 0.5px;
}
.od__item-qty {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 1px;
}
.od__item-subtotal {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--red);
  letter-spacing: 1px;
  font-weight: 600;
  margin-top: 2px;
}

.od__total-line {
  display: flex; align-items: baseline; justify-content: space-between;
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid rgba(139, 0, 0, 0.25);
}
.od__total-label {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 3px;
}
.od__total-num {
  font-family: var(--serif);
  font-size: 24px;
  font-weight: 900;
  color: var(--red);
  letter-spacing: 0.5px;
}

.od__actions {
  margin-top: 6px;
}
.od__cancel-btn {
  width: 100%;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 14px;
  background: var(--paper-3);
  color: var(--red);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 4px;
  border: 1.5px solid var(--red);
  cursor: pointer;
  border-radius: 2px;
  box-shadow: 0 2px 0 var(--red-2);
  transition: all 0.18s;
}
.od__cancel-btn:hover:not(:disabled) {
  background: var(--red);
  color: var(--paper-3);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--red-2);
}
.od__cancel-btn:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow: 0 1px 0 var(--red-2);
}
.od__cancel-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.od__cancel-stamp {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px;
  background: var(--red);
  color: var(--paper-3);
  font-weight: 900;
  font-size: 13px;
  border-radius: 50%;
}
.od__cancel-btn:hover:not(:disabled) .od__cancel-stamp {
  background: var(--paper-3);
  color: var(--red);
}
</style>
