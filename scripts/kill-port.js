/**
 * Script pour libérer un port spécifique
 * Usage: node scripts/kill-port.js [port]
 * Par défaut: port 3000
 */

const { exec } = require('child_process')
const port = process.argv[2] || '3000'

console.log(`🔍 Recherche du processus utilisant le port ${port}...`)

// Commande pour trouver le PID utilisant le port
const findPortCommand = process.platform === 'win32'
  ? `netstat -ano | findstr :${port}`
  : `lsof -ti:${port}`

exec(findPortCommand, (error, stdout, stderr) => {
  if (error) {
    console.log(`✅ Le port ${port} est déjà libre.`)
    return
  }

  if (process.platform === 'win32') {
    // Sur Windows, extraire le PID de la sortie netstat
    const lines = stdout.trim().split('\n')
    const pids = new Set()
    
    lines.forEach(line => {
      const match = line.match(/\s+(\d+)\s*$/)
      if (match && match[1] !== '0') {
        pids.add(match[1])
      }
    })

    if (pids.size === 0) {
      console.log(`✅ Le port ${port} est déjà libre.`)
      return
    }

    console.log(`📌 Processus trouvés: ${Array.from(pids).join(', ')}`)
    
    pids.forEach(pid => {
      console.log(`🛑 Arrêt du processus ${pid}...`)
      exec(`taskkill /F /PID ${pid}`, (killError) => {
        if (killError) {
          console.error(`❌ Erreur lors de l'arrêt du processus ${pid}:`, killError.message)
        } else {
          console.log(`✅ Processus ${pid} arrêté avec succès.`)
        }
      })
    })
  } else {
    // Sur Unix/Linux/Mac
    const pids = stdout.trim().split('\n').filter(pid => pid)
    
    if (pids.length === 0) {
      console.log(`✅ Le port ${port} est déjà libre.`)
      return
    }

    console.log(`📌 Processus trouvés: ${pids.join(', ')}`)
    
    pids.forEach(pid => {
      console.log(`🛑 Arrêt du processus ${pid}...`)
      exec(`kill -9 ${pid}`, (killError) => {
        if (killError) {
          console.error(`❌ Erreur lors de l'arrêt du processus ${pid}:`, killError.message)
        } else {
          console.log(`✅ Processus ${pid} arrêté avec succès.`)
        }
      })
    })
  }
})

