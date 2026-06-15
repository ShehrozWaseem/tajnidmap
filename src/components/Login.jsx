import { useState } from 'react'

export default function Login({ onLogin }) {
  const [name, setName] = useState('')
  const [tok,  setTok]  = useState('')
  const [err,  setErr]  = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!name.trim()) { setErr('Please enter your name'); return }
    if (!tok.trim())  { setErr('Please enter your access code'); return }
    setBusy(true); setErr('')
    try   { await onLogin(tok.trim(), name.trim() || 'Volunteer') }
    catch (e) { setErr(e.message); setBusy(false) }
  }

  return (
    <div style={S.overlay}>
      <div style={S.card}>
        <h2 style={S.h2}>Tajnid Map</h2>
        <p style={S.sub}>Enter your name and access code to continue</p>
        <input
          style={S.input}
          type="text"
          placeholder="Your name"
          value={name}
          autoComplete="name"
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
        />
        <input
          style={S.input}
          type="password"
          placeholder="Access code"
          value={tok}
          autoComplete="off"
          onChange={e => setTok(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
        />
        <button style={S.btn} onClick={submit} disabled={busy}>
          {busy ? 'Loading…' : 'Open Map'}
        </button>
        {err && <p style={S.err}>{err}</p>}
      </div>
    </div>
  )
}

const S = {
  overlay: { position:'fixed', inset:0, background:'#0d1b4b', display:'flex', alignItems:'center', justifyContent:'center' },
  card:    { background:'white', borderRadius:16, padding:'36px 32px', width:320, textAlign:'center', boxShadow:'0 20px 60px rgba(0,0,0,.4)' },
  h2:      { color:'#0d1b4b', fontSize:22, marginBottom:6 },
  sub:     { color:'#888', fontSize:13, marginBottom:24 },
  input:   { width:'100%', padding:'11px 14px', border:'1.5px solid #ddd', borderRadius:8, fontSize:15, outline:'none', marginBottom:12, fontFamily:'inherit', boxSizing:'border-box' },
  btn:     { width:'100%', padding:11, background:'#1a237e', color:'white', border:'none', borderRadius:8, fontSize:15, fontWeight:600, cursor:'pointer' },
  err:     { color:'#e53935', fontSize:12, marginTop:8 },
}
