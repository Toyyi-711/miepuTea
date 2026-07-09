export function getSessionId() {
  let sid = localStorage.getItem('sid')
  if (!sid) {
    sid = 'sid-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10)
    localStorage.setItem('sid', sid)
  }
  return sid
}
