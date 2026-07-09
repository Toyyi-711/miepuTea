import { ref } from 'vue'

const KEY = 'mpx_search_history_v1'
const MAX = 10

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {}
}

const history = ref(read())

export function useSearchHistory() {
  function add(q) {
    const keyword = (q || '').trim()
    if (!keyword) return
    const cur = history.value.filter((x) => x !== keyword)
    cur.unshift(keyword)
    history.value = cur.slice(0, MAX)
    write(history.value)
  }

  function remove(q) {
    history.value = history.value.filter((x) => x !== q)
    write(history.value)
  }

  function clear() {
    history.value = []
    write(history.value)
  }

  return { history, add, remove, clear }
}