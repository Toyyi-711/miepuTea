const express = require('express')
const db = require('../db')

const router = express.Router()

const ALLOWED_STATUS = ['pending', 'paid', 'shipped', 'completed', 'cancelled']

function loadOrderItems(orderId) {
  return db.all(
    'SELECT id, product_id, title, cover, price, quantity, subtotal FROM order_items WHERE order_id = ? ORDER BY id ASC',
    [orderId]
  )
}

function formatOrder(order) {
  const items = loadOrderItems(order.id)
  return {
    id: order.id,
    session_id: order.session_id,
    total: order.total,
    status: order.status,
    address: order.address,
    created_at: order.created_at,
    items: items.map(it => ({
      id: it.id,
      product_id: it.product_id,
      title: it.title,
      cover: it.cover,
      price: it.price,
      quantity: it.quantity,
      subtotal: it.subtotal,
    })),
  }
}

// POST /api/orders  { session_id, address? }
router.post('/', (req, res) => {
  const { session_id, address = null } = req.body || {}
  if (!session_id) return res.status(400).json({ code: 400, message: 'session_id 必填' })

  const cart = db.get('SELECT * FROM carts WHERE session_id = ?', [session_id])
  if (!cart) return res.status(400).json({ code: 400, message: '购物车为空' })

  const items = db.all(
    `SELECT ci.id, ci.product_id, ci.quantity, p.title, p.cover, p.price
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?`,
    [cart.id]
  )
  if (items.length === 0) return res.status(400).json({ code: 400, message: '购物车为空' })

  const total = items.reduce((s, it) => s + it.price * it.quantity, 0)

  // 写 orders
  db.run(
    'INSERT INTO orders (session_id, total, status, address) VALUES (?, ?, ?, ?)',
    [session_id, total, 'pending', address]
  )
  const order = db.get('SELECT * FROM orders WHERE session_id = ? ORDER BY id DESC LIMIT 1', [session_id])

  // 拷贝 items
  for (const it of items) {
    db.run(
      `INSERT INTO order_items (order_id, product_id, title, cover, price, quantity, subtotal)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [order.id, it.product_id, it.title, it.cover, it.price, it.quantity, it.price * it.quantity]
    )
  }

  // 清空购物车
  db.run('DELETE FROM cart_items WHERE cart_id = ?', [cart.id])

  res.json({ code: 0, message: 'ok', data: formatOrder(order) })
})

// GET /api/orders?session_id=xxx
router.get('/', (req, res) => {
  const sessionId = (req.query.session_id || '').trim()
  if (!sessionId) return res.status(400).json({ code: 400, message: 'session_id 必填' })

  const orders = db.all(
    'SELECT * FROM orders WHERE session_id = ? ORDER BY created_at DESC',
    [sessionId]
  )
  res.json({
    code: 0,
    message: 'ok',
    data: orders.map(o => ({
      id: o.id,
      total: o.total,
      status: o.status,
      address: o.address,
      created_at: o.created_at,
      itemCount: db.get('SELECT COUNT(*) AS n FROM order_items WHERE order_id = ?', [o.id]).n,
    })),
  })
})

// GET /api/orders/:id?session_id=xxx
router.get('/:id', (req, res) => {
  const orderId = Number(req.params.id)
  const sessionId = (req.query.session_id || '').trim()
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({ code: 400, message: 'id 不合法' })
  }
  if (!sessionId) return res.status(400).json({ code: 400, message: 'session_id 必填' })

  const order = db.get('SELECT * FROM orders WHERE id = ?', [orderId])
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' })
  if (order.session_id !== sessionId) {
    return res.status(403).json({ code: 403, message: '无权访问此订单' })
  }
  res.json({ code: 0, message: 'ok', data: formatOrder(order) })
})

// PATCH /api/orders/:id  { session_id, status }
router.patch('/:id', (req, res) => {
  const orderId = Number(req.params.id)
  const { session_id, status } = req.body || {}
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({ code: 400, message: 'id 不合法' })
  }
  if (!session_id) return res.status(400).json({ code: 400, message: 'session_id 必填' })
  if (!ALLOWED_STATUS.includes(status)) {
    return res.status(400).json({ code: 400, message: `status 必须是 ${ALLOWED_STATUS.join('/')} 之一` })
  }

  const order = db.get('SELECT * FROM orders WHERE id = ?', [orderId])
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' })
  if (order.session_id !== session_id) {
    return res.status(403).json({ code: 403, message: '无权操作此订单' })
  }

  db.run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId])
  const updated = db.get('SELECT * FROM orders WHERE id = ?', [orderId])
  res.json({ code: 0, message: 'ok', data: formatOrder(updated) })
})

module.exports = router
