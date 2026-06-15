// All requests go through /api/proxy (Netlify function — works locally via netlify dev too).
// APPS_SCRIPT_URL never reaches the browser.
const PROXY = '/api/proxy'
const enc   = s => encodeURIComponent(s)

export async function fetchMembers(token) {
  const res  = await fetch(`${PROXY}?token=${enc(token)}`)
  const data = await res.json()
  if (!Array.isArray(data)) throw new Error(data?.error || 'Load failed')
  return data.filter(m => m.lat && m.lng && +m.lat !== 0)
}

export async function updateStatus(token, row, status, visitorName = '') {
  await fetch(`${PROXY}?action=update&token=${enc(token)}&row=${row}&status=${enc(status)}&visitor=${enc(visitorName)}`)
}
