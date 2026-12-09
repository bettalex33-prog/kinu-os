const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const os = require('os')
const fs = require('fs')
const { execFile } = require('child_process')

// ---------- KINU Visuals bridge ----------
const VISUALS_APP = path.join(os.homedir(), 'KINU-Visuals', 'KINU-Visuals.app')
const MOODS = ['chill', 'trippy', 'party']

function run(cmd, args) {
  return new Promise((resolve, reject) =>
    execFile(cmd, args, (err, stdout) => (err ? reject(err) : resolve(stdout.trim())))
  )
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function visualsStatus() {
  try {
    const pid = (await run('pgrep', ['-x', 'kinu-visuals'])).split('\n')[0]
    const args = await run('ps', ['-o', 'args=', '-p', pid])
    const mood = MOODS.find((m) => args.includes(`--${m}`)) || 'trippy'
    return { running: true, mood }
  } catch {
    return { running: false, mood: null }   // pgrep exits 1 when nothing runs
  }
}

ipcMain.handle('visuals:launch', async (_e, mood) => {
  if (!MOODS.includes(mood)) return { ok: false, error: `Unknown mood: ${mood}` }
  if (!fs.existsSync(VISUALS_APP)) return { ok: false, error: `Not found: ${VISUALS_APP}` }
  // one visualizer at a time (they'd fight over BlackHole)
  await run('pkill', ['-x', 'kinu-visuals']).then(() => sleep(500)).catch(() => {})
  await run('open', ['-n', VISUALS_APP, '--args', `--${mood}`])
  return { ok: true, mood }
})

ipcMain.handle('visuals:stop', async () => {
  await run('pkill', ['-x', 'kinu-visuals']).catch(() => {})
  return { ok: true }
})

ipcMain.handle('visuals:status', visualsStatus)

// ---------- Window ----------
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#0a0a0a',
    title: 'KINU OS'
  })

  // Load vite dev server or built files
  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, 'dist/index.html'))
  }
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
