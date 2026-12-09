import { useEffect, useState } from 'react'

const MOODS = [
  { id: 'chill',  label: 'Chill',  icon: 'visuals/KINU-Chill.png',  color: '#4fe0f0', hint: 'slow fades, no cuts' },
  { id: 'trippy', label: 'Trippy', icon: 'visuals/KINU-Trippy.png', color: '#c77dff', hint: 'spirals, big-drop cuts' },
  { id: 'party',  label: 'Party',  icon: 'visuals/KINU-Party.png',  color: '#ffb547', hint: 'fast, beat-driven' },
]

export default function VisualsPanel() {
  const api = window.kinu?.visuals
  const [status, setStatus] = useState({ running: false, mood: null })
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState(null)

  const refresh = async () => { if (api) setStatus(await api.status()) }

  useEffect(() => {
    refresh()
    const t = setInterval(refresh, 3000)
    return () => clearInterval(t)
  }, [])

  const launch = async (mood) => {
    setBusy(mood); setError(null)
    const res = await api.launch(mood)
    if (!res.ok) setError(res.error)
    setTimeout(async () => { await refresh(); setBusy(null) }, 1200)
  }

  const stop = async () => { await api.stop(); refresh() }

  if (!api) {
    return <div style={s.panel}><div style={s.title}>KINU Visuals</div>
      <div style={s.muted}>Open inside the KINU OS app (not a browser tab) to control the visualizer.</div></div>
  }

  const active = MOODS.find((m) => m.id === status.mood)

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <div style={s.title}>KINU Visuals</div>
        <div style={{ ...s.status, color: status.running ? active?.color : '#777' }}>
          <span style={{ ...s.dot, background: status.running ? active?.color : '#444',
                         boxShadow: status.running ? `0 0 10px ${active?.color}` : 'none' }} />
          {status.running ? `Running · ${active?.label}` : 'Off'}
        </div>
      </div>

      <div style={s.row}>
        {MOODS.map((m) => {
          const on = status.running && status.mood === m.id
          return (
            <button key={m.id} onClick={() => launch(m.id)} disabled={!!busy}
              style={{ ...s.card, borderColor: on ? m.color : '#222',
                       boxShadow: on ? `0 0 24px ${m.color}55` : 'none',
                       opacity: busy && busy !== m.id ? 0.5 : 1 }}>
              <img src={m.icon} alt="" style={s.icon} />
              <div style={{ ...s.label, color: on ? m.color : '#eee' }}>
                {busy === m.id ? 'Starting…' : m.label}
              </div>
              <div style={s.hint}>{m.hint}</div>
            </button>
          )
        })}
      </div>

      {status.running && <button onClick={stop} style={s.stop}>■ Stop visuals</button>}
      {error && <div style={s.error}>{error}</div>}
    </div>
  )
}

const s = {
  panel:  { background: '#111', border: '1px solid #1e1e1e', borderRadius: 16, padding: 20,
            color: '#eee', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif', maxWidth: 560 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title:  { fontSize: 18, fontWeight: 600, letterSpacing: 0.3 },
  status: { fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 },
  dot:    { width: 8, height: 8, borderRadius: '50%', display: 'inline-block' },
  row:    { display: 'flex', gap: 12 },
  card:   { flex: 1, background: '#0a0a0a', border: '1px solid #222', borderRadius: 14, padding: '14px 8px',
            cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
            transition: 'all .2s', color: 'inherit', font: 'inherit' },
  icon:   { width: 72, height: 72 },
  label:  { fontSize: 15, fontWeight: 600 },
  hint:   { fontSize: 11, color: '#777', textAlign: 'center' },
  stop:   { marginTop: 14, width: '100%', padding: 10, borderRadius: 10, border: '1px solid #333',
            background: '#1a1a1a', color: '#ccc', cursor: 'pointer', font: 'inherit' },
  error:  { marginTop: 10, fontSize: 12, color: '#ff6b6b' },
  muted:  { fontSize: 13, color: '#777', marginTop: 8 },
}
