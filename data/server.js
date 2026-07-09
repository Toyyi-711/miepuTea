const express = require('express')
const cors = require('cors')
const morgan = require('morgan')

const db = require('./src/db')
const categoriesRouter = require('./src/routes/categories')
const productsRouter = require('./src/routes/products')
const cartRouter = require('./src/routes/cart')
const ordersRouter = require('./src/routes/orders')
const { notFound, errorHandler } = require('./src/middleware/error')

const PORT = process.env.PORT || 3001

async function main() {
  await db.init()

  const app = express()
  app.use(cors())
  app.use(express.json())
  app.use(morgan('dev'))

  app.get('/api/health', (req, res) => {
    res.json({ code: 0, message: 'ok', data: { ts: Date.now() } })
  })

  app.use('/api/categories', categoriesRouter)
  app.use('/api/products', productsRouter)
  app.use('/api/cart', cartRouter)
  app.use('/api/orders', ordersRouter)

  app.use(notFound)
  app.use(errorHandler)

  app.listen(PORT, () => {
    console.log(`✓ 电商后端已启动: http://localhost:${PORT}`)
    console.log(`  GET    /api/health`)
    console.log(`  GET    /api/categories`)
    console.log(`  GET    /api/categories/:code/sub`)
    console.log(`  GET    /api/products?category=&sub=&keyword=&page=&pageSize=`)
    console.log(`  GET    /api/products/search?q=`)
    console.log(`  GET    /api/products/:id`)
    console.log(`  GET    /api/cart?session_id=`)
    console.log(`  POST   /api/cart/items  { session_id, product_id, quantity? }`)
    console.log(`  PATCH  /api/cart/items/:id  { quantity }`)
    console.log(`  DELETE /api/cart/items/:id`)
    console.log(`  DELETE /api/cart?session_id=`)
    console.log(`  POST   /api/orders  { session_id, address? }`)
    console.log(`  GET    /api/orders?session_id=`)
    console.log(`  GET    /api/orders/:id?session_id=`)
    console.log(`  PATCH  /api/orders/:id  { session_id, status }`)
  })
}

main().catch((err) => {
  console.error('启动失败:', err)
  process.exit(1)
})
