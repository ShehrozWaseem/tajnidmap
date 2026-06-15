import { useState } from 'react'

const RM_OPTS = [
  { status: null,          label: 'Just Remove',   bg: '#757575', col: 'white' },
  { status: 'Visited',     label: '✓ Visited',     bg: '#43a047', col: 'white' },
  { status: 'Not Home',    label: '✗ Not Home',    bg: '#e53935', col: 'white' },
  { status: 'Will Return', label: '↩ Will Return', bg: '#fb8c00', col: 'white' },
]

export default function RoutePanel({ open, members, onClose, onRemove, onPreview, onVisit, onDone }) {
  const [confirming, setConfirming] = useState(null) // _row being removed

  const handleRemove = (row, status) => {
    onRemove(row, status)
    setConfirming(null)
  }

  return (
    <>
      {open && <div style={S.backdrop} onClick={onClose} />}
      <div style={{ ...S.panel, transform: open ? 'translateX(0)' : 'translateX(110%)' }}>
        <div style={S.header}>
          <span style={S.title}>🗺 Route ({members.length})</span>
          <button style={S.close} onClick={onClose}>×</button>
        </div>

        <div style={S.list}>
          {members.length === 0
            ? <div style={S.empty}>
                <p style={{ fontWeight:700, color:'#1a237e', marginBottom:8 }}>How to build a route</p>
                <p>1. Tap any pin on the map</p>
                <p>2. Tap <b>+ Add to Route</b> in the popup</p>
                <p>3. Repeat for each member to visit</p>
                <p style={{ marginTop:8, color:'#888' }}>Your route is saved automatically — it survives page refresh.</p>
              </div>
            : members.map((m, i) => (
              <div key={m._row}>
                <div style={S.item}>
                  <span style={S.num}>{i + 1}</span>
                  <div style={S.info}>
                    <div style={S.name}>{m.name}</div>
                    <div style={S.addr}>{m.address}</div>
                    {m.phone && <div style={S.phone}>📞 {m.phone}</div>}
                  </div>
                  <button
                    style={S.rm}
                    onClick={() => setConfirming(confirming === m._row ? null : m._row)}
                  >
                    {confirming === m._row ? '▲' : '×'}
                  </button>
                </div>
                {confirming === m._row && (
                  <div style={S.rmOpts}>
                    <div style={{ fontSize:11, color:'#888', marginBottom:6 }}>Remove {m.name} and…</div>
                    {RM_OPTS.map(o => (
                      <button
                        key={o.label}
                        onClick={() => handleRemove(m._row, o.status)}
                        style={{ ...S.rmBtn, background: o.bg, color: o.col }}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          }
        </div>

        <div style={S.footer}>
          <button style={{ ...S.btn, background:'#1565c0' }} onClick={onPreview} disabled={members.length === 0}>
            📋 Preview &amp; Open Google Maps
          </button>
          <button style={{ ...S.btn, background:'#2e7d32' }} onClick={onVisit} disabled={members.length === 0}>
            ✓ Start Visit Checklist
          </button>
          <button style={{ ...S.btn, background:'#b71c1c' }} onClick={onDone}>
            🏁 Done — Clear Route
          </button>
        </div>
      </div>
    </>
  )
}

const S = {
  backdrop: { position:'fixed', inset:0, zIndex:440, background:'rgba(0,0,0,.2)' },
  panel:  { position:'fixed', top:0, bottom:0, right:0, width:'min(340px,100%)', background:'white', display:'flex', flexDirection:'column', zIndex:450, boxShadow:'-4px 0 24px rgba(0,0,0,.2)', transition:'transform .25s cubic-bezier(.4,0,.2,1)' },
  header: { display:'flex', alignItems:'center', padding:'14px 16px', borderBottom:'1px solid #f0f0f0', flexShrink:0, background:'#1a237e' },
  title:  { fontWeight:700, fontSize:15, color:'white', flex:1 },
  close:  { background:'none', border:'none', fontSize:24, cursor:'pointer', color:'rgba(255,255,255,.8)', lineHeight:1 },
  list:   { flex:1, overflowY:'auto' },
  empty:  { padding:'24px 20px', color:'#aaa', fontSize:13, lineHeight:2 },
  item:   { display:'flex', alignItems:'flex-start', padding:'10px 14px', borderBottom:'1px solid #f5f5f5', gap:10 },
  num:    { fontSize:11, fontWeight:700, color:'#9c27b0', width:18, flexShrink:0, marginTop:2 },
  info:   { flex:1, minWidth:0 },
  name:   { fontSize:13, fontWeight:600, color:'#212121' },
  addr:   { fontSize:11, color:'#888', marginTop:1, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' },
  phone:  { fontSize:11, color:'#1565c0', marginTop:1 },
  rm:     { background:'none', border:'none', color:'#ccc', fontSize:18, cursor:'pointer', flexShrink:0, lineHeight:1, padding:'0 4px', minHeight:36 },
  rmOpts: { padding:'10px 14px 14px', background:'#f9f9f9', borderBottom:'1px solid #eee', display:'flex', flexDirection:'column', gap:6 },
  rmBtn:  { padding:'8px 0', border:'none', borderRadius:6, cursor:'pointer', fontSize:12, fontWeight:700, minHeight:36 },
  footer: { padding:'12px 14px', borderTop:'1px solid #eee', display:'flex', flexDirection:'column', gap:8, flexShrink:0 },
  btn:    { padding:10, border:'none', borderRadius:7, fontSize:13, fontWeight:600, cursor:'pointer', color:'white', minHeight:44 },
}
