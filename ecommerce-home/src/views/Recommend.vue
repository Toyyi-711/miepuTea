<script setup>
import { ref } from 'vue'
import Banner from '../components/Banner.vue'
import QuickEntry from '../components/QuickEntry.vue'
import Topics from '../components/Topics.vue'
import Promise from '../components/Promise.vue'

const banners = [
  { image: 'https://picsum.photos/seed/shandian-new/1440/400',    title: '🔥 新品首发' },
  { image: 'https://picsum.photos/seed/shandian-brand/1440/400',  title: '👑 品牌特卖' },
  { image: 'https://picsum.photos/seed/shandian-import/1440/400', title: '🌏 进口好物' },
  { image: 'https://picsum.photos/seed/shandian-life/1440/400',   title: '🏡 品质生活' },
  { image: 'https://picsum.photos/seed/shandian-flash/1440/400',  title: '⚡ 限时秒杀' }
]
const activeBanner = ref(0)

const quickEntries = [
  { icon: '📜', label: '每日签到', desc: '连签七日礼' },
  { icon: '⚡', label: '限时秒杀', desc: '午时开抢',  badge: 'HOT' },
  { icon: '券', label: '优惠券',   desc: '可领五张',  badge: '5' },
  { icon: '👑', label: '会员中心', desc: '尊享专属价' },
  { icon: '📍', label: '附近门店', desc: '三公里内' }
]

const topics = [
  { icon: '🆕', stamp: '新', num: '壹', title: '新品首发', desc: '本周上新 24 款', img: 'https://picsum.photos/seed/shandian-t1/420/420' },
  { icon: '👑', stamp: '惠', num: '贰', title: '品牌特卖', desc: '低至三折起',     img: 'https://picsum.photos/seed/shandian-t2/420/420' },
  { icon: '🌏', stamp: '洋', num: '叁', title: '进口好物', desc: '海外直采',         img: 'https://picsum.photos/seed/shandian-t3/420/420' },
  { icon: '🏡', stamp: '雅', num: '肆', title: '品质生活', desc: '精选好物',         img: 'https://picsum.photos/seed/shandian-t4/420/420' },
  { icon: '👗', stamp: '潮', num: '伍', title: '穿搭指南', desc: '潮人必备',         img: 'https://picsum.photos/seed/shandian-t5/420/420' },
  { icon: '💄', stamp: '韵', num: '陆', title: '美妆教程', desc: '达人分享',         img: 'https://picsum.photos/seed/shandian-t6/420/420' },
  { icon: '📱', stamp: '数', num: '柒', title: '数码评测', desc: '硬核测评',         img: 'https://picsum.photos/seed/shandian-t7/420/420' },
  { icon: '🛋️', stamp: '居', num: '捌', title: '家居灵感', desc: '空间美学',         img: 'https://picsum.photos/seed/shandian-t8/420/420' }
]

const promises = [
  { icon: '选', title: '严 选 好 茶', sub: '百 分 之 五 入 选 率' },
  { icon: '送', title: '全 国 包 邮', sub: '满 三 十 元 即 享' },
  { icon: '退', title: '七 天 无 忧', sub: '不 满 意 全 额 退' }
]
</script>

<template>
  <div>
    <Banner v-model:active="activeBanner" :banners="banners" />
    <QuickEntry :items="quickEntries" />
    <Topics :topics="topics" />
    <Promise :items="promises" />
  </div>
</template>
