const express = require('express')
const db = require('../db')

const router = express.Router()

function mapProduct(p) {
  return {
    id: p.id,
    name: p.title,
    price: p.price,
    oldPrice: p.original_price,
    tag: p.tag,
    cat: p.category_code,
    sub: p.sub_code,
    img: p.cover,
    sales: p.sales,
    summary: p.summary,
    pinyin: p.pinyin,
  }
}

function listProducts({ category, sub, keyword, page = 1, pageSize = 20 }) {
  const where = ['status = 1']
  const params = []

  if (category) {
    where.push('category_code = ?')
    params.push(category)
  }
  if (sub) {
    where.push('sub_code = ?')
    params.push(sub)
  }
  if (keyword) {
    where.push('(title LIKE ? OR summary LIKE ? OR tag LIKE ?)')
    const k = `%${keyword}%`
    params.push(k, k, k)
  }

  const offset = (page - 1) * pageSize

  const countRow = db.get(
    `SELECT COUNT(*) AS n FROM products WHERE ${where.join(' AND ')}`,
    params
  )

  const rows = db.all(
    `SELECT * FROM products WHERE ${where.join(' AND ')}
     ORDER BY sales DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, pageSize, offset]
  )

  return {
    list: rows.map(mapProduct),
    total: countRow.n,
    page,
    pageSize,
  }
}

router.get('/', (req, res) => {
  const { category, sub, keyword, page, pageSize } = req.query
  const data = listProducts({
    category,
    sub,
    keyword,
    page: Number(page) || 1,
    pageSize: Math.min(Number(pageSize) || 20, 100),
  })
  res.json({ code: 0, message: 'ok', data })
})

router.get('/search', (req, res) => {
  const { q, page, pageSize } = req.query
  if (!q) {
    return res.status(400).json({ code: 400, message: 'q 参数必填' })
  }
  const data = listProducts({
    keyword: q,
    page: Number(page) || 1,
    pageSize: Math.min(Number(pageSize) || 20, 100),
  })
  res.json({ code: 0, message: 'ok', data })
})

router.get('/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ code: 400, message: 'id 不合法' })
  }
  const row = db.get('SELECT * FROM products WHERE id = ? AND status = 1', [id])
  if (!row) {
    return res.status(404).json({ code: 404, message: '商品不存在' })
  }
  res.json({ code: 0, message: 'ok', data: mapProduct(row) })
})

module.exports = router
