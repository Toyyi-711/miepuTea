<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

const chineseNum = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖', '拾']
const stampBySub = { tv: '视', fridge: '冰', ac: '冷', washer: '衣', kitchen: '厨', clean: '洁' }

const subCategories = ref([{ key: 'all', label: '全 部' }])
const products = ref([])
const activeSub = ref('all')
const loading = ref(true)
const error = ref('')

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

async function loadSubCategories() {
  try {
    const res = await fetch('/api/categories/jiadian/sub')
    const json = await res.json()
    if (json.code !== 0) throw new Error(json.message)
    subCategories.value = [
      { key: 'all', label: '全 部' },
      ...json.data.map(s => ({ key: s.code, label: s.name })),
    ]
  } catch (e) {
    error.value = '分类加载失败: ' + e.message
  }
}

async function loadProducts() {
  try {
    const res = await fetch('/api/products?category=jiadian&pageSize=100')
    const json = await res.json()
    if (json.code !== 0) throw new Error(json.message)
    products.value = json.data.list
  } catch (e) {
    error.value = '商品加载失败: ' + e.message
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadSubCategories()
  loadProducts()
})

const visibleProducts = computed(() =>
  activeSub.value === 'all'
    ? products.value
    : products.value.filter(p => p.sub === activeSub.value)
)
</script>

<template>
  <section class="appliance">
    <!-- Hero -->
    <div class="appliance__hero">
      <button class="appliance__back" @click="goBack" aria-label="返回">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>

      <!-- 水墨山轮廓 -->
      <svg class="appliance__hero-mountain" viewBox="0 0 1440 200" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="am1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1a1a1a" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#1a1a1a" stop-opacity="0.05"/>
          </linearGradient>
          <linearGradient id="am2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#000" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#000" stop-opacity="0.1"/>
          </linearGradient>
        </defs>
        <path d="M0,140 L120,90 L220,120 L340,70 L460,110 L600,60 L740,100 L880,70 L1020,120 L1160,80 L1300,120 L1440,90 L1440,200 L0,200 Z" fill="url(#am1)"/>
        <path d="M0,200 L0,180 L80,160 L180,178 L300,158 L420,175 L560,155 L700,172 L860,160 L1020,175 L1180,162 L1320,178 L1440,168 L1440,200 Z" fill="url(#am2)"/>
      </svg>

      <div class="appliance__hero-content">
        <div class="appliance__hero-stamp">电</div>
        <div class="appliance__hero-text">
          <h1 class="appliance__hero-title">家 电 专 区</h1>
          <div class="appliance__hero-divider"></div>
          <p class="appliance__hero-sub">HOME APPLIANCES  ·  智 享 生 活 每 一 刻</p>
        </div>
      </div>
    </div>

    <!-- 优惠条 -->
    <div class="appliance__promo">
      <span class="appliance__promo-stamp">惠</span>
      <span class="appliance__promo-text">满 三 千 减 三 百  ·  满 五 千 减 六 百  ·  以 旧 换 新 最 高 补 贴 八 百</span>
    </div>

    <!-- 二级分类 -->
    <nav class="appliance__sub">
      <div
        v-for="s in subCategories"
        :key="s.key"
        class="appliance__sub-item"
        :class="{ 'is-active': activeSub === s.key }"
        @click="activeSub = s.key"
      >
        {{ s.label }}
      </div>
    </nav>

    <!-- 商品网格 -->
    <div class="appliance__grid">
      <div
        v-for="(p, i) in visibleProducts"
        :key="p.id"
        class="appliance__card"
        @click="$router.push('/product/' + p.id)"
      >
        <div class="appliance__card-cover">
          <img :src="p.img" :alt="p.name" loading="lazy" />
          <span class="appliance__card-tag">{{ p.tag }}</span>
          <span class="appliance__card-num">{{ chineseNum[i] }}</span>
          <span class="appliance__card-stamp">{{ stampBySub[p.sub] || '电' }}</span>
        </div>
        <div class="appliance__card-body">
          <div class="appliance__card-name">{{ p.name }}</div>
          <div class="appliance__card-price">
            <span class="appliance__card-price-now">{{ formatPrice(p.price) }}</span>
            <span class="appliance__card-price-old">{{ formatPrice(p.oldPrice) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部提示 -->
    <div class="appliance__more">— 暂 无 更 多  · 敬 请 期 待 —</div>
  </section>
</template>

<style scoped>
.appliance {
  margin: 32px 80px 0;
  padding-bottom: 40px;
}

/* ============ Hero ============ */
.appliance__hero {
  position: relative;
  height: 220px;
  border-radius: 4px;
  overflow: hidden;
  background: linear-gradient(135deg, var(--red) 0%, var(--red-2) 100%);
  box-shadow:
    0 6px 20px rgba(139, 0, 0, 0.25),
    inset 0 0 0 1px var(--red-2);
}

.appliance__hero::before {
  content: '';
  position: absolute; inset: 0;
  background:
    linear-gradient(180deg, rgba(247, 240, 220, 0.12) 0%, transparent 30%, rgba(247, 240, 220, 0.1) 100%),
    radial-gradient(ellipse at 80% 30%, rgba(255, 215, 0, 0.18) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

.appliance__hero-mountain {
  position: absolute;
  left: 0; right: 0; bottom: 0; height: 65%;
  z-index: 2;
  pointer-events: none;
}

.appliance__back {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 250, 230, 0.25);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 250, 230, 0.4);
  border-radius: 50%;
  color: var(--paper-3);
  cursor: pointer;
  z-index: 5;
  transition: background 0.2s, transform 0.15s;
}
.appliance__back:hover { background: rgba(255, 250, 230, 0.4); }
.appliance__back:active { transform: scale(0.92); }

.appliance__hero-content {
  position: relative;
  z-index: 3;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  color: var(--paper-3);
  text-align: left;
}
.appliance__hero-stamp {
  width: 96px; height: 96px;
  background: var(--red-2);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 44px;
  display: flex; align-items: center; justify-content: center;
  letter-spacing: -2px;
  transform: rotate(-4deg);
  box-shadow:
    inset 0 0 0 3px var(--paper-3),
    inset 0 0 0 5px var(--red-2),
    0 4px 12px rgba(0, 0, 0, 0.35);
  flex-shrink: 0;
}
.appliance__hero-text { display: flex; flex-direction: column; gap: 8px; }
.appliance__hero-title {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 44px;
  letter-spacing: 12px;
  line-height: 1.1;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  margin: 0;
}
.appliance__hero-divider {
  width: 60px; height: 2px;
  background: var(--gold);
}
.appliance__hero-sub {
  font-family: var(--serif);
  font-size: 14px;
  letter-spacing: 4px;
  opacity: 0.95;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  margin: 0;
}

/* ============ 优惠条 ============ */
.appliance__promo {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 24px 0 0;
  padding: 14px 20px;
  background: var(--paper-2);
  border: 1px solid rgba(139, 0, 0, 0.18);
  border-radius: 4px;
}
.appliance__promo-stamp {
  width: 32px; height: 32px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 16px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: inset 0 0 0 1.5px var(--paper-3), inset 0 0 0 2px var(--red);
  flex-shrink: 0;
}
.appliance__promo-text {
  flex: 1;
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-2);
  letter-spacing: 3px;
}

/* ============ 二级分类 ============ */
.appliance__sub {
  display: flex;
  gap: 8px;
  padding: 22px 0 20px;
  overflow-x: auto;
  scrollbar-width: none;
}
.appliance__sub::-webkit-scrollbar { display: none; }

.appliance__sub-item {
  flex-shrink: 0;
  font-family: var(--serif);
  font-size: 15px;
  font-weight: 500;
  color: var(--ink-2);
  padding: 8px 18px;
  border: 1.5px solid rgba(139, 0, 0, 0.25);
  border-radius: 999px;
  background: var(--paper-3);
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  letter-spacing: 3px;
}
.appliance__sub-item:hover {
  color: var(--red);
  border-color: var(--red);
  background: var(--paper-3);
}
.appliance__sub-item.is-active {
  color: var(--paper-3);
  background: var(--red);
  border-color: var(--red-2);
  font-weight: 700;
  box-shadow: 0 3px 8px rgba(139, 0, 0, 0.3), inset 0 0 0 1px var(--paper-3);
}

/* ============ 商品网格 ============ */
.appliance__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.appliance__card {
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.12);
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.08);
}
.appliance__card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(139, 0, 0, 0.18);
  border-color: var(--red);
}

.appliance__card-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--paper-2);
  overflow: hidden;
}
.appliance__card-cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(0.3) sepia(0.08) contrast(1.05) brightness(0.95);
  transition: transform 0.4s ease, filter 0.4s ease;
}
.appliance__card:hover .appliance__card-cover img {
  transform: scale(1.06);
  filter: grayscale(0.1) sepia(0.05) contrast(1.1) brightness(1);
}

.appliance__card-tag {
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
.appliance__card-num {
  position: absolute;
  top: 10px; right: 10px;
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  color: var(--paper-3);
  background: rgba(139, 0, 0, 0.85);
  padding: 3px 8px;
  letter-spacing: 1px;
  z-index: 2;
}
.appliance__card-stamp {
  position: absolute;
  bottom: 56px; right: 10px;
  width: 36px; height: 36px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 15px;
  display: flex; align-items: center; justify-content: center;
  transform: rotate(6deg);
  box-shadow: inset 0 0 0 1.5px var(--paper-3), 0 2px 6px rgba(0, 0, 0, 0.3);
  z-index: 2;
}

.appliance__card-body {
  padding: 12px 14px 14px;
  border-top: 1px solid rgba(139, 0, 0, 0.12);
}
.appliance__card-name {
  font-family: var(--serif);
  font-size: 15px;
  color: var(--ink);
  font-weight: 500;
  letter-spacing: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.appliance__card-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 8px;
}
.appliance__card-price-now {
  font-family: var(--serif);
  font-size: 18px;
  font-weight: 700;
  color: var(--red);
  letter-spacing: 1px;
}
.appliance__card-price-old {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  text-decoration: line-through;
  letter-spacing: 1px;
}

/* ============ 底部 ============ */
.appliance__more {
  text-align: center;
  margin-top: 32px;
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink-3);
  letter-spacing: 4px;
}

/* ============ 移动端 ============ */
@media (max-width: 900px) {
  .appliance { margin: 16px 12px 0; padding-bottom: 24px; }
  .appliance__hero { height: 160px; }
  .appliance__hero-content { gap: 16px; padding: 0 12px; }
  .appliance__hero-stamp { width: 56px; height: 56px; font-size: 26px; }
  .appliance__hero-title { font-size: 24px; letter-spacing: 4px; }
  .appliance__hero-divider { width: 36px; height: 2px; }
  .appliance__hero-sub { font-size: 11px; letter-spacing: 2px; }
  .appliance__back { top: 10px; left: 10px; width: 30px; height: 30px; }

  .appliance__promo { margin-top: 14px; padding: 10px 12px; gap: 8px; }
  .appliance__promo-stamp { width: 24px; height: 24px; font-size: 13px; }
  .appliance__promo-text { font-size: 11px; letter-spacing: 1px; }

  .appliance__sub { padding: 14px 0 12px; gap: 6px; }
  .appliance__sub-item { font-size: 12px; padding: 6px 12px; letter-spacing: 1px; }

  .appliance__grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .appliance__card-tag { font-size: 10px; padding: 2px 6px; letter-spacing: 1px; top: 6px; left: 6px; }
  .appliance__card-num { font-size: 12px; padding: 2px 6px; top: 6px; right: 6px; }
  .appliance__card-stamp { width: 26px; height: 26px; font-size: 12px; bottom: 44px; right: 6px; }
  .appliance__card-body { padding: 8px 10px 10px; }
  .appliance__card-name { font-size: 12px; letter-spacing: 0; }
  .appliance__card-price-now { font-size: 14px; }
  .appliance__card-price-old { font-size: 10px; }
  .appliance__more { font-size: 11px; letter-spacing: 1px; margin-top: 20px; }
}
</style>
