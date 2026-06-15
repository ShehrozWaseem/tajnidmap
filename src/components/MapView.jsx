import { useState, useCallback, useRef, useEffect } from 'react'
import { GoogleMap, Marker, InfoWindow, useJsApiLoader } from '@react-google-maps/api'

const STATUS_COLORS = { 'Visited':'#43a047', 'Not Home':'#e53935', 'Will Return':'#fb8c00' }
const MAP_STYLE = { width:'100%', height:'100%' }
const MAP_OPTIONS = { mapTypeControl:false, fullscreenControl:false, streetViewControl:false, clickableIcons:false }

function markerIcon(member, inRoute) {
  const color = inRoute ? '#9c27b0' : (STATUS_COLORS[member.visit_status] || '#1565c0')
  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: color, fillOpacity: 1,
    strokeColor: 'white', strokeWeight: 2,
    scale: inRoute ? 10 : 8,
  }
}

export default function MapView({ members, route, onToggleRoute, onQuickVisit }) {
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: import.meta.env.VITE_MAPS_API_KEY })
  const [selected, setSelected] = useState(null)
  const mapRef  = useRef(null)
  const fittedRef = useRef(false)

  const onLoad = useCallback(map => { mapRef.current = map }, [])

  // Fit bounds once on first load
  useEffect(() => {
    if (!isLoaded || !mapRef.current || fittedRef.current || members.length === 0) return
    fittedRef.current = true
    const bounds = new window.google.maps.LatLngBounds()
    members.forEach(m => bounds.extend({ lat: +m.lat, lng: +m.lng }))
    mapRef.current.fitBounds(bounds, 48)
  }, [isLoaded, members])

  if (!isLoaded) return <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', background:'#e8eaf6', color:'#1a237e' }}>Loading map…</div>

  return (
    <GoogleMap
      mapContainerStyle={MAP_STYLE}
      defaultCenter={{ lat: 43.65, lng: -79.5 }}
      defaultZoom={11}
      options={MAP_OPTIONS}
      onLoad={onLoad}
      onClick={() => setSelected(null)}
    >
      {members.map(m => (
        <Marker
          key={m._row}
          position={{ lat: +m.lat, lng: +m.lng }}
          icon={markerIcon(m, route.has(m._row))}
          title={m.name}
          onClick={() => setSelected(m)}
        />
      ))}

      {selected && (
        <InfoWindow
          position={{ lat: +selected.lat, lng: +selected.lng }}
          onCloseClick={() => setSelected(null)}
          options={{ pixelOffset: new window.google.maps.Size(0, -10) }}
        >
          <InfoContent
            member={selected}
            inRoute={route.has(selected._row)}
            onToggle={() => { onToggleRoute(selected._row); setSelected(null) }}
            onVisited={() => { onQuickVisit(selected._row); setSelected(null) }}
          />
        </InfoWindow>
      )}
    </GoogleMap>
  )
}

function InfoContent({ member: m, inRoute, onToggle, onVisited }) {
  const badge = m.visit_status
    ? <span style={{ background: STATUS_COLORS[m.visit_status]||'#9e9e9e', color:'white', padding:'1px 7px', borderRadius:3, fontSize:11, marginLeft:6 }}>{m.visit_status}</span>
    : null

  return (
    <div style={{ fontFamily:'-apple-system,sans-serif', minWidth:210, maxWidth:260, fontSize:13 }}>
      <div style={{ fontWeight:700, fontSize:14, color:'#1a237e', marginBottom:6 }}>{m.name}{badge}</div>
      <div style={{ color:'#555', lineHeight:1.8 }}>
        <b>Code:</b> {m.member_code}<br />
        <b>Phone:</b> {m.phone ? <a href={`tel:${m.phone}`} style={{ color:'#1565c0' }}>{m.phone}</a> : '—'}<br />
        <b>Email:</b> {m.email || '—'}<br />
        <b>Musi:</b> {m.musi} &nbsp;|&nbsp; <b>Tanzim:</b> {m.tanzim || '—'}
      </div>
      <div style={{ fontSize:11, color:'#aaa', marginTop:6, paddingTop:6, borderTop:'1px solid #eee', lineHeight:1.4 }}>{m.address}</div>
      <div style={{ display:'flex', gap:6, marginTop:10 }}>
        <button onClick={onToggle} style={{ flex:1, padding:7, border:'none', borderRadius:5, cursor:'pointer', fontSize:12, fontWeight:700, background: inRoute ? '#e53935' : '#1a237e', color:'white' }}>
          {inRoute ? '× Remove' : '+ Route'}
        </button>
        <button onClick={onVisited} style={{ flex:1, padding:7, border:'none', borderRadius:5, cursor:'pointer', fontSize:12, fontWeight:700, background:'#2e7d32', color:'white' }}>
          ✓ Visited
        </button>
      </div>
    </div>
  )
}
