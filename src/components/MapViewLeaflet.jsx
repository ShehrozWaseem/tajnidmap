import { useMemo, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const STATUS_COLORS = { 'Visited':'#43a047', 'Not Home':'#e53935', 'Will Return':'#fb8c00' }
const STATUS_OPTS   = [
  { key:'Visited',     label:'✓ Visited',     bg:'#43a047', bgOut:'#e8f5e9', col:'#2e7d32' },
  { key:'Not Home',    label:'✗ Not Home',    bg:'#e53935', bgOut:'#ffebee', col:'#c62828' },
  { key:'Will Return', label:'↩ Will Return', bg:'#fb8c00', bgOut:'#fff3e0', col:'#e65100' },
]

// Spread co-located members around a small circle so each gets its own tappable pin.
// R = 0.00013 degrees ≈ 14 m — imperceptible at street zoom but separates pins.
const OFFSET_R = 0.00013

function offsetCoords(lat, lng, count, index) {
  if (count === 1) return [+lat, +lng]
  const angle = (2 * Math.PI * index) / count - Math.PI / 2
  return [+lat + OFFSET_R * Math.sin(angle), +lng + OFFSET_R * Math.cos(angle)]
}

function MapController({ closeRef }) {
  const map = useMap()
  useEffect(() => { closeRef.current = () => map.closePopup() }, [map])
  return null
}

function FitBounds({ members, fitKey }) {
  const map = useMap()
  useEffect(() => {
    if (!members.length) return
    map.fitBounds(members.map(m => [+m.lat, +m.lng]), { padding: [48, 48], maxZoom: 15 })
  }, [fitKey]) // re-fit whenever majlis or postal block changes
  return null
}

export default function MapViewLeaflet({ members, route, onToggleRoute, onSetStatus, fitKey }) {
  const closePopupRef = useRef(null)

  const pins = useMemo(() => {
    // First pass: count group size at each coord key
    const groups = new Map()
    members.forEach(m => {
      const key = `${(+m.lat).toFixed(6)},${(+m.lng).toFixed(6)}`
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(m)
    })

    // Second pass: assign each member its offset position
    const result = []
    groups.forEach(group => {
      group.forEach((m, i) => {
        const [lat, lng] = offsetCoords(m.lat, m.lng, group.length, i)
        result.push({ member: m, lat, lng })
      })
    })
    return result
  }, [members])

  return (
    <MapContainer
      center={[43.59, -79.65]}
      zoom={12}
      style={{ width:'100%', height:'100%' }}
      zoomControl
      preferCanvas
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
        subdomains="abcd"
        maxZoom={19}
        keepBuffer={6}
      />
      <MapController closeRef={closePopupRef} />
      <FitBounds members={members} fitKey={fitKey} />

      {pins.map(({ member: m, lat, lng }) => {
        const inRoute = route.has(m._row)
        const color   = inRoute ? '#9c27b0' : (STATUS_COLORS[m.visit_status] || '#1565c0')
        const radius  = inRoute ? 11 : 8

        return (
          <CircleMarker
            key={m._row}
            center={[lat, lng]}
            radius={radius}
            pathOptions={{ fillColor: color, fillOpacity: 1, color: 'white', weight: 2 }}
          >
            <Popup
              minWidth={260}
              maxWidth={300}
            >
              <div onClick={e => e.stopPropagation()}>
                <MemberCard
                  member={m}
                  lat={lat}
                  lng={lng}
                  inRoute={inRoute}
                  onToggle={() => { onToggleRoute(m._row); closePopupRef.current?.() }}
                  onSetStatus={(status) => { onSetStatus(m._row, status); closePopupRef.current?.() }}
                />
              </div>
            </Popup>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}

function MemberCard({ member: m, lat, lng, inRoute, onToggle, onSetStatus }) {
  const badge = m.visit_status
    ? <span style={{ background: STATUS_COLORS[m.visit_status] || '#9e9e9e', color:'white', padding:'1px 7px', borderRadius:3, fontSize:11, marginLeft:6, verticalAlign:'middle' }}>{m.visit_status}</span>
    : null

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(m.address)}`

  return (
    <div style={{ fontFamily:'-apple-system,sans-serif', fontSize:13 }}>
      {/* 1. Name + status badge */}
      <div style={{ fontWeight:700, fontSize:14, color:'#1a237e', marginBottom:6 }}>
        {m.name}{badge}
      </div>

      {/* 1b. Membership status (col J) */}
      {m.status && (
        <div style={{ fontSize:11, color:'#555', marginBottom:4 }}>
          <span style={{ background:'#e8eaf6', color:'#1a237e', padding:'1px 6px', borderRadius:3, fontWeight:600 }}>
            {m.status}
          </span>
        </div>
      )}

      {/* 2. Phone + member code on one line */}
      <div style={{ color:'#555', marginBottom:4 }}>
        {m.phone
          ? <a href={`tel:${m.phone}`} style={{ color:'#1565c0', textDecoration:'none' }}>{m.phone}</a>
          : <span style={{ color:'#aaa' }}>No phone</span>
        }
        <span style={{ color:'#bbb', margin:'0 6px' }}>|</span>
        <span style={{ color:'#888' }}>{m.member_code || '—'}</span>
      </div>

      {/* 3. Address + Google Maps link */}
      <div style={{ fontSize:11, color:'#aaa', marginBottom:8, lineHeight:1.4, display:'flex', alignItems:'flex-start', gap:6 }}>
        <span style={{ flex:1 }}>{m.address}</span>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color:'#1565c0', fontSize:11, whiteSpace:'nowrap', flexShrink:0 }}
        >
          📍 Google Maps
        </a>
      </div>

      {/* 4. Route toggle */}
      <button
        onClick={onToggle}
        style={{
          width:'100%', marginBottom:8, padding:'0 0', minHeight:40,
          border:'none', borderRadius:5, cursor:'pointer', fontSize:12, fontWeight:700,
          background: inRoute ? '#e53935' : '#1a237e', color:'white',
        }}
      >
        {inRoute ? '× Remove from Route' : '+ Add to Route'}
      </button>

      {/* 5. Three status buttons side by side */}
      <div style={{ display:'flex', gap:4, marginBottom: m.visit_status ? 6 : 0 }}>
        {STATUS_OPTS.map(({ key, label, bg, bgOut, col }) => {
          const active = m.visit_status === key
          return (
            <button
              key={key}
              onClick={() => onSetStatus(key)}
              style={{
                flex:1, minHeight:40, border: active ? 'none' : `1.5px solid ${bg}`,
                borderRadius:5, cursor:'pointer', fontSize:11, fontWeight:700,
                background: active ? bg : bgOut,
                color: active ? 'white' : col,
                padding:'4px 2px', lineHeight:1.2,
              }}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* 6. Unmark button (only when status is set) */}
      {m.visit_status && (
        <button
          onClick={() => onSetStatus('')}
          style={{
            width:'100%', minHeight:40,
            border:'1.5px solid #bbb', borderRadius:5, cursor:'pointer',
            fontSize:12, fontWeight:700, background:'white', color:'#555',
          }}
        >
          ↩ Unmark
        </button>
      )}
    </div>
  )
}
