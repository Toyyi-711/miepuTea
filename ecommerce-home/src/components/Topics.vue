<script setup>
defineProps({
  topics: { type: Array, required: true }
})
</script>

<template>
  <section class="topics">
    <!-- 头部 -->
    <header class="topics__header">
      <div class="topics__title">
        <span class="topics__bar"></span>
        <span class="topics__title-zh">主 题 专 区</span>
        <span class="topics__title-en">TOPICS</span>
      </div>
      <a class="topics__more" href="#">
        <span>查 看 更 多</span>
        <span class="topics__more-arrow">→</span>
      </a>
    </header>

    <!-- 网格 -->
    <div class="topics__grid">
      <div
        v-for="(t, i) in topics"
        :key="t.title"
        class="topics__item"
      >
        <div class="topics__cover">
          <img :src="t.img" :alt="t.title" loading="lazy" />
          <span class="topics__num">{{ t.num || String(i + 1).padStart(2, '0') }}</span>
          <span class="topics__stamp">{{ t.stamp || t.icon }}</span>
          <div class="topics__shade"></div>
        </div>
        <div class="topics__body">
          <div class="topics__name">{{ t.title }}</div>
          <div class="topics__desc">{{ t.desc }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.topics {
  margin: 64px 80px 0;
}

/* ============ 头部 ============ */
.topics__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
  padding: 0 2px;
}
.topics__title {
  display: flex;
  align-items: center;
  gap: 18px;
}
.topics__bar {
  width: 6px; height: 28px;
  background: var(--red);
}
.topics__title-zh {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 28px;
  color: var(--ink);
  letter-spacing: 8px;
}
.topics__title-en {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 13px;
  color: var(--red);
  letter-spacing: 4px;
  border: 1px solid var(--red);
  padding: 3px 10px;
}
.topics__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink-3);
  letter-spacing: 3px;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s;
}
.topics__more:hover { color: var(--red); }
.topics__more-arrow { color: var(--red); }

/* ============ 网格 ============ */
.topics__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px 20px;
}
.topics__item {
  background: var(--paper-3);
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.08);
  position: relative;
}
.topics__item:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(139, 0, 0, 0.18);
}

/* ============ 封面 ============ */
.topics__cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #e8dcc0;
  overflow: hidden;
}
.topics__cover img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(0.3) sepia(0.1) contrast(1.05) brightness(0.95);
  transition: transform 0.4s ease, filter 0.4s ease;
}
.topics__item:hover .topics__cover img {
  transform: scale(1.06);
  filter: grayscale(0.15) sepia(0.05) contrast(1.1) brightness(1);
}
.topics__shade {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(26, 26, 26, 0.18) 0%, transparent 30%, transparent 70%, rgba(26, 26, 26, 0.22) 100%);
  pointer-events: none;
}

.topics__num {
  position: absolute;
  top: 12px; left: 12px;
  font-family: var(--serif);
  font-weight: 900;
  font-size: 14px;
  color: var(--paper-3);
  background: rgba(139, 0, 0, 0.85);
  padding: 3px 9px;
  letter-spacing: 1px;
  z-index: 2;
}

.topics__stamp {
  position: absolute;
  bottom: 64px; right: 12px;
  width: 44px; height: 44px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 18px;
  display: flex; align-items: center; justify-content: center;
  transform: rotate(6deg);
  box-shadow:
    inset 0 0 0 1.5px var(--paper-3),
    0 2px 6px rgba(0, 0, 0, 0.3);
  z-index: 2;
}

/* ============ 文字 ============ */
.topics__body {
  padding: 16px 18px 18px;
  border-top: 1px solid rgba(139, 0, 0, 0.12);
}
.topics__name {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 18px;
  color: var(--ink);
  letter-spacing: 4px;
  margin-bottom: 4px;
}
.topics__desc {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink-3);
  letter-spacing: 2px;
}

@media (max-width: 900px) {
  .topics { margin: 24px 12px 0; }
  .topics__header { margin-bottom: 14px; }
  .topics__bar { width: 4px; height: 20px; }
  .topics__title-zh { font-size: 18px; letter-spacing: 4px; }
  .topics__title-en { font-size: 11px; padding: 2px 7px; letter-spacing: 2px; }
  .topics__title { gap: 10px; }
  .topics__more { font-size: 12px; letter-spacing: 1px; }
  .topics__grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .topics__num { font-size: 12px; padding: 2px 7px; top: 8px; left: 8px; }
  .topics__stamp { width: 32px; height: 32px; font-size: 14px; bottom: 48px; right: 8px; }
  .topics__body { padding: 10px 10px 12px; }
  .topics__name { font-size: 14px; letter-spacing: 2px; }
  .topics__desc { font-size: 11px; letter-spacing: 0; }
}
</style>
