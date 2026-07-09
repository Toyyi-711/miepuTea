<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getSessionId } from '../utils/session.js'
import { listOrders } from '../api/orders.js'

const router = useRouter()

const orders = ref([])
const loading = ref(true)
const error = ref('')
const activeStatus = ref('all')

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

const FILTERS = [
  { code: 'all',       label: '全 部' },
  { code: 'pending',   label: '待付款' },
  { code: 'paid',      label: '待发货' },
  { code: 'completed', label: '已完成' },
  { code: 'cancelled', label: '已取消' }
]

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

async function loadOrders() {
  loading.value = true
  error.value = ''
  try {
    orders.value = await listOrders(getSessionId())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(loadOrders)

const filteredOrders = computed(() => {
  if (activeStatus.value === 'all') return orders.value
  return orders.value.filter(o => o.status === activeStatus.value)
})

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

function goOrder(id) {
  router.push(`/orders/${id}`)
}
</script>

<template>
  <section class="ol">
    <div class="ol__topbar">
      <button class="ol__back" @click="goBack" aria-label="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>
      <div class="ol__title">
        <span class="ol__title-stamp">单</span>
        <span class="ol__title-text">我 的 订 单</span>
        <span v-if="orders.length > 0" class="ol__title-count">（{{ orders.length }} 单）</span>
      </div>
      <div class="ol__topbar-spacer"></div>
    </div>

    <div v-if="orders.length > 0" class="ol__tabs">
      <button
        v-for="f in FILTERS"
        :key="f.code"
        class="ol__tab"
        :class="{ 'is-active': activeStatus === f.code }"
        @click="activeStatus = f.code"
      >{{ f.label }}</button>
    </div>

    <div v-if="loading" class="ol__state">载入中 ...</div>
    <div v-else-if="error" class="ol__state ol__state--err">{{ error }}</div>

    <div v-else-if="orders.length === 0" class="ol__empty">
      <div class="ol__empty-icon">
        <div class="ol__empty-stamp">无</div>
      </div>
      <div class="ol__empty-text">— 尚 无 订 单 · 暂 无 记 录 —</div>
    </div>

    <div v-else-if="filteredOrders.length === 0" class="ol__state">— 该 状 态 下 暂 无 订 单 —</div>

    <div v-else class="ol__list">
      <article
        v-for="o in filteredOrders"
        :key="o.id"
        class="ol__card"
        @click="goOrder(o.id)"
      >
        <div class="ol__card-head">
          <div class="ol__card-id">订 单 号 · #{{ String(o.id).padStart(6, '0') }}</div>
          <div class="ol__card-status" :style="{ background: STATUS_COLOR[o.status] }">
            {{ STATUS_LABEL[o.status] || o.status }}
          </div>
        </div>
        <div class="ol__card-meta">
          <span class="ol__card-time">{{ formatDate(o.created_at) }}</span>
          <span class="ol__card-sep">·</span>
          <span class="ol__card-count">共 {{ o.itemCount }} 件</span>
        </div>
        <div v-if="o.address" class="ol__card-addr">— {{ o.address }} —</div>
        <div class="ol__card-foot">
          <span class="ol__card-total-label">应 付 总 额</span>
          <span class="ol__card-total">{{ formatPrice(o.total) }}</span>
          <span class="ol__card-arrow">查 看 ›</span>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.ol {
  max-width: 750px;
  margin: 16px auto 40px;
  padding: 0 16px;
}

.ol__topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  margin-bottom: 14px;
}
.ol__back {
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
.ol__back:hover { background: rgba(139, 0, 0, 0.15); }
.ol__topbar-spacer { width: 32px; flex-shrink: 0; }

.ol__title {
  flex: 1; min-width: 0;
  display: flex; align-items: center; gap: 10px;
  font-family: var(--serif);
  letter-spacing: 3px;
}
.ol__title-stamp {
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
.ol__title-text {
  font-weight: 900;
  font-size: 19px;
  color: var(--ink);
}
.ol__title-count {
  font-size: 13px;
  color: var(--ink-3);
  font-weight: 500;
  letter-spacing:
 1px;
}

.ol__tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  padding: 6px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  overflow-x: auto;
}
.ol__tab {
  flex: 1;
  min-width: 64px;
  padding: 8px 4px;
  background: transparent;
  border: none;
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 2px;
  color: var(--ink-3);
  cursor: pointer;
  border-radius: 2px;
  transition: all 0.18s;
  white-space: nowrap;
}
.ol__tab:hover { color: var(--red); }
.ol__tab.is-active {
  background: var(--red);
  color: var(--paper-3);
  box-shadow: 0 2px 0 var(--red-2);
}

.ol__state {
  padding: 60px 0;
  text-align: center;
  font-family: var(--serif);
  color: var(--ink-3);
  letter-spacing: 4px;
  font-size: 14px;
}
.ol__state--err { color: var(--red); }

.ol__empty {
  text-align: center;
  padding: 60px 20px 80px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  position: relative;
}
.ol__empty::before, .ol__empty::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1.5px solid var(--red);
}
.ol__empty::before { top: 8px; left: 8px; border-right: none; border-bottom: none; }
.ol__empty::after  { bottom: 8px; right: 8px; border-left: none; border-top: none; }
.ol__empty-icon {
  display: flex; justify-content: center;
  margin-bottom: 22px;
}
.ol__empty-stamp {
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
.ol__empty-text {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-3);
  letter-spacing: 4px;
}

.ol__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ol__card {
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.18s;
  position: relative;
}
.ol__card::before, .ol__card::after {
  content: '';
  position: absolute;
  width: 12px; height: 12px;
  border: 1.5px solid var(--red);
  opacity: 0.5;
  transition: opacity 0.18s;
}
.ol__card::before { top: 5px; left: 5px; border-right: none; border-bottom: none; }
.ol__card::after  { bottom: 5px; right: 5px; border-left: none; border-top: none; }
.ol__card:hover {
  border-color: var(--red);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(139, 0, 0, 0.1);
}
.ol__card:hover::before, .ol__card:hover::after { opacity: 1; }

.ol__card-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}
.ol__card-id {
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 2px;
}
.ol__card-status {
  font-family: var(--serif);
  font-size: 11px;
  font-weight: 700;
  color: var(--paper-3);
  letter-spacing: 2px;
  padding: 3px 10px;
  border-radius: 4px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}
.ol__card-meta {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 1.5px;
  margin-bottom: 8px;
}
.ol__card-sep { color: var(--red); opacity: 0.5; }
.ol__card-addr {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-2);
  letter-spacing: 1px;
  padding: 6px 10px;
  background: var(--paper);
  border: 1px dashed rgba(139, 0, 0, 0.18);
  border-radius: 2px;
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.ol__card-foot {
  display: flex; align-items: baseline; gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed rgba(139, 0, 0, 0.2);
}
.ol__card-total-label {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 2px;
}
.ol__card-total {
  font-family: var(--serif);
  font-size: 18px;
  font-weight: 900;
  color: var(--red);
  letter-spacing: 0.5px;
}
.ol__card-arrow {
  margin-left: auto;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--red);
  letter-spacing: 2px;
  font-weight: 600;
}
</style>
