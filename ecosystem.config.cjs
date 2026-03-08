module.exports = {
  apps: [
    {
      name: 'piyolamarket.uz',
      port: '3002',
      exec_mode: 'fork',
      instances: '1',
      max_restarts: 10, // Maximum number of restarts on crash
      restart_delay: 5000,
      max_memory_restart: '1G',
      script: '.output/server/index.mjs'
    }
  ]
}
