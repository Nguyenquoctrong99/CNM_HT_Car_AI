module.exports = {
  apps: [
    {
      name: 'carval-api',
      script: './server.js',
      instances: 'max', // Tự động nhân bản process theo số lượng CPU Core của máy chủ
      exec_mode: 'cluster', // Kích hoạt Cluster Mode
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
      }
    },
    {
      name: 'carval-crawler',
      script: './crawler-service.js',
      instances: 1, // Crawler bắt buộc phải chạy 1 luồng (fork) để không bị crawl trùng lặp và tránh spam
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
      }
    }
  ]
};
