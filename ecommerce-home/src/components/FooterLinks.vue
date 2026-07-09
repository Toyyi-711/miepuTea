<script setup>
defineProps({
  brand: { type: Object, required: true },
  groups: { type: Array, required: true }
})
</script>

<template>
  <footer class="footer">
    <div class="footer__brand">
      <div class="footer__brand-info">
        <div class="footer__logo">{{ brand.logo }}</div>
        <p class="footer__slogan">{{ brand.slogan }}</p>
      </div>
      <div class="footer__contact">
        <div class="footer__contact-label">客 服 热 线</div>
        <div class="footer__phone">{{ brand.phone }}</div>
        <div class="footer__hours">{{ brand.hours }}</div>
      </div>
    </div>

    <div class="footer__divider"></div>

    <div class="footer__columns">
      <div v-for="g in groups" :key="g.title" class="footer__col">
        <h4 class="footer__col-title">
          <span class="footer__col-emoji">{{ g.emoji }}</span>
          {{ g.title }}
        </h4>
        <ul class="footer__list">
          <li v-for="item in g.items" :key="item.label">
            <router-link v-if="item.to" :to="item.to" class="footer__link">{{ item.label }}</router-link>
            <a v-else :href="item.href" class="footer__link">{{ item.label }}</a>
          </li>
        </ul>
      </div>
    </div>

    <div class="footer__bottom">
      <div class="footer__copy">© 2026 咩 噗 茶  ·  沪 ICP  备 00000000 号</div>
      <div class="footer__legal">
        <a href="#">用 户 协 议</a>
        <span class="footer__sep">·</span>
        <a href="#">隐 私 政 策</a>
        <span class="footer__sep">·</span>
        <a href="#">儿 童 信 息 保 护</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--ink);
  color: var(--paper-2);
  margin-top: 56px;
  padding: 56px 80px 32px;
}

.footer__brand {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 40px;
  padding-bottom: 36px;
  border-bottom: 1px solid rgba(242, 232, 213, 0.18);
}
.footer__brand-info { min-width: 0; }
.footer__logo {
  font-family: var(--serif);
  font-weight: 900;
  font-size: 26px;
  color: var(--paper-3);
  letter-spacing: 6px;
  margin-bottom: 12px;
}
.footer__slogan {
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(242, 232, 213, 0.6);
  line-height: 1.8;
}
.footer__contact { text-align: right; }
.footer__contact-label {
  font-family: var(--serif);
  font-size: 12px;
  color: rgba(242, 232, 213, 0.5);
  letter-spacing: 3px;
  margin-bottom: 6px;
}
.footer__phone {
  font-family: var(--serif);
  font-weight: 700;
  font-size: 26px;
  color: var(--gold-2);
  letter-spacing: 4px;
  line-height: 1.2;
}
.footer__hours {
  font-family: var(--serif);
  font-size: 12px;
  color: rgba(242, 232, 213, 0.5);
  letter-spacing: 2px;
  margin-top: 4px;
}

.footer__divider {
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(184, 134, 11, 0.5) 50%, transparent 100%);
  margin: 36px 0 28px;
}

.footer__columns {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
  margin-bottom: 36px;
}
.footer__col-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--serif);
  font-weight: 700;
  font-size: 14px;
  color: var(--paper-3);
  letter-spacing: 4px;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(184, 134, 11, 0.4);
}
.footer__col-emoji { font-size: 14px; }
.footer__list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.footer__link {
  font-family: var(--serif);
  font-size: 12px;
  color: rgba(242, 232, 213, 0.7);
  text-decoration: none;
  letter-spacing: 2px;
  transition: color 0.15s;
}
.footer__link:hover { color: var(--gold-2); }
.footer__link.router-link-active { color: var(--red-soft); }

.footer__bottom {
  padding-top: 24px;
  border-top: 1px solid rgba(242, 232, 213, 0.12);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.footer__copy,
.footer__legal {
  font-family: var(--serif);
  font-size: 11px;
  color: rgba(242, 232, 213, 0.5);
  letter-spacing: 2px;
}
.footer__legal a {
  color: rgba(242, 232, 213, 0.5);
  text-decoration: none;
  transition: color 0.15s;
}
.footer__legal a:hover { color: var(--gold-2); }
.footer__sep { margin: 0 8px; color: rgba(242, 232, 213, 0.25); }

@media (max-width: 900px) {
  .footer { padding: 24px 16px 16px; margin-top: 24px; }
  .footer__brand { grid-template-columns: 1fr; gap: 16px; padding-bottom: 20px; }
  .footer__logo { font-size: 20px; letter-spacing: 3px; margin-bottom: 8px; }
  .footer__slogan { font-size: 11px; letter-spacing: 1px; line-height: 1.7; white-space: pre-line; }
  .footer__contact { text-align: left; }
  .footer__phone { font-size: 20px; letter-spacing: 2px; }
  .footer__divider { margin: 20px 0 16px; }
  .footer__columns { grid-template-columns: repeat(2, 1fr); gap: 20px 16px; margin-bottom: 20px; }
  .footer__col-title { font-size: 13px; letter-spacing: 2px; margin-bottom: 10px; padding-bottom: 6px; }
  .footer__link { font-size: 11px; letter-spacing: 1px; }
  .footer__bottom { padding-top: 16px; flex-direction: column; text-align: center; gap: 4px; }
  .footer__copy, .footer__legal { font-size: 10px; letter-spacing: 1px; }
  .footer__sep { margin: 0 5px; }
}
</style>
