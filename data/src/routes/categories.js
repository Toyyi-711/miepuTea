const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const rows = db.all(
    'SELECT code, name, path, sort FROM categories ORDER BY sort ASC'
  )
  res.json({ code: 0, message: 'ok', data: rows })
})

router.get('/:code/sub', (req, res) => {
  const { code } = req.params
  const cat = db.get('SELECT code FROM categories WHERE code = ?', [code])
  if (!cat) {
    return res.status(404).json({ code: 404, message: '分类不存在' })
  }
  const rows = db.all(
    'SELECT code, name, sort FROM sub_categories WHERE parent_code = ? ORDER BY sort ASC',
    [code]
  )
  res.json({ code: 0, message: 'ok', data: rows })
})

module.exports = router
