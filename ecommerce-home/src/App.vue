<script setup>
import TopTab from './components/TopTab.vue'
import FooterLinks from './components/FooterLinks.vue'

const footerBrand = {
  logo: '咩 噗 茶',
  slogan: '好 喝 到 咩 噗  ·  现 做 现 送\n源 头 直 采  ·  手 作 温 度',
  phone: '400-888-8888',
  hours: '7×24h  人 工 客 服'
}

const footerGroups = [
  {
    emoji: '🏠',
    title: '关 于 咩 噗',
    items: [
      { label: '品 牌 故 事', href: '#' },
      { label: '门 店 地 址', href: '#' },
      { label: '加 盟 合 作', href: '#' }
    ]
  },
  {
    emoji: '🛒',
    title: '购 物 服 务',
    items: [
      { label: '在 线 点 单', href: '#' },
      { label: '外 卖 配 送', href: '#' },
      { label: '会 员 中 心', href: '#' },
      { label: '我 的 订 单', to: '/orders' },
      { label: '优 惠 券', href: '#' }
    ]
  },
  {
    emoji: '💬',
    title: '帮 助 与 支 持',
    items: [
      { label: '客 服 中 心', href: '#' },
      { label: '帮 助 中 心', href: '#' },
      { label: '意 见 反 馈', href: '#' }
    ]
  },
  {
    emoji: '📋',
    title: '法 律 条 款',
    items: [
      { label: '用 户 协 议', href: '#' },
      { label: '隐 私 政 策', href: '#' }
    ]
  }
]
</script>

<template>
  <div class="meander"></div>
  <TopTab />
  <router-view v-slot="{ Component }">
    <transition name="page" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
  <FooterLinks :brand="footerBrand" :groups="footerGroups" />
  <div class="meander"></div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
