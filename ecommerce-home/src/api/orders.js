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

export function listOrders(sid) {
  return request('GET', `/api/orders?session_id=${encodeURIComponent(sid)}`)
}

export function getOrder(id, sid) {
  return request('GET', `/api/orders/${id}?session_id=${encodeURIComponent(sid)}`)
}

export function createOrder(sid, address) {
  return request('POST', '/api/orders', { session_id: sid, address: address || null })
}

export function cancelOrder(id, sid) {
  return request('PATCH', `/api/orders/${id}`, { session_id: sid, status: 'cancelled' })
}