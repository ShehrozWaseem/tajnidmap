export default function Toast({ toast }) {
  return (
    <div style={{
      position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)',
      background: toast?.err ? '#b71c1c' : '#323232',
      color:'white', padding:'10px 20px', borderRadius:7, fontSize:13, zIndex:9000,
      opacity: toast ? 1 : 0, transition:'opacity .3s', pointerEvents:'none',
      whiteSpace:'nowrap', maxWidth:'90vw',
    }}>
      {toast?.msg}
    </div>
  )
}
