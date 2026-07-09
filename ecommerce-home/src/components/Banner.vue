<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  banners: { type: Array, required: true },
  active: { type: Number, required: true }
})
const emit = defineEmits(['update:active'])
const router = useRouter()

const paused = ref(false)
let timer = null

const start = () => {
  stop()
  timer = setInterval(() => {
    if (paused.value || props.banners.length <= 1) return
    emit('update:active', (props.active + 1) % props.banners.length)
  }, 3000)
}
const stop = () => { if (timer) { clearInterval(timer); timer = null } }

onMounted(start)
onBeforeUnmount(stop)

function goFeatured() {
  router.push('/jingxuan')
}
</script>

<template>
  <section
    class="banner"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <!-- 轮播图底层 -->
    <div class="banner__track" :style="{ transform: `translateX(-${active * 100}%)` }">
      <a
        v-for="(b, i) in banners"
        :key="i"
        class="banner__slide"
        :href="b.link || '#'"
        @click.prevent
      >
        <img :src="b.image" :alt="b.alt || `banner-${i + 1}`" loading="lazy" />
      </a>
    </div>

    <!-- 水墨山轮廓 (3 层) -->
    <svg class="banner__mountain" viewBox="0 0 1440 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bm1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a1a1a" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#1a1a1a" stop-opacity="0.05"/>
        </linearGradient>
        <linearGradient id="bm2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0e0e0e" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#0e0e0e" stop-opacity="0.08"/>
        </linearGradient>
        <linearGradient id="bm3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#000" stop-opacity="0.78"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0.18"/>
        </linearGradient>
      </defs>
      <path d="M0,200 L120,140 L220,180 L340,110 L460,160 L600,90 L740,150 L880,100 L1020,170 L1160,120 L1300,180 L1440,140 L1440,300 L0,300 Z" fill="url(#bm1)"/>
      <path d="M0,260 L100,200 L240,250 L380,180 L520,240 L680,170 L820,230 L980,190 L1140,250 L1300,210 L1440,260 L1440,300 L0,300 Z" fill="url(#bm2)"/>
      <path d="M0,300 L0,285 L80,260 L180,278 L300,255 L420,275 L560,250 L700,272 L860,258 L1020,278 L1180,262 L1320,280 L1440,268 L1440,300 Z" fill="url(#bm3)"/>
    </svg>

    <!-- 左侧文字: 印章 + 标题 + 按钮 -->
    <div class="banner__seal-title">
      <div class="banner__stamp">惠</div>
      <h1 class="banner__title">品 牌 特 卖</h1>
      <div class="banner__divider"></div>
      <p class="banner__sub">千 款 好 茶  ·  五 折 起</p>
      <button class="banner__cta" @click="goFeatured">立 即 选 购</button>
    </div>

    <!-- 右侧竖排 -->
    <div class="banner__vertical">茶 香 墨 韵  ·  山 水 之 间</div>

    <!-- 轮播指示点 -->
    <div class="banner__dots">
      <span
        v-for="(_, i) in banners"
        :key="i"
        class="banner__dot"
        :class="{ 'is-active': i === active }"
        @click="emit('update:active', i)"
      ></span>
    </div>
  </section>
</template>

<style scoped>
.banner {
  margin: 32px 80px 0;
  height: 360px;
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.12),
    inset 0 0 0 1px var(--red-2);
  background: #d8d2c4;
}

.banner__track {
  position: absolute; inset: 0;
  display: flex;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: transform;
  z-index: 1;
}
.banner__slide {
  flex: 0 0 100%;
  height: 100%;
  position: relative;
  display: block;
  text-decoration: none;
}
.banner__slide img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  filter: grayscale(0.85) contrast(1.05) brightness(0.95) sepia(0.1);
}

.banner::before {
  content: '';
  position: absolute; inset: 0;
  z-index: 2;
  background:
    linear-gradient(180deg, rgba(247, 240, 220, 0.18) 0%, transparent 35%, rgba(247, 240, 220, 0.12) 100%),
    linear-gradient(90deg, rgba(26, 26, 26, 0.4) 0%, rgba(26, 26, 26, 0.15) 35%, transparent 55%);
  pointer-events: none;
}

.banner__mountain {
  position: absolute;
  left: 0; right: 0; bottom: 0; height: 70%;
  z-index: 3;
  pointer-events: none;
}

.banner__seal-title {
  position: absolute;
  left: 64px; top: 50%;
  transform: translateY(-50%);
  z-index: 4;
}
.banner__stamp {
  width: 90px; height: 90px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 38px;
  display: flex; align-items: center; justify-content: center;
  letter-spacing: -2px;
  transform: rotate(-4deg);
  box-shadow:
    inset 0 0 0 3px var(--paper-3),
    inset 0 0 0 5px var(--red),
    0 4px 12px rgba(0, 0, 0, 0.3);
  margin-bottom: 24px;
}
.banner__title {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 64px;
  color: var(--paper-3);
  letter-spacing: 8px;
  line-height: 1.1;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}
.banner__divider {
  width: 80px; height: 3px;
  background: var(--gold);
  margin: 24px 0;
}
.banner__sub {
  font-family: var(--serif);
  font-size: 18px;
  color: var(--paper-3);
  letter-spacing: 4px;
  opacity: 0.9;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
  margin-bottom: 20px;
}
.banner__cta {
  display: inline-flex; align-items: center; gap: 14px;
  padding: 14px 36px;
  background: var(--red);
  color: var(--paper-3);
  font-family: var(--serif);
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 8px;
  border: none;
  cursor: pointer;
  position: relative;
  transform: rotate(-1.5deg);
  box-shadow:
    0 6px 0 var(--red-2),
    0 8px 20px rgba(0, 0, 0, 0.45),
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 3px var(--red),
    inset 0 0 0 4px var(--paper-3);
}
.banner__cta::before {
  content: '';
  width: 8px; height: 8px;
  background: var(--paper-3);
  border-radius: 50%;
}
.banner__cta::after { content: '→'; font-size: 18px; letter-spacing: 0; }
.banner__cta:hover { transform: rotate(-1.5deg) translateY(-1px); }
.banner__cta:active { transform: rotate(-1.5deg) scale(0.98); }

.banner__vertical {
  position: absolute;
  right: 64px; top: 50%;
  transform: translateY(-50%);
  writing-mode: vertical-rl;
  font-family: var(--serif);
  font-weight: 500;
  font-size: 22px;
  letter-spacing: 16px;
  color: var(--paper-3);
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
  z-index: 4;
}
.banner__vertical::before {
  content: '';
  display: block;
  width: 3px; height: 60px;
  background: var(--gold);
  margin: 0 auto 24px;
}

.banner__dots {
  position: absolute;
  bottom: 18px; left: 50%;
  transform: translateX(-50%);
  display: flex; gap: 6px;
  z-index: 5;
}
.banner__dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  cursor: pointer;
  transition: all 0.3s;
}
.banner__dot.is-active {
  background: var(--red);
  width: 18px;
  border-radius: 3px;
}

@media (max-width: 900px) {
  .banner { margin: 16px 12px 0; height: 220px; border-radius: 4px; }
  .banner__seal-title { left: 16px; }
  .banner__stamp { width: 48px; height: 48px; font-size: 22px; margin-bottom: 12px; }
  .banner__title { font-size: 24px; letter-spacing: 2px; }
  .banner__divider { width: 48px; height: 2px; margin: 10px 0; }
  .banner__sub { font-size: 12px; letter-spacing: 1px; margin-bottom: 10px; }
  .banner__cta { font-size: 12px; padding: 8px 16px; letter-spacing: 2px; gap: 6px; }
  .banner__cta::before { width: 5px; height: 5px; }
  .banner__cta::after { font-size: 14px; }
  .banner__vertical { display: none; }
  .banner__dots { bottom: 10px; }
}
</style>
