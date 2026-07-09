<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchProducts } from '../api/products.js'
import { filterCategories } from '../router'
import { HOT_KEYWORDS } from '../constants/hotKeywords.js'
import { useSearchHistory } from '../composables/useSearchHistory.js'

const route = useRoute()
const router = useRouter()
const { add: addHistory } = useSearchHistory()

const products = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const loading = ref(false)
const error = ref('')
const loaded = ref(false)

const q = computed(() => (route.query.q || '').toString())
const category = computed(() => (route.query.category || 'all').toString())

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

async function load() {
  const keyword = q.value.trim()
  if (!keyword) {
    products.value = []
    total.value = 0
    loaded.value = false
    return
  }
  loading.value = true
  error.value = ''
  try {
    const data = await searchProducts({
      q: keyword,
      category: category.value,
      page: page.value,
      pageSize
    })
    products.value = data.list
    total.value = data.total
    loaded.value = true
  } catch (e) {
    error.value = e.message || '加载失败'
  } finally {
    loading.value = false
  }
}

function goCategory(code) {
  router.replace({ path: '/search', query: { q: q.value, category: code } })
}

function changePage(p) {
  if (p < 1 || p > totalPages.value) return
  page.value = p
}

function goProduct(id) {
  router.push(`/product/${id}`)
}

function hotSearch(keyword) {
  router.push({ path: '/search', query: { q: keyword, category: 'all' } })
}

watch([q, category], () => {
  page.value = 1
  load()
})

onMounted(() => {
  load()
  if (q.value.trim()) addHistory(q.value.trim())
})
</script>

<template>
  <section class="search">
    <div class="search__inner">
      <div class="search__head">
        <div class="search__crumb">
          <span class="search__crumb-key">{{ q || '搜 索' }}</span>
          <span class="search__crumb-tail">{{ loaded ? `${total} 个 结 果` : '' }}</span>
        </div>
      </div>

      <div class="search__filters">
        <button
          v-for="cat in filterCategories"
          :key="cat.code"
          class="search__filter"
          :class="{ 'is-active': category === cat.code }"
          @click="goCategory(cat.code)"
        >
          {{ cat.label }}
        </button>
      </div>

      <div v-if="!q" class="search__empty">
        <div class="search__empty-title">请 在 顶 部 输 入 关 键 词</div>
        <div class="search__empty-sub">搜 寻 你 心 仪 的 商 品</div>
      </div>

      <div v-else-if="loading" class="search__grid">
        <div v-for="i in 8" :key="i" class="search__skel">
          <div class="search__skel-cover"></div>
          <div class="search__skel-line search__skel-line--name"></div>
          <div class="search__skel-line search__skel-line--price"></div>
        </div>
      </div>

      <div v-else-if="error" class="search__error" @click="load">
        加 载 失 败 · 点 击 重 试
      </div>

      <div v-else-if="total === 0" class="search__zero">
        <div class="search__zero-title">未 找 到 与「{{ q }}」相 关 的 商 品</div>
        <div class="search__zero-sub">试 试 这 些 热 门 搜 索:</div>
        <div class="search__zero-chips">
          <button
            v-for="kw in HOT_KEYWORDS"
            :key="kw"
            class="search__zero-chip"
            @click="hotSearch(kw)"
          >{{ kw }}</button>
        </div>
      </div>

      <div v-else>
        <div class="search__grid">
          <article
            v-for="p in products"
            :key="p.id"
            class="search__card"
            @click="goProduct(p.id)"
          >
            <div class="search__card-cover">
              <span v-if="p.tag" class="search__card-tag">{{ p.tag }}</span>
              <img :src="p.img" :alt="p.name" loading="lazy" />
            </div>
            <div class="search__card-body">
              <div class="search__card-name">{{ p.name }}</div>
              <div class="search__card-price">
                <span class="search__card-price-now">{{ formatPrice(p.price) }}</span>
                <span v-if="p.oldPrice && p.oldPrice > p.price" class="search__card-price-old">
                  {{ formatPrice(p.oldPrice) }}
                </span>
              </div>
            </div>
          </article>
        </div>

        <div v-if="totalPages > 1" class="search__pager">
          <button
            class="search__pager-btn"
            :disabled="page <= 1"
            @click="changePage(page - 1)"
          >上 一 页</button>
          <span class="search__pager-info">{{ page }} / {{ totalPages }}</span>
          <button
            class="search__pager-btn"
            :disabled="page >= totalPages"
            @click="changePage(page + 1)"
          >下 一 页</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.search {
  background: var(--paper);
  min-height: 60vh;
  padding: 28px 0 64px;
}
.search__inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.search__head {
  border-bottom: 1.5px solid rgba(139, 0, 0, 0.15);
  padding-bottom: 14px;
  margin-bottom: 18px;
}
.search__crumb {
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-family: var(--serif);
}
.search__crumb-key {
  font-size: 22px;
  font-weight: 700;
  color: var(--red);
  letter-spacing: 4px;
}
.search__crumb-tail {
  font-size: 13px;
  color: var(--ink-3);
  letter-spacing: 2px;
}

.search__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 22px;
}
.search__filter {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-2);
  padding: 7px 18px;
  border: 1.5px solid rgba(139, 0, 0, 0.25);
  border-radius: 999px;
  background: var(--paper-3);
  cursor: pointer;
  letter-spacing: 3px;
  transition: all 0.2s;
}
.search__filter:hover {
  color: var(--red);
  border-color: var(--red);
}
.search__filter.is-active {
  color: var(--paper-3);
  background: var(--red);
  border-color: var(--red-2);
  font-weight: 700;
  box-shadow: 0 3px 8px rgba(139, 0, 0, 0.3), inset 0 0 0 1px var(--paper-3);
}

.search__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.search__card {
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.12);
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.08);
}
.search__card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(139, 0, 0, 0.18);
  border-color: var(--red);
}
.search__card-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--paper-2);
  overflow: hidden;
}
.search__card-cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(0.3) sepia(0.08) contrast(1.05) brightness(0.95);
  transition: transform 0.4s, filter 0.4s;
}
.search__card:hover .search__card-cover img {
  transform: scale(1.06);
  filter: grayscale(0.1) sepia(0.05) contrast(1.1) brightness(1);
}
.search__card-tag {
  position: absolute;
  top: 10px; left: 10px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 11px;
  padding: 3px 8px;
  letter-spacing: 2px;
  z-index: 2;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
}
.search__card-body {
  padding: 12px 14px 14px;
  border-top: 1px solid rgba(139, 0, 0, 0.12);
}
.search__card-name {
  font-family: var(--serif);
  font-size: 15px;
  color: var(--ink);
  font-weight: 500;
  letter-spacing: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.search__card-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 8px;
}
.search__card-price-now {
  font-family: var(--serif);
  font-size: 18px;
  font-weight: 700;
  color: var(--red);
  letter-spacing: 1px;
}
.search__card-price-old {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  text-decoration: line-through;
  letter-spacing: 1px;
}

.search__pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 18px;
  margin-top: 36px;
  font-family: var(--serif);
}
.search__pager-btn {
  background: var(--paper-3);
  border: 1.5px solid rgba(139, 0, 0, 0.3);
  color: var(--ink-2);
  font-family: var(--serif);
  font-size: 14px;
  padding: 8px 22px;
  border-radius: 4px;
  cursor: pointer;
  letter-spacing: 4px;
  transition: all 0.2s;
}
.search__pager-btn:hover:not(:disabled) {
  color: var(--paper-3);
  background: var(--red);
  border-color: var(--red);
}
.search__pager-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.search__pager-info {
  font-size: 14px;
  color: var(--ink-2);
  letter-spacing: 3px;
}

/* === 骨架 === */
.search__skel {
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.08);
  border-radius: 4px;
  overflow: hidden;
  animation: skel-pulse 1.2s ease-in-out infinite;
}
.search__skel-cover {
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--paper-2);
}
.search__skel-line {
  height: 14px;
  margin: 14px;
  background: var(--paper-2);
  border-radius: 2px;
}
.search__skel-line--name { width: 70%; }
.search__skel-line--price { width: 40%; height: 18px; }
@keyframes skel-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

/* === 空 / 零结果 / 错误 === */
.search__empty,
.search__zero {
  text-align: center;
  padding: 80px 20px 40px;
  font-family: var(--serif);
  color: var(--ink-2);
}
.search__empty-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 6px;
  margin-bottom: 12px;
}
.search__empty-sub {
  font-size: 14px;
  letter-spacing: 4px;
  color: var(--ink-3);
}
.search__zero-title {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 4px;
  color: var(--ink);
  margin-bottom: 14px;
}
.search__zero-sub {
  font-size: 13px;
  letter-spacing: 3px;
  color: var(--ink-3);
  margin-bottom: 18px;
}
.search__zero-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}
.search__zero-chip {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--red);
  background: var(--paper-3);
  border: 1.5px solid rgba(139, 0, 0, 0.3);
  padding: 7px 16px;
  border-radius: 999px;
  cursor: pointer;
  letter-spacing: 3px;
  transition: all 0.2s;
}
.search__zero-chip:hover {
  background: var(--red);
  color: var(--paper-3);
}

.search__error {
  text-align: center;
  padding: 60px 20px;
  font-family: var(--serif);
  font-size: 16px;
  letter-spacing: 4px;
  color: var(--paper-3);
  background: var(--red);
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
}

@media (max-width: 900px) {
  .search { padding: 16px 0 40px; }
  .search__inner { padding: 0 12px; }
  .search__grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .search__card-body { padding: 8px 10px 10px; }
  .search__card-name { font-size: 13px; letter-spacing: 0; }
  .search__card-price-now { font-size: 15px; }
  .search__card-price-old { font-size: 11px; }
  .search__crumb-key { font-size: 18px; letter-spacing: 2px; }
  .search__filter { font-size: 12px; padding: 6px 12px; letter-spacing: 1px; }
  .search__pager-btn { font-size: 12px; padding: 6px 14px; letter-spacing: 1px; }
}
</style>