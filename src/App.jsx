import { useState, useEffect, useCallback, useMemo } from 'react'
import { fetchMembers, updateStatus } from './api'
import { nnSort, extractFSA } from './geo'
import Login        from './components/Login'
import Toolbar      from './components/Toolbar'
import MapViewLeaflet from './components/MapViewLeaflet'
import RoutePanel   from './components/RoutePanel'
import VisitPanel   from './components/VisitPanel'
import RouteModal   from './components/RouteModal'
import HelpModal    from './components/HelpModal'
import WelcomeModal from './components/WelcomeModal'
import Toast        from './components/Toast'

const DEFAULT_MAJLIS = 'Mississauga East'

export default function App() {
  const [token,        setToken]        = useState(() => sessionStorage.getItem('tok') || '')
  const [authed,       setAuthed]       = useState(false)
  const [members,      setMembers]      = useState([])
  const [route,        setRoute]        = useState(() => {
    try {
      const s = localStorage.getItem('tajnid_route')
      return s ? new Set(JSON.parse(s)) : new Set()
    } catch { return new Set() }
  })
  const [majlis,       setMajlis]       = useState(DEFAULT_MAJLIS)
  const [statusFilter, setStatusFilter] = useState('')
  const [block,        setBlock]        = useState('all')
  const [panel,        setPanel]        = useState(null)   // 'route'|'visit'|'modal'
  const [showHelp,     setShowHelp]     = useState(false)
  const [toast,        setToast]        = useState(null)
  const [userName,     setUserName]     = useState(() => sessionStorage.getItem('uname') || '')
  const [showWelcome,  setShowWelcome]  = useState(false)

  // ── Auth ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (tok, name) => {
    try {
      const data = await fetchMembers(tok)
      setToken(tok)
      setMembers(data)
      setAuthed(true)
      sessionStorage.setItem('tok', tok)
      const safeName = name || 'Volunteer'
      setUserName(safeName)
      sessionStorage.setItem('uname', safeName)
      setShowWelcome(true)
    } catch {
      throw new Error('Invalid access code or connection error')
    }
  }, [])

  // ── Refresh every 60s ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!authed) return
    const id = setInterval(async () => {
      try {
        const fresh = await fetchMembers(token)
        setMembers(fresh)
        showToast('↻ Refreshed')
      } catch {}
    }, 60_000)
    return () => clearInterval(id)
  }, [authed, token])

  // ── Reset block when filter changes ───────────────────────────────────────
  useEffect(() => { setBlock('all') }, [majlis, statusFilter])

  // ── Persist route to localStorage ─────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem('tajnid_route', JSON.stringify([...route]))
  }, [route])

  // ── Derived ───────────────────────────────────────────────────────────────
  const majlisList = useMemo(() =>
    [...new Set(members.map(m => m.majlis).filter(Boolean))].sort()
  , [members])

  const visibleMembers = useMemo(() => members.filter(m => {
    if (majlis && m.majlis !== majlis) return false
    if (statusFilter === '__pending__') return !m.visit_status
    if (statusFilter && m.visit_status !== statusFilter) return false
    return true
  }), [members, majlis, statusFilter])

  const fsaList = useMemo(() =>
    [...new Set(visibleMembers.map(m => extractFSA(m.address)).filter(Boolean))].sort()
  , [visibleMembers])

  const pagedMembers = useMemo(() =>
    block === 'all' ? visibleMembers : visibleMembers.filter(m => extractFSA(m.address) === block)
  , [visibleMembers, block])

  const routeMembers = useMemo(() =>
    nnSort([...route].map(r => members.find(m => m._row === r)).filter(Boolean))
  , [route, members])

  // ── Route actions ─────────────────────────────────────────────────────────
  const toggleRoute = useCallback((row) => {
    setRoute(prev => { const s = new Set(prev); s.has(row) ? s.delete(row) : s.add(row); return s })
  }, [])

  const removeFromRoute = useCallback((row) => {
    setRoute(prev => { const s = new Set(prev); s.delete(row); return s })
  }, [])

  const clearRoute = useCallback(() => {
    setRoute(new Set())
    localStorage.removeItem('tajnid_route')
  }, [])

  // ── Status update ─────────────────────────────────────────────────────────
  const handleStatus = useCallback(async (row, status) => {
    const member = members.find(m => m._row === row)
    setMembers(prev => prev.map(m => m._row === row ? { ...m, visit_status: status } : m))
    try {
      await updateStatus(token, row, status, userName)
      showToast(`${member?.name} → ${status || 'Unmarked'}`)
    } catch {
      setMembers(prev => prev.map(m => m._row === row ? { ...m, visit_status: member?.visit_status } : m))
      showToast('Save failed — check connection', true)
    }
  }, [token, members, userName])

  const removeWithStatus = useCallback((row, status) => {
    setRoute(prev => { const s = new Set(prev); s.delete(row); return s })
    if (status) handleStatus(row, status)
  }, [handleStatus])

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg, err = false) => {
    setToast({ msg, err })
    setTimeout(() => setToast(null), 2800)
  }, [])

  if (!authed) return <Login onLogin={login} />

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' }}>
      <Toolbar
        majlisList={majlisList}
        majlis={majlis}               onMajlis={setMajlis}
        statusFilter={statusFilter}   onStatusFilter={setStatusFilter}
        block={block}  fsaList={fsaList}  onBlock={setBlock}
        onHelp={() => setShowHelp(true)}
        onRefresh={async () => {
          try { setMembers(await fetchMembers(token)); showToast('↻ Refreshed') }
          catch { showToast('Refresh failed', true) }
        }}
      />

      {/* Fixed FAB — hidden while RoutePanel is open */}
      <button
        onClick={() => setPanel(p => p === 'route' ? null : 'route')}
        style={{
          position: 'fixed', bottom: 28, right: 16, zIndex: 999,
          display: panel === 'route' ? 'none' : 'block',
          background: route.size > 0 ? '#e53935' : '#1a237e',
          color: 'white', border: '3px solid white', borderRadius: 32,
          padding: '14px 24px', fontSize: 16, fontWeight: 700,
          boxShadow: '0 4px 24px rgba(0,0,0,.5)', cursor: 'pointer',
          minHeight: 54,
        }}
      >
        🗺 Route ({route.size})
      </button>

      <div style={{ flex:1, display:'flex', overflow:'hidden', position:'relative' }}>
        <MapViewLeaflet
          members={pagedMembers}
          route={route}
          onToggleRoute={toggleRoute}
          onSetStatus={handleStatus}
          fitKey={`${majlis}::${block}`}
        />
      </div>

      <RoutePanel
        open={panel === 'route'}
        members={routeMembers}
        onClose={() => setPanel(null)}
        onRemove={removeWithStatus}
        onPreview={() => setPanel('modal')}
        onVisit={() => setPanel('visit')}
        onDone={() => { clearRoute(); setPanel(null) }}
      />

      <VisitPanel
        open={panel === 'visit'}
        members={routeMembers}
        onClose={() => setPanel(null)}
        onStatus={handleStatus}
      />

      <RouteModal
        open={panel === 'modal'}
        members={routeMembers}
        onClose={() => setPanel(null)}
        onVisit={() => setPanel('visit')}
      />

      <HelpModal open={showHelp} onClose={() => setShowHelp(false)} />

      <WelcomeModal open={showWelcome} name={userName} onClose={() => setShowWelcome(false)} />

      <Toast toast={toast} />
    </div>
  )
}
