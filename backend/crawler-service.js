// backend/crawler-service.js
require('dotenv').config();
const connectDB = require('./config/db');
const { startCrawlScheduler, runCrawl } = require('./crawlers/crawlScheduler');

// Kết nối cơ sở dữ liệu độc lập
connectDB();

console.log('🤖 Crawler Service (Microservice) đang khởi động...');
startCrawlScheduler();

if (process.argv.includes('--run-now')) {
  console.log('🚀 Chế độ cào dữ liệu ngay lập tức được kích hoạt (--run-now)...');
  runCrawl();
}

// Giữ cho tiến trình chạy ngầm và xử lý khi tắt an toàn
process.on('SIGINT', () => {
  console.log('Đóng Crawler Service...');
  process.exit(0);
});
