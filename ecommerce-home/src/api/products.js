async function request(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  if (json.code !== 0) throw new Error(json.message || 'api error')
  return json.data
}

function buildQuery(params) {
  const usp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') {
      usp.set(k, v)
    }
  }
  const qs = usp.toString()
  return qs ? `?${qs}` : ''
}

export async function searchProducts({ q, category, page = 1, pageSize = 20 } = {}) {
  if (!q) throw new Error('q is required')
  const normalized = q.replace(/\s+/g, '')
  if (category && category !== 'all') {
    return request(
      `/api/products${buildQuery({ keyword: normalized, category, page, pageSize })}`
    )
  }
  return request(`/api/products/search${buildQuery({ q: normalized, page, pageSize })}`)
}

export async function listProducts({ category, keyword, page = 1, pageSize = 20 } = {}) {
  return request(
    `/api/products${buildQuery({ category, keyword, page, pageSize })}`
  )
}