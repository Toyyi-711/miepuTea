const db = require('./db')
const path = require('path')
const fs = require('fs')

const CATEGORIES = [
  { code: 'jingxuan', name: '精选', path: '/jingxuan', sort: 0 },
  { code: 'tuijian',  name: '推荐', path: '/',         sort: 1 },
  { code: 'jiadian',  name: '家电', path: '/jiadian',  sort: 2 },
  { code: 'shenghuo', name: '生活', path: '/shenghuo', sort: 3 },
  { code: 'meishi',   name: '美食', path: '/meishi',   sort: 4 },
]

const SUB_CATEGORIES = [
  { parent_code: 'jiadian', code: 'tv',      name: '电 视',         sort: 0 },
  { parent_code: 'jiadian', code: 'fridge',  name: '冰 箱',         sort: 1 },
  { parent_code: 'jiadian', code: 'ac',      name: '空 调',         sort: 2 },
  { parent_code: 'jiadian', code: 'washer',  name: '洗 衣 机',      sort: 3 },
  { parent_code: 'jiadian', code: 'kitchen', name: '厨 房 小 电',   sort: 4 },
  { parent_code: 'jiadian', code: 'clean',   name: '清 洁 电 器',   sort: 5 },

  { parent_code: 'meishi',  code: 'chuan',   name: '川',  sort: 0 },
  { parent_code: 'meishi',  code: 'yue',     name: '粤',  sort: 1 },
  { parent_code: 'meishi',  code: 'lu',      name: '鲁',  sort: 2 },
  { parent_code: 'meishi',  code: 'su',      name: '苏',  sort: 3 },
]

const PRODUCTS = [
  // 家电
  { cat: 'jiadian', sub: 'tv',      title: 'Mini LED 电视 65 寸',   price: 4999, original_price: 6999, tag: '爆款', sales: 1820, cover: 'https://picsum.photos/seed/appliance-tv-1/420/420' },
  { cat: 'jiadian', sub: 'fridge',  title: '双开门冰箱 518L',         price: 3299, original_price: 4299, tag: '直降', sales: 940,  cover: 'https://picsum.photos/seed/appliance-fridge-1/420/420' },
  { cat: 'jiadian', sub: 'ac',      title: '变频空调 1.5 匹',          price: 2199, original_price: 2899, tag: '节能', sales: 1580, cover: 'https://picsum.photos/seed/appliance-ac-1/420/420' },
  { cat: 'jiadian', sub: 'washer',  title: '滚筒洗衣机 10kg',         price: 2599, original_price: 3199, tag: '新品', sales: 760,  cover: 'https://picsum.photos/seed/appliance-washer-1/420/420' },
  { cat: 'jiadian', sub: 'kitchen', title: '空气炸锅 5L',              price: 299,  original_price: 499,  tag: '限时', sales: 5210, cover: 'https://picsum.photos/seed/appliance-kitchen-1/420/420' },
  { cat: 'jiadian', sub: 'clean',   title: '扫地机器人 X10',          price: 1899, original_price: 2499, tag: '智能', sales: 1280, cover: 'https://picsum.photos/seed/appliance-clean-1/420/420' },
  { cat: 'jiadian', sub: 'tv',      title: '4K 激光投影',              price: 5499, original_price: 6999, tag: '旗舰', sales: 320,  cover: 'https://picsum.photos/seed/appliance-tv-2/420/420' },
  { cat: 'jiadian', sub: 'kitchen', title: '破壁机 Y1',                  price: 699,  original_price: 999,  tag: '推荐', sales: 2150, cover: 'https://picsum.photos/seed/appliance-kitchen-2/420/420' },

  // 美食 — 中华美馔 8 道菜
  { cat: 'meishi', sub: 'chuan', title: '麻婆豆腐',     pinyin: 'MAPO TOFU',          summary: '麻、辣、烫、香、酥、嫩、鲜、活',     price: 28,  original_price: 38,  tag: '招牌', sales: 3420, cover: 'https://picsum.photos/seed/meishi-mapo/420/420' },
  { cat: 'meishi', sub: 'yue',   title: '佛跳墙',       pinyin: 'FO TIAO QIANG',      summary: '百味调和,一坛乾坤,海味山珍',         price: 288, original_price: 388, tag: '古法', sales: 890,  cover: 'https://picsum.photos/seed/meishi-fotiaoqiang/420/420' },
  { cat: 'meishi', sub: 'su',    title: '蟹黄狮子头',   pinyin: 'CRAB LION HEAD',     summary: '秋蟹正肥,猪肉细切粗斩,鲜嫩如膏',     price: 68,  original_price: 88,  tag: '时令', sales: 1560, cover: 'https://picsum.photos/seed/meishi-lion/420/420' },
  { cat: 'meishi', sub: 'lu',    title: '糖醋鲤鱼',     pinyin: 'TANG CU LI YU',      summary: '鲁菜代表,色泽金黄,酸甜外酥里嫩',     price: 88,  original_price: 108, tag: '非遗', sales: 720,  cover: 'https://picsum.photos/seed/meishi-fish/420/420' },
  { cat: 'meishi', sub: 'chuan', title: '水煮牛肉',     pinyin: 'SHUI ZHU NIU ROU',   summary: '麻辣鲜香,牛肉滑嫩,配豆芽垫底',       price: 58,  original_price: 78,  tag: '招牌', sales: 2680, cover: 'https://picsum.photos/seed/meishi-niurou/420/420' },
  { cat: 'meishi', sub: 'yue',   title: '白切鸡',       pinyin: 'BAI QIE JI',         summary: '粤菜之魂,皮爽肉滑,蘸姜葱油',         price: 48,  original_price: 68,  tag: '古法', sales: 3120, cover: 'https://picsum.photos/seed/meishi-baiqieji/420/420' },
  { cat: 'meishi', sub: 'su',    title: '蟹粉小笼',     pinyin: 'XIE FENG XIAO LONG', summary: '苏点精品,薄皮大馅,一口鲜汁满',       price: 38,  original_price: 48,  tag: '时令', sales: 1890, cover: 'https://picsum.photos/seed/meishi-xiaolong/420/420' },
  { cat: 'meishi', sub: 'lu',    title: '九转大肠',     pinyin: 'JIU ZHUAN DA CHANG', summary: '鲁菜绝技,酸甜苦辣咸,五味俱全',       price: 78,  original_price: 98,  tag: '镇店', sales: 940,  cover: 'https://picsum.photos/seed/meishi-dachang/420/420' },

  // 生活
  { cat: 'shenghuo', sub: null, title: '全棉四件套 1.8m 床',     price: 269, original_price: 399, tag: '热销', sales: 3210, cover: 'https://picsum.photos/seed/life-bedding-1/420/420' },
  { cat: 'shenghuo', sub: null, title: '日式陶瓷餐具 12 件套',   price: 199, original_price: 299, tag: '新品', sales: 870,  cover: 'https://picsum.photos/seed/life-dish-1/420/420' },
  { cat: 'shenghuo', sub: null, title: '北欧落地灯 客厅款',      price: 359, original_price: 499, tag: '推荐', sales: 540,  cover: 'https://picsum.photos/seed/life-lamp-1/420/420' },
  { cat: 'shenghuo', sub: null, title: '记忆棉护颈枕',            price: 129, original_price: 199, tag: '直降', sales: 2130, cover: 'https://picsum.photos/seed/life-pillow-1/420/420' },
  { cat: 'shenghuo', sub: null, title: '304 不锈钢保温杯 500ml', price: 89,  original_price: 139, tag: '节能', sales: 1980, cover: 'https://picsum.photos/seed/life-cup-1/420/420' },
  { cat: 'shenghuo', sub: null, title: '天然乳胶记忆坐垫',        price: 158, original_price: 228, tag: '舒适', sales: 760,  cover: 'https://picsum.photos/seed/life-cushion-1/420/420' },

  // 推荐
  { cat: 'tuijian', sub: null, title: '本周人气王 · 限定礼盒',  price: 268, original_price: 368, tag: '推荐', sales: 5680, cover: 'https://picsum.photos/seed/rec-box-1/420/420' },
  { cat: 'tuijian', sub: null, title: '夏日冰丝凉席三件套',     price: 199, original_price: 299, tag: '热销', sales: 4310, cover: 'https://picsum.photos/seed/rec-mat-1/420/420' },
  { cat: 'tuijian', sub: null, title: '无线蓝牙耳机 Pro',        price: 459, original_price: 599, tag: '直降', sales: 2870, cover: 'https://picsum.photos/seed/rec-earphone-1/420/420' },
  { cat: 'tuijian', sub: null, title: '便携式咖啡机',            price: 599, original_price: 799, tag: '新品', sales: 1320, cover: 'https://picsum.photos/seed/rec-coffee-1/420/420' },
  { cat: 'tuijian', sub: null, title: '智能体脂秤',              price: 169, original_price: 249, tag: '智能', sales: 2150, cover: 'https://picsum.photos/seed/rec-scale-1/420/420' },

  // 精选
  { cat: 'jingxuan', sub: null, title: '甄选 · 进口红酒礼盒',     price: 588, original_price: 888, tag: '甄选', sales: 1280, cover: 'https://picsum.photos/seed/jx-wine-1/420/420' },
  { cat: 'jingxuan', sub: null, title: '甄选 · 真丝睡衣套装',     price: 868, original_price: 1288, tag: '甄选', sales: 690, cover: 'https://picsum.photos/seed/jx-silk-1/420/420' },
  { cat: 'jingxuan', sub: null, title: '甄选 · 手工皮具钱包',     price: 388, original_price: 588, tag: '甄选', sales: 940, cover: 'https://picsum.photos/seed/jx-wallet-1/420/420' },
  { cat: 'jingxuan', sub: null, title: '甄选 · 设计师香水',        price: 488, original_price: 688, tag: '甄选', sales: 530, cover: 'https://picsum.photos/seed/jx-perfume-1/420/420' },
  { cat: 'jingxuan', sub: null, title: '甄选 · 北欧风茶具',        price: 268, original_price: 388, tag: '甄选', sales: 1180, cover: 'https://picsum.photos/seed/jx-tea-1/420/420' },
]

async function main() {
  await db.init()

  console.log('清空旧数据...')
  db.run('DELETE FROM products')
  db.run('DELETE FROM sub_categories')
  db.run('DELETE FROM categories')
  // 重置 AUTOINCREMENT 序列, 让 id 从 1 开始
  db.run(`DELETE FROM sqlite_sequence WHERE name IN ('products', 'sub_categories')`)

  console.log('灌入一级分类...')
  for (const c of CATEGORIES) {
    db.run(
      'INSERT INTO categories (code, name, path, sort) VALUES (?, ?, ?, ?)',
      [c.code, c.name, c.path, c.sort]
    )
  }

  console.log('灌入二级分类...')
  for (const s of SUB_CATEGORIES) {
    db.run(
      'INSERT INTO sub_categories (parent_code, code, name, sort) VALUES (?, ?, ?, ?)',
      [s.parent_code, s.code, s.name, s.sort]
    )
  }

  console.log('灌入商品...')
  for (const p of PRODUCTS) {
    db.run(
      `INSERT INTO products
        (category_code, sub_code, title, cover, price, original_price, tag, sales, summary, pinyin, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        p.cat, p.sub, p.title, p.cover,
        p.price, p.original_price, p.tag, p.sales,
        p.summary || null, p.pinyin || null,
      ]
    )
  }

  const counts = {
    categories: db.get('SELECT COUNT(*) AS n FROM categories').n,
    sub_categories: db.get('SELECT COUNT(*) AS n FROM sub_categories').n,
    products: db.get('SELECT COUNT(*) AS n FROM products').n,
  }
  console.log('seed 完成:', counts)
}

main().catch((err) => {
  console.error('seed 失败:', err)
  process.exit(1)
})
