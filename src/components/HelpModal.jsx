export default function HelpModal({ open, onClose }) {
  if (!open) return null
  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={S.card}>
        <div style={S.head}>
          <h3 style={S.h3}>How to Use Tajnid Map</h3>
          <button style={S.close} onClick={onClose}>×</button>
        </div>

        <div style={S.body}>
          {STEPS.map(({ icon, title, desc }) => (
            <div key={title} style={S.step}>
              <div style={S.icon}>{icon}</div>
              <div>
                <div style={S.stitle}>{title}</div>
                <div style={S.sdesc}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={S.foot}>
          <button style={S.btn} onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  )
}

const STEPS = [
  {
    icon: '🗺',
    title: 'Filter by Majlis',
    desc: 'Use the Majlis dropdown to select your area (defaults to Mississauga East). Only members in that Majlis are shown on the map.',
  },
  {
    icon: '📦',
    title: 'Use Blocks for Quick Loading',
    desc: 'The Block selector splits members into groups of 10 for fast rendering. Start with Block 1, complete those visits, then move to Block 2, etc.',
  },
  {
    icon: '📍',
    title: 'Click a Pin',
    desc: 'Tap any pin on the map to see member details: name, phone, address, and visit status.',
  },
  {
    icon: '➕',
    title: 'Build a Route',
    desc: 'In the popup, tap "+ Route" to add a member to your visit route. Add as many as you like — they are sorted by proximity automatically.',
  },
  {
    icon: '✓',
    title: 'Quick Visited',
    desc: 'Tap "✓ Visited" in the popup to instantly mark a member as Visited — no route needed.',
  },
  {
    icon: '🗺',
    title: 'Preview & Navigate',
    desc: 'Tap the Route button (top right) to open your route list. "Preview & Open Google Maps" opens turn-by-turn navigation. Up to 25 stops per tab.',
  },
  {
    icon: '📋',
    title: 'Visit Checklist',
    desc: 'Tap "Start Visit Checklist" to go door-to-door. Mark each member Visited, Not Home, or Will Return — syncs to the sheet instantly.',
  },
  {
    icon: '🔵',
    title: 'Pin Colours',
    desc: 'Blue = Pending · Green = Visited · Red = Not Home · Orange = Will Return · Purple = In your route.',
  },
]

const S = {
  overlay: { position:'fixed', inset:0, zIndex:700, background:'rgba(0,0,0,.55)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 },
  card:    { background:'white', borderRadius:14, width:'100%', maxWidth:460, maxHeight:'85vh', display:'flex', flexDirection:'column', overflow:'hidden' },
  head:    { display:'flex', alignItems:'center', padding:'16px 20px', borderBottom:'1px solid #eee', flexShrink:0 },
  h3:      { flex:1, fontSize:16, color:'#1a237e', fontWeight:700 },
  close:   { background:'none', border:'none', fontSize:24, cursor:'pointer', color:'#aaa', lineHeight:1 },
  body:    { flex:1, overflowY:'auto', padding:'8px 0' },
  step:    { display:'flex', gap:14, padding:'12px 20px', borderBottom:'1px solid #f5f5f5', alignItems:'flex-start' },
  icon:    { fontSize:22, flexShrink:0, width:28, textAlign:'center', marginTop:1 },
  stitle:  { fontSize:13, fontWeight:700, color:'#212121', marginBottom:3 },
  sdesc:   { fontSize:12, color:'#666', lineHeight:1.6 },
  foot:    { padding:'12px 16px', borderTop:'1px solid #eee', flexShrink:0 },
  btn:     { width:'100%', padding:10, background:'#1a237e', color:'white', border:'none', borderRadius:7, fontSize:14, fontWeight:600, cursor:'pointer' },
}
