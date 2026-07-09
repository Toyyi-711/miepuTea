function notFound(req, res) {
  res.status(404).json({ code: 404, message: `路由不存在: ${req.method} ${req.path}` })
}

function errorHandler(err, req, res, next) {
  console.error('[error]', err)
  res.status(500).json({ code: 500, message: err.message || '服务器内部错误' })
}

module.exports = { notFound, errorHandler }
