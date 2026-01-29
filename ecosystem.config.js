module.exports = {
  apps: [{
    name: 'minime',
    script: 'server.js',
    ignore_watch: ["node_modules", "db", "db/*"],
    watch: true
  }]
};
