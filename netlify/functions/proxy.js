// Server-side proxy — forwards requests to Apps Script with no CORS issues.
// APPS_SCRIPT_URL lives here only, never sent to the browser.
export default async (request) => {
  const url    = new URL(request.url)
  const params = url.searchParams.toString()
  const base   = process.env.APPS_SCRIPT_URL

  if (!base) {
    return json({ error: 'APPS_SCRIPT_URL not configured' }, 500)
  }

  try {
    const res  = await fetch(`${base}?${params}`, { redirect: 'follow' })
    const text = await res.text()
    return new Response(text, {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return json({ error: err.message }, 502)
  }
}

export const config = { path: '/api/proxy' }

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
