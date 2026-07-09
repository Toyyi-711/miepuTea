async function request(method, path, body) {
  const opts = { method, headers: {} }
  if (body) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  const res = await fetch(path, opts)
  const json = await res.json()
  if (json.code !== 0) throw new Error(json.message || `HTTP ${res.status}`)
  return json.data
}

export function getCart(sid) {
  return request('GET', `/api/cart?session_id=${encodeURIComponent(sid)}`)
}

export function addCartItem(sid, productId, quantity = 1) {
  return request('POST', '/api/cart/items', {
    session_id: sid,
    product_id: productId,
    quantity,
  })
}

export function updateCartItem(itemId, quantity) {
  return request('PATCH', `/api/cart/items/${itemId}`, { quantity })
}

export function removeCartItem(itemId) {
  return request('DELETE', `/api/cart/items/${itemId}`)
}

export function clearCart(sid) {
  return request('DELETE', `/api/cart?session_id=${encodeURIComponent(sid)}`)
}
