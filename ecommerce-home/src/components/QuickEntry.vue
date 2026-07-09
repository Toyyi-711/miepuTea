<script setup>
defineProps({
  items: { type: Array, required: true }
})
</script>

<template>
  <section class="quick-entry">
    <div
      v-for="(item, i) in items"
      :key="item.label"
      class="quick-entry__item"
      :class="{ 'is-first': i === 0 }"
    >
      <div class="quick-entry__icon-wrap">
        <div class="quick-entry__icon">{{ item.icon }}</div>
        <span v-if="item.badge" class="quick-entry__badge">{{ item.badge }}</span>
      </div>
      <div class="quick-entry__text">
        <div class="quick-entry__label">{{ item.label }}</div>
        <div v-if="item.desc" class="quick-entry__desc">{{ item.desc }}</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.quick-entry {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin: 56px 80px 0;
  padding: 36px 24px 32px;
  background: var(--paper-3);
  border-radius: 4px;
  box-shadow: 0 2px 0 rgba(139, 0, 0, 0.06);
  position: relative;
}
.quick-entry::before, .quick-entry::after {
  content: '';
  position: absolute;
  width: 18px; height: 18px;
  border: 2px solid var(--red);
}
.quick-entry::before { top: 8px; left: 8px; border-right: none; border-bottom: none; }
.quick-entry::after  { bottom: 8px; right: 8px; border-left: none; border-top: none; }

.quick-entry__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 8px 0;
  cursor: pointer;
}
.quick-entry__item + .quick-entry__item::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 1px; height: 56px;
  background: linear-gradient(180deg, transparent 0%, rgba(139, 0, 0, 0.25) 50%, transparent 100%);
}
.quick-entry__icon-wrap {
  position: relative;
  width: 72px; height: 72px;
}
.quick-entry__icon {
  width: 72px; height: 72px;
  background: var(--red);
  color: var(--paper-3);
  display: flex; align-items: center; justify-content: center;
  font-size: 32px;
  line-height: 1;
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 4px var(--red),
    0 4px 12px rgba(139, 0, 0, 0.25);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.quick-entry__item:hover .quick-entry__icon {
  background: var(--red-2);
  transform: translateY(-2px);
  box-shadow:
    inset 0 0 0 2px var(--paper-3),
    inset 0 0 0 4px var(--red-2),
    0 8px 18px rgba(139, 0, 0, 0.4);
}
.quick-entry__item:active .quick-entry__icon {
  transform: scale(0.94);
}
.quick-entry__badge {
  position: absolute;
  top: -6px; right: -8px;
  min-width: 28px; height: 20px;
  background: var(--gold);
  color: var(--ink);
  font-family: var(--serif);
  font-weight: 900;
  font-size: 11px;
  border-radius: 10px;
  line-height: 20px;
  padding: 0 7px;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  z-index: 2;
}

.quick-entry__text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.quick-entry__label {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 16px;
  color: var(--ink);
  letter-spacing: 3px;
  transition: color 0.2s;
}
.quick-entry__item:hover .quick-entry__label {
  color: var(--red);
}
.quick-entry__desc {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 2px;
}

@media (max-width: 900px) {
  .quick-entry { margin: 24px 12px 0; padding: 20px 8px 18px; }
  .quick-entry::before, .quick-entry::after { width: 12px; height: 12px; border-width: 1.5px; }
  .quick-entry::before { top: 6px; left: 6px; }
  .quick-entry::after  { bottom: 6px; right: 6px; }
  .quick-entry__item { gap: 8px; }
  .quick-entry__icon, .quick-entry__icon-wrap { width: 48px; height: 48px; }
  .quick-entry__icon { font-size: 22px; box-shadow: inset 0 0 0 1.5px var(--paper-3), inset 0 0 0 3px var(--red), 0 2px 6px rgba(139, 0, 0, 0.2); }
  .quick-entry__label { font-size: 13px; letter-spacing: 1px; }
  .quick-entry__desc { font-size: 10px; letter-spacing: 0; }
  .quick-entry__item + .quick-entry__item::before { height: 36px; }
  .quick-entry__badge { font-size: 10px; min-width: 22px; height: 16px; line-height: 16px; padding: 0 5px; top: -3px; right: -5px; }
}
</style>
