// backend/server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const carListingRoutes = require('./routes/carListing');
const technicianRoutes = require('./routes/technician');
const valuationRoutes  = require('./routes/valuation');
const chatRoutes = require('./routes/chat');
const analyticsRoutes = require('./routes/analytics');
const carPriceListRoutes = require('./routes/carPriceList');


dotenv.config();
connectDB();


const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/car-listings', carListingRoutes);

app.use('/api/technician', technicianRoutes);
app.use('/api/valuation', valuationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/price-list', carPriceListRoutes);
app.use('/api/system', require('./routes/system'));
app.use('/api/buy-requests', require('./routes/buyRequests'));
app.use('/api/car-questions', require('./routes/carQuestions'));
app.use('/api/ai-training', require('./routes/aiTraining'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// SEO: Generate Sitemap dynamically
app.get('/sitemap.xml', async (req, res) => {
  try {
    const CarListing = require('./models/CarListing');
    // Fetch all published cars
    const cars = await CarListing.find({ status: 'published' }).select('_id updatedAt');
    
    // Mặc định tên miền (người dùng sẽ thay đổi khi deploy thực tế)
    const baseUrl = 'https://storecar.vn'; 
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    
    // Static Pages
    const staticPages = ['/', '/about', '/buy-car', '/sell-car', '/valuation-result'];
    staticPages.forEach(page => {
      xml += `  <url>\n    <loc>${baseUrl}${page}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    });

    // Dynamic Car Pages
    cars.forEach(car => {
      const date = car.updatedAt ? car.updatedAt.toISOString() : new Date().toISOString();
      xml += `  <url>\n    <loc>${baseUrl}/buy-car/${car._id}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
    });
    
    xml += '</urlset>';
    
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    console.error('Lỗi khi tạo sitemap:', error);
    res.status(500).end();
  }
});