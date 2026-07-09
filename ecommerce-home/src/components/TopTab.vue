<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tabs } from '../router'
import { HOT_KEYWORDS } from '../constants/hotKeywords.js'
import { searchProducts } from '../api/products.js'
import { useSearchHistory } from '../composables/useSearchHistory.js'
import { useCartCount } from '../composables/useCartCount.js'

const route = useRoute()
const router = useRouter()
const { history, add: addHistory, remove: removeHistory } = useSearchHistory()
const { count: cartCount, refresh: refreshCart } = useCartCount()

const searchKeyword = ref('')
const messageExpanded = ref(true)
const unreadCount = 9

const panelOpen = ref(false)
const panelMode = ref(null) // 'hot' | 'live'
const liveResults = ref([])
const liveLoading = ref(false)
const liveKeyword = ref('')

let debounceTimer = null
let reqToken = 0
const BLUR_DELAY = 150

const currentTab = computed(() => route.meta.tab)

function goTab(path) {
  if (path !== route.path) router.push(path)
}

function toggleMessage() {
  messageExpanded.value = !messageExpanded.value
}

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

function decidePanelMode() {
  return searchKeyword.value.trim() ? 'live' : 'hot'
}

function onFocus() {
  panelOpen.value = true
  panelMode.value = decidePanelMode()
  if (panelMode.value === 'live') triggerLiveSearch()
}

function onInput() {
  panelOpen.value = true
  panelMode.value = decidePanelMode()
  if (debounceTimer) clearTimeout(debounceTimer)
  if (panelMode.value === 'live') {
    liveLoading.value = true
    debounceTimer = setTimeout(triggerLiveSearch, 250)
  } else {
    liveResults.value = []
    liveLoading.value = false
  }
}

function onBlur() {
  setTimeout(() => {
    panelOpen.value = false
  }, BLUR_DELAY)
}

async function triggerLiveSearch() {
  const keyword = searchKeyword.value.trim()
  if (!keyword) {
    liveResults.value = []
    liveLoading.value = false
    return
  }
  const token = ++reqToken
  liveKeyword.value = keyword
  liveLoading.value = true
  try {
    const data = await searchProducts({ q: keyword, pageSize: 5 })
    if (token !== reqToken) return
    liveResults.value = data.list.slice(0, 5)
  } catch {
    if (token !== reqToken) return
    liveResults.value = []
  } finally {
    if (token === reqToken) liveLoading.value = false
  }
}

function submit(q) {
  const keyword = (q ?? searchKeyword.value).trim()
  if (!keyword) return
  addHistory(keyword)
  panelOpen.value = false
  if (debounceTimer) clearTimeout(debounceTimer)
  const currentCat = route.path.startsWith('/search') ? (route.query.category || 'all') : 'all'
  router.push({ path: '/search', query: { q: keyword, category: currentCat } })
}

function goProduct(id) {
  panelOpen.value = false
  router.push(`/product/${id}`)
}

function goCart() {
  if (route.path === '/cart') return
  router.push('/cart')
}

watch(() => route.path, () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  panelOpen.value = false
  refreshCart()
})

onMounted(() => {
  refreshCart()
})

onUnmounted(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <header class="top-tab">
    <div class="top-tab__bar">
      <div class="top-tab__brand" @click="goTab('/')">
        <div class="top-tab__seal">咩</div>
        <div class="top-tab__brand-text">
          <div class="top-tab__brand-name">咩 噗 茶</div>
          <div class="top-tab__brand-slogan">MIEPU · 好 茶 慢 慢 喝</div>
        </div>
      </div>

      <div class="top-tab__right">
        <div class="top-tab__icon-btn" aria-label="扫一扫">扫</div>
        <div
          class="top-tab__icon-btn top-tab__icon-btn--cart"
          :class="{ 'is-active': route.path === '/cart' }"
          aria-label="购物车"
          @click="goCart"
        >
          车
          <span v-if="cartCount > 0" class="top-tab__badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
        </div>
        <div
          class="top-tab__icon-btn"
          :class="{ 'is-collapsed': !messageExpanded }"
          aria-label="消息"
          @click="toggleMessage"
        >
          信
          <span v-if="unreadCount > 0" class="top-tab__badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
        </div>
      </div>
    </div>

    <div class="top-tab__search">
      <div class="top-tab__search-wrap">
        <div class="top-tab__search-box">
          <span class="top-tab__search-icon">⌕</span>
          <input
            v-model="searchKeyword"
            class="top-tab__search-input"
            type="text"
            placeholder="搜  寻  一  盏  好  茶  /  商  品  /  店  铺"
            @focus="onFocus"
            @input="onInput"
            @blur="onBlur"
            @keydown.enter="submit()"
          />
          <button class="top-tab__search-btn" @mousedown.prevent @click="submit()">搜 索</button>
        </div>

        <div v-if="panelOpen" class="top-tab__suggest">
          <template v-if="panelMode === 'hot'">
            <div class="top-tab__suggest-section">
              <div class="top-tab__suggest-title">热 门 搜 索</div>
              <div class="top-tab__suggest-chips">
                <button
                  v-for="kw in HOT_KEYWORDS"
                  :key="kw"
                  class="top-tab__suggest-chip"
                  @mousedown.prevent="submit(kw)"
                >{{ kw }}</button>
              </div>
            </div>
            <div v-if="history.length" class="top-tab__suggest-section">
              <div class="top-tab__suggest-title">最 近 搜 索</div>
              <div class="top-tab__suggest-chips">
                <div
                  v-for="h in history"
                  :key="h"
                  class="top-tab__suggest-history"
                >
                  <span
                    class="top-tab__suggest-history-text"
                    @mousedown.prevent="submit(h)"
                  >{{ h }}</span>
                  <span
                    class="top-tab__suggest-history-x"
                    @mousedown.prevent="removeHistory(h)"
                    aria-label="删除"
                  >×</span>
                </div>
              </div>
            </div>
          </template>

          <template v-else-if="panelMode === 'live'">
            <div class="top-tab__suggest-section">
              <div class="top-tab__suggest-title">商 品 预 览</div>
              <div v-if="liveLoading" class="top-tab__suggest-live">
                <div v-for="i in 3" :key="i" class="top-tab__suggest-skel">
                  <div class="top-tab__suggest-skel-cover"></div>
                  <div class="top-tab__suggest-skel-lines">
                    <div class="top-tab__suggest-skel-line"></div>
                    <div class="top-tab__suggest-skel-line top-tab__suggest-skel-line--short"></div>
                  </div>
                </div>
              </div>
              <div v-else-if="liveResults.length === 0" class="top-tab__suggest-empty">
                没 有 匹 配 的 商 品
              </div>
              <div v-else class="top-tab__suggest-live">
                <div
                  v-for="p in liveResults"
                  :key="p.id"
                  class="top-tab__suggest-item"
                  @mousedown.prevent="goProduct(p.id)"
                >
                  <img class="top-tab__suggest-item-cover" :src="p.img" :alt="p.name" />
                  <div class="top-tab__suggest-item-body">
                    <div class="top-tab__suggest-item-name">{{ p.name }}</div>
                    <div class="top-tab__suggest-item-price">{{ formatPrice(p.price) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <nav class="top-tab__nav">
      <router-link
        v-for="tab in tabs"
        :key="tab.path"
        :to="tab.path"
        class="top-tab__nav-item"
        exact-active-class="is-active"
      >
        <span class="top-tab__nav-text">{{ tab.label }}</span>
      </router-link>
    </nav>
  </header>
</template>

<style scoped>
.top-tab {
  background: linear-gradient(180deg, var(--red) 0%, var(--red-2) 100%);
  color: var(--paper-3);
  position: relative;
}
.top-tab::after {
  content: '';
  position: absolute; left: 0; right: 0; bottom: -3px; height: 3px;
  background: linear-gradient(90deg, transparent 0%, var(--gold) 50%, transparent 100%);
  opacity: 0.6;
  z-index: 5;
}

/* ============ 顶部品牌栏 ============ */
.top-tab__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 80px 20px;
  gap: 18px;
}
.top-tab__brand {
  display: flex;
  align-items: center;
  gap: 18px;
  cursor: pointer;
}
.top-tab__seal {
  width: 64px; height: 64px;
  background: var(--paper-3);
  color: var(--red);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 30px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 2px var(--red),
    0 0 0 1px var(--red-2),
    0 2px 6px rgba(0, 0, 0, 0.25);
  letter-spacing: -1px;
  transform: rotate(-3deg);
  flex-shrink: 0;
}
.top-tab__brand-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.top-tab__brand-name {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 30px;
  letter-spacing: 6px;
  line-height: 1;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.15);
}
.top-tab__brand-slogan {
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 4px;
  opacity: 0.85;
}
.top-tab__right {
  display: flex;
  align-items: center;
  gap: 14px;
}
.top-tab__icon-btn {
  position: relative;
  width: 40px; height: 40px;
  border: 1px solid rgba(255, 250, 230, 0.5);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--serif);
  font-weight: 700;
  font-size: 16px;
  color: var(--paper-3);
  cursor: pointer;
  transition: background 0.18s;
}
.top-tab__icon-btn:hover { background: rgba(255, 255, 255, 0.18); }
.top-tab__icon-btn.is-active {
  background: var(--paper-3);
  color: var(--red);
  border-color: var(--paper-3);
}
.top-tab__icon-btn.is-active .top-tab__badge {
  background: var(--red);
  color: var(--paper-3);
  box-shadow: 0 0 0 1.5px var(--paper-3);
}
.top-tab__badge {
  position: absolute; top: -4px; right: -6px;
  min-width: 20px; height: 20px;
  background: var(--paper-3);
  color: var(--red);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 11px;
  border-radius: 10px;
  line-height: 20px;
  text-align: center;
  padding: 0 5px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}

/* ============ 搜索框 ============ */
.top-tab__search {
  padding: 8px 80px 18px;
  position: relative;
}
.top-tab__search-wrap {
  position: relative;
  max-width: 720px;
}
.top-tab__search-box {
  display: flex; align-items: center;
  height: 48px;
  background: var(--paper-3);
  border: 1.5px solid var(--red-2);
  border-radius: 4px;
  padding: 0 16px;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.08);
}
.top-tab__search-icon {
  color: var(--red);
  font-size: 18px;
  margin-right: 12px;
}
.top-tab__search-input {
  flex: 1; border: none; background: transparent; outline: none;
  font-family: var(--serif);
  font-size: 15px;
  color: var(--ink);
  letter-spacing: 1px;
}
.top-tab__search-input::placeholder { color: #a89478; }
.top-tab__search-btn {
  height: 32px;
  padding: 0 22px;
  background: var(--red);
  color: var(--paper-3);
  border: none;
  font-family: var(--serif);
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

/* ============ 搜索建议弹层 ============ */
.top-tab__suggest {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: var(--paper-3);
  border: 1.5px solid var(--red-2);
  border-radius: 4px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  z-index: 50;
  overflow: hidden;
}
.top-tab__suggest-section {
  padding: 14px 16px;
}
.top-tab__suggest-section + .top-tab__suggest-section {
  border-top: 1px solid rgba(139, 0, 0, 0.12);
}
.top-tab__suggest-title {
  font-family: var(--serif);
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-3);
  letter-spacing: 4px;
  margin-bottom: 10px;
}
.top-tab__suggest-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.top-tab__suggest-chip {
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink-2);
  background: var(--paper);
  border: 1.5px solid rgba(139, 0, 0, 0.2);
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  letter-spacing: 2px;
  transition: all 0.18s;
}
.top-tab__suggest-chip:hover {
  color: var(--paper-3);
  background: var(--red);
  border-color: var(--red);
}
.top-tab__suggest-history {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink-2);
  background: var(--paper);
  border: 1.5px solid rgba(139, 0, 0, 0.2);
  padding: 6px 8px 6px 14px;
  border-radius: 999px;
  letter-spacing: 2px;
}
.top-tab__suggest-history-text {
  cursor: pointer;
}
.top-tab__suggest-history-text:hover {
  color: var(--red);
}
.top-tab__suggest-history-x {
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: var(--ink-3);
  cursor: pointer;
  border-radius: 50%;
  line-height: 1;
}
.top-tab__suggest-history-x:hover {
  color: var(--paper-3);
  background: var(--red);
}
.top-tab__suggest-live {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.top-tab__suggest-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.15s;
}
.top-tab__suggest-item:hover {
  background: var(--paper);
}
.top-tab__suggest-item-cover {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 3px;
  flex-shrink: 0;
  background: var(--paper-2);
}
.top-tab__suggest-item-body {
  flex: 1;
  min-width: 0;
}
.top-tab__suggest-item-name {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 1px;
}
.top-tab__suggest-item-price {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 700;
  color: var(--red);
  margin-top: 2px;
  letter-spacing: 1px;
}
.top-tab__suggest-empty {
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink-3);
  letter-spacing: 3px;
  padding: 4px 0 2px;
}
.top-tab__suggest-skel {
  display: flex;
  gap: 12px;
  padding: 8px;
  animation: top-skel-pulse 1.2s ease-in-out infinite;
}
.top-tab__suggest-skel-cover {
  width: 48px;
  height: 48px;
  background: var(--paper-2);
  border-radius: 3px;
}
.top-tab__suggest-skel-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
}
.top-tab__suggest-skel-line {
  height: 12px;
  background: var(--paper-2);
  border-radius: 2px;
  width: 60%;
}
.top-tab__suggest-skel-line--short { width: 30%; }
@keyframes top-skel-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* ============ Tab 导航 ============ */
.top-tab__nav {
  display: flex;
  gap: 4px;
  padding: 0 80px 22px;
  border-bottom: 1px solid rgba(139, 0, 0, 0.18);
}
.top-tab__nav-item {
  font-family: var(--serif);
  font-weight: 500;
  font-size: 17px;
  letter-spacing: 6px;
  color: var(--ink-2);
  white-space: nowrap;
  cursor: pointer;
  padding: 8px 22px;
  position: relative;
  text-decoration: none;
  transition: color 0.2s;
}
.top-tab__nav-item:hover { color: var(--ink); }
.top-tab__nav-item.is-active {
  color: var(--red);
  font-weight: 700;
}
.top-tab__nav-item.is-active::after {
  content: '';
  position: absolute;
  left: 22px; right: 22px; bottom: -1px;
  height: 3px; background: var(--red);
}

@media (max-width: 900px) {
  .top-tab__bar { padding: 14px 16px 12px; }
  .top-tab__seal { width: 44px; height: 44px; font-size: 22px; }
  .top-tab__brand-name { font-size: 18px; letter-spacing: 2px; }
  .top-tab__brand-slogan { font-size: 10px; letter-spacing: 2px; }
  .top-tab__icon-btn { width: 32px; height: 32px; font-size: 13px; }
  .top-tab__search { padding: 8px 16px 12px; }
  .top-tab__search-box { height: 38px; padding: 0 10px; }
  .top-tab__search-input { font-size: 13px; letter-spacing: 0; }
  .top-tab__search-input::placeholder { letter-spacing: 0; }
  .top-tab__search-btn { padding: 0 14px; font-size: 12px; letter-spacing: 2px; height: 26px; }
  .top-tab__nav { padding: 0 8px 14px; gap: 2px; overflow-x: auto; scrollbar-width: none; }
  .top-tab__nav::-webkit-scrollbar { display: none; }
  .top-tab__nav-item { font-size: 14px; letter-spacing: 2px; padding: 6px 10px; white-space: nowrap; }
  .top-tab__nav-item.is-active::after { left: 10px; right: 10px; }
}
</style>
