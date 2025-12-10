module.exports = {
  apps: [
    {
      name: 'sandbox.race.api',
      script: 'app.js',
      node_args: '--max-old-space-size=2048'
    }
  ]
}
