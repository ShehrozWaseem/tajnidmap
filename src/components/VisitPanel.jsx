const BTNS = [
  { key:'Visited',     cls:'v', label:'✓ Visited' },
  { key:'Not Home',    cls:'n', label:'✗ Not Home' },
  { key:'Will Return', cls:'w', label:'↩ Will Return' },
]
const COLORS = { v:['#43a047','#e8f5e9'], n:['#e53935','#ffebee'], w:['#fb8c00','#fff3e0'] }

export default function VisitPanel({ open, members, onClose, onStatus }) {
  return (
    <div style={{ ...S.sheet, transform: open ? 'translateY(0)' : 'translateY(105%)', pointerEvents: open ? 'auto' : 'none' }}>
      <div style={S.header}>
        <span style={S.title}>✓ Visit Checklist</span>
        <button style={S.close} onClick={onClose}>×</button>
      </div>

      <div style={S.list}>
        {members.map(m => (
          <div key={m._row} style={S.item}>
            <div style={S.name}>{m.name} <span style={S.code}>{m.member_code}</span></div>
            <div style={S.addr}>{m.address}{m.phone ? ` · 📞 ${m.phone}` : ''}</div>
            <div style={S.btns}>
              {BTNS.map(({ key, cls, label }) => {
                const [border, bg] = COLORS[cls]
                const active = m.visit_status === key
                return (
                  <button
                    key={key}
                    onClick={() => onStatus(m._row, key)}
                    style={{ flex:1, padding:'7px 4px', fontSize:11, fontWeight:700, cursor:'pointer', borderRadius:5, border:`1.5px solid ${border}`, background: active ? border : 'white', color: active ? 'white' : border, transition:'all .15s' }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const S = {
  sheet:  { position:'fixed', bottom:0, left:0, right:0, zIndex:500, background:'white', borderRadius:'16px 16px 0 0', boxShadow:'0 -6px 30px rgba(0,0,0,.18)', maxHeight:'75vh', display:'flex', flexDirection:'column', transition:'transform .3s cubic-bezier(.4,0,.2,1)' },
  header: { display:'flex', alignItems:'center', padding:'14px 16px', borderBottom:'1px solid #eee', flexShrink:0 },
  title:  { fontWeight:700, fontSize:15, color:'#2e7d32', flex:1 },
  close:  { background:'none', border:'none', fontSize:22, cursor:'pointer', color:'#aaa', lineHeight:1 },
  list:   { flex:1, overflowY:'auto' },
  item:   { padding:'12px 16px', borderBottom:'1px solid #f5f5f5' },
  name:   { fontSize:13, fontWeight:700, color:'#212121' },
  code:   { fontSize:11, color:'#aaa', fontWeight:400, marginLeft:4 },
  addr:   { fontSize:11, color:'#888', margin:'3px 0 8px', lineHeight:1.4 },
  btns:   { display:'flex', gap:6 },
}
