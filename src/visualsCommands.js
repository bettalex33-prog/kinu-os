// Chat commands for KINU Visuals: "party mode", "put on something chill",
// "stop the visuals", "are the visuals on?"
// Only fires when the message is clearly about the visuals, so
// "I'm feeling chill today" goes to the normal KINU chat.

const MOOD_WORDS = {
  chill:  ['chill', 'relax', 'calm', 'mellow', 'lofi', 'lo-fi', 'sleepy', 'soft'],
  trippy: ['trippy', 'psychedelic', 'spiral', 'trip', 'cosmic'],
  party:  ['party', 'hype', 'rave', 'dance', 'turn up', 'lit', 'banger'],
}
const VISUAL_WORDS = /\b(visuals?|visuali[sz]er|lights?|screen|show)\b/
const ACTION_WORDS = /\b(mode|put on|switch( to)?|launch|vibes?|give me)\b/
const STOP = /\b(stop|kill|close|end|turn off|shut( it)? (off|down)|quit)\b/
const STATUS = /\b(are|is|what'?s|which)\b.*\b(visuals?|visuali[sz]er)\b.*(\?|on|running|playing|mode)/

const REPLIES = {
  chill:  '🌙 Chill mode on — slow fades, no cuts. Breathe.',
  trippy: '🌀 Trippy mode on — spirals incoming.',
  party:  '⚡ Party mode on — let\'s gooo!',
}

export function parseVisualsCommand(text) {
  const t = ' ' + text.toLowerCase().replace(/[!.,]/g, ' ') + ' '
  const aboutVisuals = VISUAL_WORDS.test(t)

  if (STATUS.test(t)) return { type: 'status' }
  if (STOP.test(t) && aboutVisuals) return { type: 'stop' }
  if (/\b(visuals?|visuali[sz]er|lights?) off\b/.test(t)) return { type: 'stop' }

  for (const [mood, words] of Object.entries(MOOD_WORDS)) {
    const hit = words.some((w) => new RegExp(`\\b${w}\\b`).test(t))
    if (hit && (aboutVisuals || ACTION_WORDS.test(t))) return { type: 'launch', mood }
  }
  if (/\b(start|launch|open|turn on|put on)\b/.test(t) && aboutVisuals) return { type: 'launch', mood: 'trippy' }
  return null
}

// Returns KINU's reply text, or null if the message isn't a visuals command.
export async function handleVisualsCommand(text) {
  const cmd = parseVisualsCommand(text)
  if (!cmd) return null
  const api = window.kinu?.visuals
  if (!api) return '⚠️ I can only control the visuals from inside the KINU OS app.'

  if (cmd.type === 'status') {
    const s = await api.status()
    return s.running ? `🎛️ Visuals are running in ${s.mood} mode.` : '💤 Visuals are off. Say "party mode" to start.'
  }
  if (cmd.type === 'stop') {
    await api.stop()
    return '⏹ Visuals off.'
  }
  const res = await api.launch(cmd.mood)
  return res.ok ? REPLIES[cmd.mood] : `⚠️ Couldn't start visuals: ${res.error}`
}
