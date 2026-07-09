<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/')
}

const cards = [
  { stamp: '新', title: '新 品 首 发', sub: '本 周 上 新 24 款' },
  { stamp: '惠', title: '品 牌 特 卖', sub: '低 至 三 折 起' },
  { stamp: '洋', title: '进 口 好 物', sub: '海 外 直 采' },
  { stamp: '雅', title: '品 质 生 活', sub: '精 选 好 物' }
]
</script>

<template>
  <section class="featured">
    <div class="featured__hero">
      <div class="featured__seal-box">
        <div class="featured__badge">★ 精 选 好 物</div>
        <div class="featured__seal-stamp">选</div>
      </div>
      <h1 class="featured__title">精 挑 细 选  ·  只 为 给 你 最 好 的</h1>
      <div class="featured__divider"></div>
      <p class="featured__desc">编 辑 团 队 每 天 从 海 量 商 品 中 筛 出 5% 尖 货  ·  覆 盖 新 品 首 发、品 牌 特 卖、进 口 好 物、品 质 生 活 四 大 方 向。</p>
    </div>

    <div class="featured__cards">
      <div class="featured__card" v-for="c in cards" :key="c.title">
        <div class="featured__card-icon">{{ c.stamp }}</div>
        <div class="featured__card-title">{{ c.title }}</div>
        <div class="featured__card-sub">{{ c.sub }}</div>
      </div>
    </div>

    <button class="featured__btn" @click="goHome">
      <span class="featured__btn-dot"></span>
      回 到 首 页
    </button>
  </section>
</template>

<style scoped>
.featured {
  margin: 32px 80px 0;
  padding: 32px 36px 36px;
  background: var(--paper-3);
  border-radius: 4px;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}
.featured::before, .featured::after {
  content: '';
  position: absolute;
  width: 18px; height: 18px;
  border: 2px solid var(--red);
}
.featured::before { top: 10px; left: 10px; border-right: none; border-bottom: none; }
.featured::after  { bottom: 10px; right: 10px; border-left: none; border-top: none; }

/* ============ Hero ============ */
.featured__hero {
  position: relative;
  padding: 4px 0 24px;
  border-bottom: 1px dashed rgba(139, 0, 0, 0.25);
  margin-bottom: 28px;
}
.featured__seal-box {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 18px;
}
.featured__badge {
  display: inline-block;
  padding: 6px 14px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 4px;
  box-shadow: 0 3px 0 var(--red-2), inset 0 0 0 1px var(--paper-3);
}
.featured__seal-stamp {
  width: 56px; height: 56px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 26px;
  display: flex; align-items: center; justify-content: center;
  transform: rotate(-4deg);
  box-shadow:
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 3px var(--red),
    0 3px 8px rgba(139, 0, 0, 0.35);
}
.featured__title {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 36px;
  color: var(--ink);
  letter-spacing: 6px;
  line-height: 1.4;
  margin: 0 0 12px;
}
.featured__divider {
  width: 80px; height: 3px;
  background: var(--gold);
  margin: 14px 0 18px;
}
.featured__desc {
  font-family: var(--serif);
  font-size: 14px;
  color: var(--ink-3);
  line-height: 1.9;
  letter-spacing: 3px;
  margin: 0;
}

/* ============ 4 Cards ============ */
.featured__cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 32px;
}
.featured__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 22px 10px 18px;
  background: var(--paper-2);
  border-radius: 4px;
  transition: background 0.2s, transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  border: 1px solid rgba(139, 0, 0, 0.12);
}
.featured__card:hover {
  background: var(--paper-3);
  transform: translateY(-3px);
  box-shadow: 0 8px 18px rgba(139, 0, 0, 0.15);
}
.featured__card-icon {
  width: 52px; height: 52px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 22px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 4px var(--red);
  margin-bottom: 12px;
  transition: background 0.2s;
}
.featured__card:hover .featured__card-icon { background: var(--red-2); }
.featured__card-title {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 16px;
  color: var(--ink);
  letter-spacing: 4px;
  margin-bottom: 4px;
}
.featured__card-sub {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 2px;
}

/* ============ Button ============ */
.featured__btn {
  display: inline-flex; align-items: center; gap: 14px;
  padding: 14px 40px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 8px;
  border: none;
  cursor: pointer;
  position: relative;
  transform: rotate(-1deg);
  box-shadow:
    0 5px 0 var(--red-2),
    0 8px 16px rgba(0, 0, 0, 0.3),
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 3px var(--red),
    inset 0 0 0 4px var(--paper-3);
  margin: 0 auto;
  display: flex;
  justify-content: center;
  min-width: 240px;
}
.featured__btn-dot {
  width: 8px; height: 8px;
  background: var(--paper-3);
  border-radius: 50%;
}
.featured__btn:hover {
  transform: rotate(-1deg) translateY(-1px);
  box-shadow:
    0 7px 0 var(--red-2),
    0 10px 20px rgba(0, 0, 0, 0.4),
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 3px var(--red),
    inset 0 0 0 4px var(--paper-3);
}
.featured__btn:active { transform: rotate(-1deg) scale(0.98); }

@media (max-width: 900px) {
  .featured { margin: 12px; padding: 20px 16px 24px; }
  .featured__title { font-size: 22px; letter-spacing: 3px; }
  .featured__desc { font-size: 12px; letter-spacing: 1px; line-height: 1.7; }
  .featured__cards { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .featured__seal-stamp { width: 44px; height: 44px; font-size: 20px; }
  .featured__btn { font-size: 14px; padding: 12px 24px; letter-spacing: 4px; min-width: 200px; }
}
</style>
