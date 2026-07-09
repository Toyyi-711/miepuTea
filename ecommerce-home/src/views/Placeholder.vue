<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const label = computed(() => route.meta.label || '页面')
</script>

<template>
  <section class="ph">
    <div class="ph__icon">🚧</div>
    <div class="ph__title">{{ label }} 页面建设中</div>
    <div class="ph__hint">敬请期待, 老大多多包涵</div>
  </section>
</template>

<style scoped>
.ph {
  margin: 60px 24px 0;
  padding: 48px 24px;
  text-align: center;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
}
.ph__icon {
  font-size: 56px;
  line-height: 1;
  margin-bottom: 16px;
}
.ph__title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}
.ph__hint {
  font-size: 13px;
  color: #999;
  letter-spacing: 0.5px;
}
</style>
