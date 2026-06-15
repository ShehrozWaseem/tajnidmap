const DOTS = [
  ['#1565c0','Pending'], ['#43a047','Visited'],
  ['#e53935','Not Home'], ['#fb8c00','Will Return'], ['#9c27b0','In Route'],
]

export default function Toolbar({
  majlisList, majlis, onMajlis,
  statusFilter, onStatusFilter,
  block, fsaList, onBlock,
  onRefresh, onHelp,
}) {
  return (
    <div style={S.bar}>
      <select style={S.sel} value={majlis} onChange={e => onMajlis(e.target.value)}>
        <option value="">All Majlis</option>
        {majlisList.map(n => <option key={n} value={n}>{n}</option>)}
      </select>

      <select style={S.sel} value={statusFilter} onChange={e => onStatusFilter(e.target.value)}>
        <option value="">All Statuses</option>
        <option value="__pending__">Not Visited</option>
        <option value="Visited">Visited</option>
        <option value="Not Home">Not Home</option>
        <option value="Will Return">Will Return</option>
      </select>

      {fsaList.length > 0 && (
        <select style={{ ...S.sel, maxWidth: 110 }} value={block} onChange={e => onBlock(e.target.value)}>
          <option value="all">All Postal</option>
          {fsaList.map(fsa => (
            <option key={fsa} value={fsa}>{fsa}</option>
          ))}
        </select>
      )}

      <button style={S.tbtn} onClick={onRefresh} title="Refresh from Sheet">↻</button>
      <button style={S.tbtn} onClick={onHelp} title="How to use">?</button>

      <div style={S.legend}>
        {DOTS.map(([c, l]) => (
          <span key={l} style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, color:'rgba(255,255,255,.8)' }}>
            <span style={{ width:10, height:10, borderRadius:'50%', background:c, border:'1.5px solid white', flexShrink:0 }} />
            {l}
          </span>
        ))}
      </div>

    </div>
  )
}

const S = {
  bar:  { display:'flex', alignItems:'center', gap:8, padding:'8px 12px', background:'#1a237e', flexShrink:0, flexWrap:'wrap', zIndex:100 },
  sel:  { padding:'5px 8px', border:'none', borderRadius:5, fontSize:13, background:'rgba(255,255,255,.15)', color:'white', cursor:'pointer', maxWidth:170 },
  tbtn: { padding:'5px 11px', border:'1px solid rgba(255,255,255,.35)', borderRadius:5, background:'transparent', color:'white', fontSize:13, cursor:'pointer' },
  legend: { display:'flex', gap:12, flexWrap:'wrap' },
}
