<script setup>
defineProps({
  items: { type: Array, required: true }
})
</script>

<template>
  <section class="promise">
    <div
      v-for="item in items"
      :key="item.title"
      class="promise__item"
    >
      <div class="promise__icon">{{ item.icon }}</div>
      <div class="promise__text">
        <div class="promise__title">{{ item.title }}</div>
        <div class="promise__sub">{{ item.sub }}</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.promise {
  margin: 64px 80px 0;
  padding: 36px 24px;
  background: var(--paper-2);
  border-top: 1px solid rgba(139, 0, 0, 0.2);
  border-bottom: 1px solid rgba(139, 0, 0, 0.2);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}
.promise__item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}
.promise__item + .promise__item {
  border-left: 1px solid rgba(139, 0, 0, 0.2);
}
.promise__icon {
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
  flex-shrink: 0;
}
.promise__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.promise__title {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 18px;
  color: var(--ink);
  letter-spacing: 4px;
}
.promise__sub {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 2px;
}

@media (max-width: 900px) {
  .promise { margin: 24px 12px 0; padding: 18px 8px; }
  .promise__item { gap: 10px; flex-direction: column; text-align: center; }
  .promise__item + .promise__item { border-left: none; padding-left: 0; }
  .promise__icon { width: 40px; height: 40px; font-size: 18px; }
  .promise__title { font-size: 14px; letter-spacing: 2px; }
  .promise__sub { font-size: 10px; letter-spacing: 0; }
}
</style>
