module.exports = {
  apps: [
    {
      name: 'sewa-setu-backend',
      cwd: '/opt/sewa-setu-km/backend',
      script: 'index.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      }
    }
  ]
};
