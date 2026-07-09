const express = require('express')
const db = require('../db')

const router = express.Router()

function getOrCreateCart(sessionId) {
  let cart = db.get('SELECT * FROM carts WHERE session_id = ?', [sessionId])
  if (!cart) {
    db.run('INSERT INTO carts (session_id) VALUES (?)', [sessionId])
    cart = db.get('SELECT * FROM carts WHERE session_id = ?', [sessionId])
  }
  return cart
}

function loadCartItems(cartId) {
  return db.all(
    `SELECT
       ci.id, ci.product_id, ci.quantity, ci.created_at,
       p.title, p.cover, p.price, p.original_price, p.tag,
       p.category_code AS cat, p.sub_code AS sub, p.summary, p.pinyin, p.sales,
       p.status AS product_status
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.id DESC`,
    [cartId]
  )
}

function calcTotal(items) {
  return items.reduce((s, it) => s + it.price * it.quantity, 0)
}

function formatCart(cart) {
  const items = loadCartItems(cart.id)
  return {
    id: cart.id,
    session_id: cart.session_id,
    items: items.map(it => ({
      id: it.id,
      product_id: it.product_id,
      quantity: it.quantity,
      created_at: it.created_at,
      product: {
        id: it.product_id,
        name: it.title,
        price: it.price,
        oldPrice: it.original_price,
        tag: it.tag,
        cat: it.cat,
        sub: it.sub,
        img: it.cover,
        sales: it.sales,
        summary: it.summary,
        pinyin: it.pinyin,
        status: it.product_status,
      },
    })),
    total: calcTotal(items),
    itemCount: items.reduce((s, it) => s + it.quantity, 0),
  }
}

// GET /api/cart?session_id=xxx
router.get('/', (req, res) => {
  const sessionId = (req.query.session_id || '').trim()
  if (!sessionId) return res.status(400).json({ code: 400, message: 'session_id 必填' })

  const cart = getOrCreateCart(sessionId)
  res.json({ code: 0, message: 'ok', data: formatCart(cart) })
})

// POST /api/cart/items  { session_id, product_id, quantity? }
router.post('/items', (req, res) => {
  const { session_id, product_id, quantity = 1 } = req.body || {}
  if (!session_id || !product_id) {
    return res.status(400).json({ code: 400, message: 'session_id / product_id 必填' })
  }
  if (quantity < 1) {
    return res.status(400).json({ code: 400, message: 'quantity 必须 >= 1' })
  }

  const product = db.get('SELECT id, status FROM products WHERE id = ?', [product_id])
  if (!product) return res.status(404).json({ code: 404, message: '商品不存在' })
  if (product.status !== 1) return res.status(400).json({ code: 400, message: '商品已下架' })

  const cart = getOrCreateCart(session_id)

  // 已有则 +quantity, 没有则 INSERT
  const exist = db.get(
    'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
    [cart.id, product_id]
  )
  if (exist) {
    db.run('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [quantity, exist.id])
  } else {
    db.run(
      'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
      [cart.id, product_id, quantity]
    )
  }

  res.json({ code: 0, message: 'ok', data: formatCart(cart) })
})

// PATCH /api/cart/items/:id  { quantity }
router.patch('/items/:id', (req, res) => {
  const itemId = Number(req.params.id)
  const { quantity } = req.body || {}
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return res.status(400).json({ code: 400, message: 'id 不合法' })
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ code: 400, message: 'quantity 必须 >= 0 的整数' })
  }

  const item = db.get('SELECT * FROM cart_items WHERE id = ?', [itemId])
  if (!item) return res.status(404).json({ code: 404, message: '购物车项不存在' })

  if (quantity === 0) {
    db.run('DELETE FROM cart_items WHERE id = ?', [itemId])
  } else {
    db.run('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId])
  }

  const cart = db.get('SELECT * FROM carts WHERE id = ?', [item.cart_id])
  res.json({ code: 0, message: 'ok', data: formatCart(cart) })
})

// DELETE /api/cart/items/:id
router.delete('/items/:id', (req, res) => {
  const itemId = Number(req.params.id)
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return res.status(400).json({ code: 400, message: 'id 不合法' })
  }
  const item = db.get('SELECT cart_id FROM cart_items WHERE id = ?', [itemId])
  if (!item) return res.status(404).json({ code: 404, message: '购物车项不存在' })

  db.run('DELETE FROM cart_items WHERE id = ?', [itemId])
  const cart = db.get('SELECT * FROM carts WHERE id = ?', [item.cart_id])
  res.json({ code: 0, message: 'ok', data: formatCart(cart) })
})

// DELETE /api/cart?session_id=xxx
router.delete('/', (req, res) => {
  const sessionId = (req.query.session_id || '').trim()
  if (!sessionId) return res.status(400).json({ code: 400, message: 'session_id 必填' })

  const cart = db.get('SELECT * FROM carts WHERE session_id = ?', [sessionId])
  if (cart) {
    db.run('DELETE FROM cart_items WHERE cart_id = ?', [cart.id])
  }
  res.json({ code: 0, message: 'ok', data: cart ? formatCart(cart) : { items: [], total: 0, itemCount: 0 } })
})

module.exports = router
