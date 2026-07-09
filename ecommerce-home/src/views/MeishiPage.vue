<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const chineseNum = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖', '拾']
const cuisineSubMap = { chuan: '麻辣', yue: '清鲜', lu: '咸鲜', su: '甜糯' }

const cuisines = ref([{ key: 'all', label: '全', sub: '部' }])
const activeCuisine = ref('all')

const dishes = ref([])
const loading = ref(true)
const error = ref('')

function formatPrice(n) {
  if (typeof n !== 'number') return n
  return '¥' + n.toLocaleString('zh-CN')
}

async function loadCuisines() {
  try {
    const res = await fetch('/api/categories/meishi/sub')
    const json = await res.json()
    if (json.code !== 0) throw new Error(json.message)
    cuisines.value = [
      { key: 'all', label: '全', sub: '部' },
      ...json.data.map(c => ({ key: c.code, label: c.name, sub: cuisineSubMap[c.code] || '' })),
    ]
  } catch (e) {
    error.value = '菜系加载失败: ' + e.message
  }
}

async function loadDishes() {
  try {
    const res = await fetch('/api/products?category=meishi&pageSize=100')
    const json = await res.json()
    if (json.code !== 0) throw new Error(json.message)
    dishes.value = json.data.list
  } catch (e) {
    error.value = '菜品加载失败: ' + e.message
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCuisines()
  loadDishes()
})

const visibleDishes = computed(() =>
  activeCuisine.value === 'all'
    ? dishes.value
    : dishes.value.filter(d => d.sub === activeCuisine.value)
)

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}
function goHome() {
  router.push('/')
}
</script>

<template>
  <section class="ms">
    <!-- ============ 英雄区 ============ -->
    <header class="ms__hero">
      <!-- 顶部回字纹 -->
      <div class="ms__meander ms__meander--top"></div>

      <div class="ms__hero-inner">
        <!-- 左侧大印章 -->
        <div class="ms__stamp">
          <span class="ms__stamp-text">美<br/>馔</span>
          <span class="ms__stamp-border"></span>
        </div>

        <!-- 右侧文字 -->
        <div class="ms__hero-text">
          <div class="ms__hero-cn">中华美馔</div>
          <div class="ms__hero-en">CHINESE · CUISINE</div>
          <div class="ms__hero-divider"></div>
          <div class="ms__hero-quote">千年食韵 · 一味知秋</div>
        </div>
      </div>

      <!-- 底部回字纹 -->
      <div class="ms__meander ms__meander--bot"></div>
    </header>

    <!-- ============ 菜系分类 ============ -->
    <nav class="ms__cuisines">
      <div
        v-for="c in cuisines"
        :key="c.key"
        class="ms__cuisine"
        :class="{ 'is-active': activeCuisine === c.key }"
        @click="activeCuisine = c.key"
      >
        <span class="ms__cuisine-label">{{ c.label }}</span>
        <span class="ms__cuisine-sub">{{ c.sub }}</span>
        <span v-if="activeCuisine === c.key" class="ms__cuisine-marker">·</span>
      </div>
    </nav>

    <!-- ============ 菜品网格 ============ -->
    <div class="ms__grid">
      <article
        v-for="(d, i) in visibleDishes"
        :key="d.id"
        class="ms__card"
        @click="$router.push('/product/' + d.id)"
      >
        <div class="ms__cover">
          <img :src="d.img" :alt="d.name" loading="lazy" />
          <div class="ms__shade"></div>
          <span class="ms__num">{{ chineseNum[i] }}</span>
          <span class="ms__card-stamp">{{ d.tag }}</span>
        </div>
        <div class="ms__body">
          <div class="ms__name">{{ d.name }}</div>
          <div class="ms__pinyin">{{ d.pinyin }}</div>
          <div class="ms__divider"></div>
          <div class="ms__desc">{{ d.summary }}</div>
          <div class="ms__bottom">
            <span class="ms__price">{{ formatPrice(d.price) }}</span>
            <span class="ms__dot">·</span>
            <span class="ms__seals">古法手作</span>
          </div>
        </div>
      </article>
    </div>

    <!-- ============ 落款印章 ============ -->
    <div class="ms__footer">
      <button class="ms__back" @click="goBack">
        <span class="ms__back-arrow">←</span>
        <span>返回</span>
      </button>
      <div class="ms__seal">
        <span>珍</span>
        <span>馐</span>
      </div>
      <button class="ms__home" @click="goHome">
        <span>回首页</span>
        <span class="ms__home-arrow">→</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.ms {
  padding: 24px 0 40px;
}

/* ============ 英雄区 ============ */
.ms__hero {
  margin: 16px 0 0;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.18);
  position: relative;
}

.ms__meander {
  height: 14px;
  background:
    repeating-linear-gradient(90deg,
      var(--red) 0, var(--red) 6px,
      var(--paper-2) 6px, var(--paper-2) 8px,
      var(--red) 8px, var(--red) 10px,
      var(--paper-2) 10px, var(--paper-2) 18px);
  border-top: 1.5px solid var(--red-2);
  border-bottom: 1.5px solid var(--red-2);
}
.ms__meander--top    { border-bottom: none; }
.ms__meander--bot    { border-top: none; }

.ms__hero-inner {
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 26px 24px;
}

/* 印章 */
.ms__stamp {
  position: relative;
  width: 78px;
  height: 78px;
  flex-shrink: 0;
  background: var(--red);
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-4deg);
  box-shadow:
    inset 0 0 0 2.5px var(--paper-3),
    inset 0 0 0 4px var(--red),
    0 4px 10px rgba(139, 0, 0, 0.35);
}
.ms__stamp::before {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid rgba(250, 243, 224, 0.4);
}
.ms__stamp-text {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 28px;
  color: var(--paper-3);
  letter-spacing: 0;
  line-height: 1;
  text-align: center;
  position: relative;
  z-index: 2;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.2);
}
.ms__stamp-border { display: none; }

.ms__hero-text {
  flex: 1;
  min-width: 0;
}

.ms__hero-cn {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 32px;
  color: var(--ink);
  letter-spacing: 6px;
  line-height: 1.1;
}

.ms__hero-en {
  margin-top: 6px;
  font-family: var(--serif);
  font-size: 11px;
  color: var(--red);
  letter-spacing: 4px;
  padding: 2px 8px;
  border: 1px solid var(--red);
  display: inline-block;
}

.ms__hero-divider {
  margin: 12px 0 10px;
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, var(--red) 0%, transparent 100%);
}

.ms__hero-quote {
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink-2);
  letter-spacing: 4px;
  font-style: italic;
}

/* ============ 菜系分类 ============ */
.ms__cuisines {
  display: flex;
  gap: 4px;
  padding: 24px 4px 16px;
  overflow-x: auto;
  scrollbar-width: none;
}
.ms__cuisines::-webkit-scrollbar { display: none; }

.ms__cuisine {
  position: relative;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 18px 8px;
  background: var(--paper-3);
  border: 1px solid rgba(139, 0, 0, 0.15);
  border-radius: 2px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 64px;
}

.ms__cuisine:hover {
  background: #fff;
  border-color: var(--red);
  transform: translateY(-1px);
}

.ms__cuisine-label {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 20px;
  color: var(--ink);
  letter-spacing: 2px;
  line-height: 1;
}

.ms__cuisine-sub {
  font-family: var(--serif);
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 1px;
  line-height: 1;
  margin-top: 4px;
}

.ms__cuisine-marker {
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 24px;
  color: var(--red);
  line-height: 0;
}

.ms__cuisine.is-active {
  background: var(--red);
  border-color: var(--red-2);
  box-shadow: 0 4px 10px rgba(139, 0, 0, 0.25);
}
.ms__cuisine.is-active .ms__cuisine-label { color: var(--paper-3); }
.ms__cuisine.is-active .ms__cuisine-sub   { color: rgba(250, 243, 224, 0.8); }

/* ============ 菜品网格 ============ */
.ms__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px 16px;
  padding: 8px 16px 0;
}

.ms__card {
  background: var(--paper-3);
  border-radius: 2px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.08);
  position: relative;
}

.ms__card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 22px rgba(139, 0, 0, 0.18);
}

/* 封面 */
.ms__cover {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #e8dcc0;
  overflow: hidden;
}
.ms__cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(0.35) sepia(0.12) contrast(1.05) brightness(0.92);
  transition: transform 0.4s ease, filter 0.4s ease;
}
.ms__card:hover .ms__cover img {
  transform: scale(1.06);
  filter: grayscale(0.15) sepia(0.05) contrast(1.1) brightness(1);
}
.ms__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(26, 26, 26, 0.18) 0%, transparent 30%, transparent 70%, rgba(26, 26, 26, 0.25) 100%);
  pointer-events: none;
}

.ms__num {
  position: absolute;
  top: 10px; left: 10px;
  font-family: var(--serif);
  font-weight: 900;
  font-size: 16px;
  color: var(--paper-3);
  background: rgba(139, 0, 0, 0.85);
  padding: 3px 8px;
  letter-spacing: 1px;
  z-index: 2;
}

.ms__card-stamp {
  position: absolute;
  bottom: 60px; right: 10px;
  width: 40px; height: 40px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(6deg);
  box-shadow:
    inset 0 0 0 1.5px var(--paper-3),
    0 2px 6px rgba(0, 0, 0, 0.3);
  z-index: 2;
  letter-spacing: 1px;
}

/* 文字 */
.ms__body {
  padding: 14px 14px 14px;
  border-top: 1px solid rgba(139, 0, 0, 0.12);
}

.ms__name {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 17px;
  color: var(--ink);
  letter-spacing: 3px;
  margin-bottom: 3px;
}

.ms__pinyin {
  font-family: var(--serif);
  font-size: 10px;
  color: var(--red);
  letter-spacing: 1.5px;
  margin-bottom: 8px;
  opacity: 0.7;
}

.ms__divider {
  width: 24px;
  height: 1px;
  background: var(--red);
  margin: 6px 0 8px;
  opacity: 0.5;
}

.ms__desc {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 1.5px;
  line-height: 1.6;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ms__bottom {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px dashed rgba(139, 0, 0, 0.15);
}

.ms__price {
  font-family: var(--serif);
  font-weight: 800;
  font-size: 18px;
  color: var(--red);
  letter-spacing: 1px;
}

.ms__dot {
  color: var(--gold);
  font-size: 10px;
}

.ms__seals {
  font-family: var(--serif);
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 1.5px;
}

/* ============ 落款 ============ */
.ms__footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  margin: 36px 16px 0;
  padding: 22px 16px;
  background: var(--paper-3);
  border-top: 1.5px solid var(--red-2);
  border-bottom: 1.5px solid var(--red-2);
  position: relative;
}

.ms__footer::before,
.ms__footer::after {
  content: '';
  position: absolute;
  left: 16px; right: 16px;
  height: 4px;
  background:
    repeating-linear-gradient(90deg,
      var(--red) 0, var(--red) 4px,
      var(--paper-2) 4px, var(--paper-2) 6px);
}
.ms__footer::before { top: 4px; }
.ms__footer::after  { bottom: 4px; }

.ms__back, .ms__home {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  background: var(--paper-3);
  border: 1px solid var(--red);
  color: var(--red);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
}

.ms__back:hover, .ms__home:hover {
  background: var(--red);
  color: var(--paper-3);
}

.ms__back-arrow, .ms__home-arrow {
  font-size: 14px;
  line-height: 1;
}

/* 中间落款印章 */
.ms__seal {
  width: 56px;
  height: 56px;
  background: var(--red);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: var(--serif);
  font-weight: 900;
  font-size: 18px;
  color: var(--paper-3);
  letter-spacing: 0;
  line-height: 1.05;
  transform: rotate(-3deg);
  box-shadow:
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 3px var(--red),
    0 3px 8px rgba(139, 0, 0, 0.3);
  position: relative;
}
.ms__seal::before {
  content: '';
  position: absolute;
  inset: 3px;
  border: 1px solid rgba(250, 243, 224, 0.35);
}

/* ============ 移动端响应 ============ */
@media (max-width: 900px) {
  .ms__hero-inner { padding: 18px 16px; gap: 14px; }
  .ms__stamp { width: 60px; height: 60px; }
  .ms__stamp-text { font-size: 22px; }
  .ms__hero-cn { font-size: 24px; letter-spacing: 4px; }
  .ms__hero-en { font-size: 10px; letter-spacing: 3px; }
  .ms__hero-quote { font-size: 12px; letter-spacing: 2px; }
  .ms__hero-divider { margin: 8px 0 6px; }

  .ms__cuisines { padding: 16px 4px 12px; }
  .ms__cuisine { padding: 8px 12px 6px; min-width: 56px; }
  .ms__cuisine-label { font-size: 16px; }
  .ms__cuisine-sub { font-size: 9px; }

  .ms__grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 14px 10px;
    padding: 4px 10px 0;
  }
  .ms__name { font-size: 15px; letter-spacing: 2px; }
  .ms__pinyin { font-size: 9px; }
  .ms__desc { font-size: 11px; }
  .ms__price { font-size: 16px; }
  .ms__body { padding: 10px 10px 12px; }
  .ms__num { font-size: 14px; top: 8px; left: 8px; }
  .ms__card-stamp { width: 32px; height: 32px; font-size: 11px; bottom: 50px; right: 8px; }

  .ms__footer { margin: 24px 12px 0; padding: 16px 12px; gap: 16px; }
  .ms__back, .ms__home { font-size: 12px; padding: 6px 12px; letter-spacing: 2px; }
  .ms__seal { width: 44px; height: 44px; font-size: 14px; }
}

@media (max-width: 480px) {
  .ms__grid {
    grid-template-columns: 1fr;
  }
}
</style>
