import { useState, useEffect } from 'react'
import { nnSort } from '../geo'

export default function RouteModal({ open, members, onClose, onVisit }) {
  const [checked, setChecked] = useState(new Set())
  const sorted = nnSort(members)

  useEffect(() => {
    if (open) setChecked(new Set(members.map(m => m._row)))
  }, [open, members])

  const toggle = row => setChecked(prev => { const s = new Set(prev); s.has(row) ? s.delete(row) : s.add(row); return s })

  const openMaps = () => {
    const pts = sorted.filter(m => checked.has(m._row))
    if (!pts.length) return
    for (let i = 0; i < pts.length; i += 25) {
      const chunk = pts.slice(i, i + 25).map(m => encodeURIComponent(m.address)).join('/')
      window.open(`https://www.google.com/maps/dir/${chunk}`, '_blank')
    }
    onClose()
  }

  if (!open) return null

  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={S.card}>
        <div style={S.head}>
          <h3 style={S.h3}>Confirm Route</h3>
          <p style={S.sub}>{sorted.length} stops · ordered by proximity · uncheck to remove</p>
        </div>

        <div style={S.list}>
          {sorted.map((m, i) => (
            <label key={m._row} style={S.item}>
              <input type="checkbox" checked={checked.has(m._row)} onChange={() => toggle(m._row)} style={{ accentColor:'#1a237e', width:15, height:15, flexShrink:0, marginTop:2, cursor:'pointer' }} />
              <span style={S.num}>{i + 1}</span>
              <span style={{ flex:1 }}>
                <span style={S.mname}>{m.name} <span style={S.code}>{m.member_code}</span></span>
                <span style={S.maddr}>{m.address}</span>
                {m.phone && <span style={S.mphone}>📞 {m.phone}</span>}
              </span>
            </label>
          ))}
        </div>

        <div style={S.foot}>
          <button style={{ ...S.btn, background:'#1565c0' }} onClick={openMaps}>🗺 Open in Google Maps</button>
          <button style={{ ...S.btn, background:'#2e7d32' }} onClick={() => { onClose(); onVisit() }}>✓ Start Visit Checklist</button>
          <button style={{ ...S.btn, background:'none', border:'1px solid #ddd', color:'#555' }} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

const S = {
  overlay: { position:'fixed', inset:0, zIndex:600, background:'rgba(0,0,0,.55)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 },
  card:    { background:'white', borderRadius:14, width:'100%', maxWidth:440, maxHeight:'82vh', display:'flex', flexDirection:'column', overflow:'hidden' },
  head:    { padding:'18px 20px 14px', borderBottom:'1px solid #eee', flexShrink:0 },
  h3:      { fontSize:17, color:'#1a237e', margin:0 },
  sub:     { fontSize:12, color:'#999', marginTop:3 },
  list:    { flex:1, overflowY:'auto' },
  item:    { display:'flex', alignItems:'flex-start', padding:'10px 20px', gap:10, borderBottom:'1px solid #f5f5f5', cursor:'pointer' },
  num:     { fontSize:11, fontWeight:700, color:'#9c27b0', width:18, flexShrink:0, marginTop:2 },
  mname:   { display:'block', fontSize:13, fontWeight:600 },
  code:    { color:'#aaa', fontWeight:400, fontSize:11 },
  maddr:   { display:'block', fontSize:11, color:'#888', marginTop:2, lineHeight:1.4 },
  mphone:  { display:'block', fontSize:11, color:'#1565c0', marginTop:1 },
  foot:    { padding:'12px 16px', borderTop:'1px solid #eee', display:'flex', flexDirection:'column', gap:8, flexShrink:0 },
  btn:     { padding:10, border:'none', borderRadius:7, fontSize:13, fontWeight:600, cursor:'pointer', color:'white' },
}
