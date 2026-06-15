const STEPS = [
  {
    icon: '🔍',
    title: 'Filter your area',
    desc: 'Pick your Majlis from the top bar. Then narrow by postal code block to load fewer pins.',
  },
  {
    icon: '📍',
    title: 'Tap a pin',
    desc: 'Tap any pin on the map to see member details and contact info.',
  },
  {
    icon: '➕',
    title: 'Build a route',
    desc: "Tap '+ Add to Route' in the popup for every member you plan to visit. This is the main feature.",
  },
  {
    icon: '🗺',
    title: 'Navigate & mark',
    desc: 'Open your route (top right), preview in Google Maps, then mark each visit as you go.',
  },
]

export default function WelcomeModal({ open, name, onClose }) {
  if (!open) return null

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={S.header}>
          <h2 style={S.title}>Welcome, {name}!</h2>
          <p style={S.subtitle}>Here's how Tajnid Map works</p>
        </div>

        <div style={S.steps}>
          {STEPS.map((step, i) => (
            <div key={i} style={S.step}>
              <div style={S.stepIcon}>{step.icon}</div>
              <div style={S.stepBody}>
                <div style={S.stepTitle}>{step.title}</div>
                <div style={S.stepDesc}>{step.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <p style={{ textAlign:'center', fontSize:12, color:'#aaa', margin:'-8px 20px 16px' }}>
          Tap the <b style={{ color:'#1a237e' }}>?</b> button in the top bar anytime to see this guide again.
        </p>
        <button style={S.btn} onClick={onClose}>
          Let's Go!
        </button>
      </div>
    </div>
  )
}

const S = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 800,
    padding: '0 12px',
  },
  modal: {
    background: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 420,
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 24px 64px rgba(0,0,0,.35)',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    background: '#1a237e',
    borderRadius: '16px 16px 0 0',
    padding: '28px 24px 20px',
    textAlign: 'center',
  },
  title: {
    color: 'white',
    fontSize: 22,
    fontWeight: 700,
    margin: 0,
    marginBottom: 6,
    fontFamily: '-apple-system,sans-serif',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    margin: 0,
    fontFamily: '-apple-system,sans-serif',
  },
  steps: {
    padding: '20px 20px 8px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  step: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
  },
  stepIcon: {
    fontSize: 26,
    width: 40,
    flexShrink: 0,
    textAlign: 'center',
    lineHeight: 1,
    marginTop: 2,
  },
  stepBody: {
    flex: 1,
  },
  stepTitle: {
    fontWeight: 700,
    fontSize: 14,
    color: '#1a237e',
    marginBottom: 3,
    fontFamily: '-apple-system,sans-serif',
  },
  stepDesc: {
    fontSize: 13,
    color: '#555',
    lineHeight: 1.5,
    fontFamily: '-apple-system,sans-serif',
  },
  btn: {
    margin: '20px 20px 24px',
    padding: '14px 0',
    background: '#1a237e',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: '-apple-system,sans-serif',
    minHeight: 52,
  },
}
