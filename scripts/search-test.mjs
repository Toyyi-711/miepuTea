// 一次性搜索 UI 交互测试
// 跑法: node D:/AIAgent/pra/scripts/search-test.mjs
// 前置: npm install -g playwright && npx playwright install chromium

import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const require = createRequire(import.meta.url)
const GLOBAL_NM = 'C:/Users/LENOVO/AppData/Roaming/npm/node_modules'
const { chromium } = require(`${GLOBAL_NM}/playwright`)

const OUT = resolve(process.cwd(), './shots-search')
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch()
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: 2
})
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('[pageerror]', e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.log('[console.error]', m.text())
})

const BASE = 'http://localhost:5173'

async function shot(name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false })
  console.log(`✔ ${name}.png`)
}

// === 场景 A: 首页 + focus 搜索框 → 显示热搜词 + (历史为空) ===
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.click('.top-tab__search-input')
await page.waitForTimeout(300)
await shot('A-home-focus-hot')

// === 场景 B: 输入 "茶" → 显示 live suggestions ===
await page.fill('.top-tab__search-input', '茶')
await page.waitForTimeout(600)  // 250ms debounce + fetch
await shot('B-typing-live-suggest')

// === 场景 C: 清空 + 点击热搜词 "冰 箱" → 跳到结果页 ===
await page.fill('.top-tab__search-input', '')
await page.click('.top-tab__search-input')
await page.waitForTimeout(200)
const firstChip = page.locator('.top-tab__suggest-chip').first()
await firstChip.click()
await page.waitForTimeout(800)
await shot('C-after-hot-submit')

// === 场景 D: 跳到零结果页 ===
await page.goto(`${BASE}/#/search?q=zzzqqqxxx&category=all`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await shot('D-zero-results')

// === 场景 E: 跳到分类筛选页 (北欧 + jingxuan) ===
await page.goto(`${BASE}/#/search?q=%E5%8C%97%E6%AC%A7&category=jingxuan`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await shot('E-category-filter')

// === 场景 F: 首页再次 focus,验证历史 ===
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.click('.top-tab__search-input')
await page.waitForTimeout(300)
await shot('F-history-recall')

// === 场景 G: 响应式 375 ===
await ctx.close()
const mctx = await browser.newContext({
  viewport: { width: 375, height: 800 },
  deviceScaleFactor: 2
})
const mp = await mctx.newPage()
await mp.goto(`${BASE}/#/search?q=%E5%8C%97%E6%AC%A7&category=all`, { waitUntil: 'networkidle' })
await mp.waitForTimeout(800)
await mp.screenshot({ path: `${OUT}/G-mobile.png`, fullPage: false })
console.log('✔ G-mobile.png')

await browser.close()
console.log('✔ 全部场景截图完成 →', OUT)