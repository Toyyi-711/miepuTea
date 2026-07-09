<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/')
}

const chineseNum = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖', '拾']

// 四大生活分类（用 印章单字 + 古金描边）
const categories = [
  { stamp: '居', label: '家居日用', en: 'HOME' },
  { stamp: '电', label: '小家电',   en: 'APPLIANCE' },
  { stamp: '洁', label: '个护清洁', en: 'CLEAN' },
  { stamp: '食', label: '健康饮食', en: 'FOOD' }
]

const products = ref([])
const loading = ref(true)
const error = ref('')

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return n.toLocaleString('zh-CN')
}

function formatSales(n) {
  if (typeof n !== 'number') return '月销 0'
  if (n >= 1000) return '月销 ' + (n / 1000).toFixed(1) + 'k'
  return '月销 ' + n
}

async function loadProducts() {
  try {
    const res = await fetch('/api/products?category=shenghuo&pageSize=100')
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
  loadProducts()
})
</script>

<template>
  <div class="life">
    <!-- 顶部 回字纹 -->
    <div class="meander"></div>

    <!-- 英雄区 -->
    <section class="life__hero">
      <!-- 远山水墨背景 -->
      <svg class="life__mountain" viewBox="0 0 1440 220" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lm1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1a1a1a" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#1a1a1a" stop-opacity="0.04"/>
          </linearGradient>
          <linearGradient id="lm2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0e0e0e" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#0e0e0e" stop-opacity="0.08"/>
          </linearGradient>
        </defs>
        <path d="M0,140 L120,90 L220,130 L340,70 L460,120 L600,60 L740,110 L880,70 L1020,130 L1160,80 L1300,140 L1440,100 L1440,220 L0,220 Z" fill="url(#lm1)"/>
        <path d="M0,200 L100,150 L240,190 L380,130 L520,180 L680,120 L820,170 L980,140 L1140,190 L1300,160 L1440,200 L1440,220 L0,220 Z" fill="url(#lm2)"/>
      </svg>

      <div class="life__hero-left">
        <div class="life__stamp">雅</div>
        <h1 class="life__title">雅 致 生 活</h1>
        <div class="life__divider"></div>
        <p class="life__sub">烟 火 人 间  ·  慢 煮 清 欢</p>
      </div>

      <div class="life__vertical">生 活 即 道  ·  日 用 见 禅</div>
    </section>

    <!-- 优惠提示条 -->
    <div class="life__promo">
      <span class="life__promo-stamp">惠</span>
      <span class="life__promo-text">满 199 减 20  ·  满 399 减 50  ·  会员再叠 9 折</span>
    </div>

    <!-- 四类入口 -->
    <section class="life__cats">
      <div v-for="c in categories" :key="c.label" class="life__cat">
        <div class="life__cat-stamp">{{ c.stamp }}</div>
        <div class="life__cat-label">{{ c.label }}</div>
        <div class="life__cat-en">{{ c.en }}</div>
      </div>
    </section>

    <!-- 商品区 -->
    <section class="life__goods">
      <div class="life__section-title">
        <span class="life__section-bar"></span>
        <span class="life__section-text">匠 心 之 选</span>
        <span class="life__section-bar"></span>
      </div>

      <div class="life__grid">
        <div v-for="(p, i) in products" :key="p.id" class="life__card" @click="$router.push('/product/' + p.id)">
          <div class="life__card-cover">
            <img :src="p.img" :alt="p.name" loading="lazy" />
            <div class="life__card-stamp">{{ p.tag || '荐' }}</div>
            <div class="life__card-num">No.{{ chineseNum[i] }}</div>
            <div class="life__card-corner"></div>
          </div>
          <div class="life__card-body">
            <div class="life__card-title">{{ p.name }}</div>
            <div class="life__card-bottom">
              <span class="life__card-price">¥<span class="life__card-price-num">{{ formatPrice(p.price) }}</span></span>
              <span class="life__card-sold">{{ formatSales(p.sales) }}</span>
            </div>
            <div class="life__card-old">原价 ¥{{ formatPrice(p.oldPrice) }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 底部 回字纹 + 返回 -->
    <div class="meander"></div>

    <div class="life__back">
      <button class="life__back-btn" @click="goHome">
        <span class="life__back-stamp">返</span>
        <span>返 回 首 页</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.life {
  padding: 0 0 40px;
  position: relative;
}

/* ============ 英雄区 ============ */
.life__hero {
  position: relative;
  margin: 16px 12px 0;
  height: 220px;
  border-radius: 4px;
  overflow: hidden;
  background: linear-gradient(135deg, #d8d2c4 0%, #c9bfa8 100%);
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.12),
    inset 0 0 0 1px var(--red-2);
}

.life__mountain {
  position: absolute;
  inset: 0;
  width: 100%; height: 100%;
  pointer-events: none;
  z-index: 1;
}

.life__hero::before {
  content: '';
  position: absolute; inset: 0;
  z-index: 2;
  background:
    linear-gradient(90deg, rgba(26, 26, 26, 0.45) 0%, rgba(26, 26, 26, 0.12) 40%, transparent 65%),
    linear-gradient(180deg, rgba(247, 240, 220, 0.1) 0%, transparent 35%, rgba(247, 240, 220, 0.14) 100%);
  pointer-events: none;
}

.life__hero-left {
  position: absolute;
  left: 24px; top: 50%;
  transform: translateY(-50%);
  z-index: 3;
}

.life__stamp {
  width: 60px; height: 60px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 28px;
  display: flex; align-items: center; justify-content: center;
  letter-spacing: -1px;
  transform: rotate(-4deg);
  box-shadow:
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 4px var(--red),
    0 4px 10px rgba(0, 0, 0, 0.3);
  margin-bottom: 14px;
}

.life__title {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 38px;
  color: var(--paper-3);
  letter-spacing: 6px;
  line-height: 1.1;
  text-shadow: 0 3px 10px rgba(0, 0, 0, 0.5);
  margin: 0;
}

.life__divider {
  width: 56px; height: 2px;
  background: var(--gold);
  margin: 14px 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.life__sub {
  font-family: var(--serif);
  font-size: 13px;
  color: var(--paper-3);
  letter-spacing: 3px;
  opacity: 0.92;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
  margin: 0;
}

.life__vertical {
  position: absolute;
  right: 18px; top: 50%;
  transform: translateY(-50%);
  writing-mode: vertical-rl;
  font-family: var(--serif);
  font-weight: 500;
  font-size: 14px;
  letter-spacing: 10px;
  color: var(--paper-3);
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
  z-index: 3;
}

.life__vertical::before {
  content: '';
  display: block;
  width: 2px; height: 36px;
  background: var(--gold);
  margin: 0 auto 14px;
}

/* ============ 优惠条 ============ */
.life__promo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 14px 12px 0;
  padding: 10px 12px;
  background: linear-gradient(90deg, var(--paper-3) 0%, var(--paper) 100%);
  border: 1px solid var(--red-2);
  border-radius: 2px;
  position: relative;
  box-shadow: 0 2px 6px rgba(139, 0, 0, 0.06);
}
.life__promo::before,
.life__promo::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 4px; height: 4px;
  background: var(--red-2);
  border-radius: 50%;
  transform: translateY(-50%);
}
.life__promo::before { left: 4px; }
.life__promo::after  { right: 4px; }

.life__promo-stamp {
  flex-shrink: 0;
  width: 28px; height: 28px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: inset 0 0 0 1px var(--paper-3), inset 0 0 0 2px var(--red);
  transform: rotate(-3deg);
}

.life__promo-text {
  flex: 1;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-2);
  letter-spacing: 1.5px;
}

/* ============ 四类入口 ============ */
.life__cats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 18px 12px 0;
}

.life__cat {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 14px 4px 12px;
  background: linear-gradient(180deg, var(--paper-3) 0%, var(--paper) 100%);
  border: 1px solid var(--red-2);
  border-radius: 2px;
  cursor: pointer;
  transition: transform .15s, box-shadow .15s;
  box-shadow: 0 2px 6px rgba(139, 0, 0, 0.06);
}
.life__cat:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 0, 0, 0.18);
}

.life__cat::before,
.life__cat::after {
  content: '';
  position: absolute;
  left: 4px; right: 4px;
  height: 1px;
  background: var(--red-2);
  opacity: 0.25;
}
.life__cat::before { top: 4px; }
.life__cat::after  { bottom: 4px; }

.life__cat-stamp {
  width: 34px; height: 34px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 18px;
  display: flex; align-items: center; justify-content: center;
  box-shadow:
    inset 0 0 0 1px var(--paper-3),
    inset 0 0 0 2px var(--red),
    0 2px 4px rgba(0, 0, 0, 0.2);
  transform: rotate(-3deg);
}

.life__cat-label {
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 1px;
  margin-top: 4px;
}

.life__cat-en {
  font-size: 8px;
  font-weight: 600;
  color: var(--gold);
  letter-spacing: 1.5px;
}

/* ============ 区块标题 ============ */
.life__section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 28px 12px 14px;
}
.life__section-bar {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, var(--red-2) 50%, transparent 100%);
}
.life__section-text {
  font-family: var(--serif);
  font-size: 16px;
  font-weight: 700;
  color: var(--red);
  letter-spacing: 4px;
  position: relative;
  padding: 0 4px;
}
.life__section-text::before,
.life__section-text::after {
  content: '·';
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gold);
  font-size: 18px;
  font-weight: 900;
}
.life__section-text::before { left: -10px; }
.life__section-text::after  { right: -10px; }

/* ============ 商品网格 ============ */
.life__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 0 12px;
}

.life__card {
  position: relative;
  background: var(--paper-3);
  border: 1px solid var(--red-2);
  border-radius: 2px;
  overflow: hidden;
  cursor: pointer;
  transition: transform .2s, box-shadow .2s;
  box-shadow: 0 2px 6px rgba(139, 0, 0, 0.06);
}
.life__card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(139, 0, 0, 0.18);
}

.life__card-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--paper);
  overflow: hidden;
}
.life__card-cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(0.7) contrast(1.05) brightness(0.96) sepia(0.08);
  transition: transform .4s, filter .4s;
}
.life__card:hover .life__card-cover img {
  transform: scale(1.05);
  filter: grayscale(0.3) contrast(1.05) brightness(1) sepia(0.02);
}

/* 角落红色装饰（仿宣纸印章盖角） */
.life__card-corner {
  position: absolute;
  top: 0; right: 0;
  width: 0; height: 0;
  border-style: solid;
  border-width: 0 22px 22px 0;
  border-color: transparent var(--red) transparent transparent;
  z-index: 2;
}

.life__card-stamp {
  position: absolute;
  top: 6px; left: 6px;
  width: 26px; height: 26px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  display: flex; align-items: center; justify-content: center;
  box-shadow:
    inset 0 0 0 1px var(--paper-3),
    inset 0 0 0 2px var(--red),
    0 2px 4px rgba(0, 0, 0, 0.25);
  transform: rotate(-4deg);
  z-index: 3;
}

.life__card-num {
  position: absolute;
  bottom: 6px; right: 6px;
  font-family: var(--serif);
  font-size: 11px;
  font-weight: 700;
  color: var(--paper-3);
  letter-spacing: 1px;
  background: rgba(26, 26, 26, 0.55);
  padding: 2px 6px;
  border-radius: 1px;
  z-index: 3;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.life__card-body {
  padding: 8px 10px 10px;
  background: var(--paper-3);
  position: relative;
}
.life__card-body::before {
  content: '';
  position: absolute;
  top: 0; left: 10px; right: 10px;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, var(--red-2) 50%, transparent 100%);
  opacity: 0.3;
}

.life__card-title {
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.5px;
  margin-top: 6px;
}

.life__card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 6px;
}

.life__card-price {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--red);
  font-weight: 700;
}
.life__card-price-num {
  font-size: 18px;
  font-weight: 900;
  margin-left: 1px;
  letter-spacing: -0.5px;
}

.life__card-sold {
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 0.5px;
}

.life__card-old {
  font-size: 10px;
  color: var(--ink-3);
  text-decoration: line-through;
  margin-top: 3px;
  letter-spacing: 0.5px;
}

/* ============ 底部返回 ============ */
.life__back {
  display: flex;
  justify-content: center;
  margin: 28px 12px 0;
}

.life__back-btn {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 46px;
  padding: 0 28px 0 18px;
  border: none;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 4px;
  cursor: pointer;
  border-radius: 2px;
  position: relative;
  box-shadow:
    0 4px 0 var(--red-2),
    0 6px 16px rgba(139, 0, 0, 0.35),
    inset 0 0 0 1px var(--paper-3),
    inset 0 0 0 2px var(--red);
  transition: transform .15s, box-shadow .15s;
}
.life__back-btn:hover {
  transform: translateY(-1px);
  box-shadow:
    0 5px 0 var(--red-2),
    0 8px 20px rgba(139, 0, 0, 0.45),
    inset 0 0 0 1px var(--paper-3),
    inset 0 0 0 2px var(--red);
}
.life__back-btn:active {
  transform: scale(0.98);
}

.life__back-stamp {
  width: 26px; height: 26px;
  background: var(--paper-3);
  color: var(--red);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  display: flex; align-items: center; justify-content: center;
  letter-spacing: 0;
  transform: rotate(-3deg);
}

/* ============ 响应式 ============ */
@media (min-width: 900px) {
  .life__hero { margin: 32px 80px 0; height: 360px; }
  .life__promo { margin: 20px 80px 0; }
  .life__cats { margin: 24px 80px 0; }
  .life__section-title { margin: 36px 80px 20px; }
  .life__grid { padding: 0 80px; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .life__back { margin: 40px 80px 0; }
  .life__title { font-size: 64px; letter-spacing: 8px; }
  .life__sub { font-size: 18px; letter-spacing: 4px; }
  .life__stamp { width: 90px; height: 90px; font-size: 38px; }
  .life__vertical { font-size: 22px; letter-spacing: 16px; }
  .life__hero-left { left: 64px; }
  .life__vertical { right: 64px; }
  .meander { margin: 0; }
}
</style>
