// backend/routes/system.js
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { protect, authorize } = require('../middlewares/auth');

// Models for backup/restore
const User = require('../models/User');
const CarListing = require('../models/CarListing');
const CarPriceList = require('../models/CarPriceList');

// Config paths
const profilesPath = path.join(__dirname, '../config/pricing_profiles.json');
const systemConfigPath = path.join(__dirname, '../config/system_config.json');
const backupsDir = path.join(__dirname, '../backups');

// Ensure backups directory exists
if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}

// Ensure default configurations exist
const defaultSystemConfig = {
  maintenanceMode: false,
  emailNotifications: true,
  smsNotifications: false,
  smtpHost: 'smtp.gmail.com',
  smtpPort: 587,
  smtpUser: 'support@carval.vn',
  smtpPass: '••••••••••••••••',
  smsApiKey: 'API_KEY_MOCK_12345678',
  defaultLanguage: 'vi',
  systemCurrency: 'VND',
  allowPublicRegistrations: true
};

const defaultPricingProfiles = {
  groups: {
    JAPAN_PREMIUM: {
      brands: ['TOYOTA', 'HONDA', 'LEXUS'],
      retentionFactor: 1.15,
      kmPenalty: 2.5,
      depreciation: [
        { maxYears: 0, rate: 0.90 },
        { maxYears: 3, rate: 0.78 },
        { maxYears: 5, rate: 0.68 },
        { maxYears: 7, rate: 0.58 },
        { maxYears: 99, rate: 0.45 }
      ]
    },
    KOREA_CHINA: {
      brands: ['HYUNDAI', 'KIA', 'MG'],
      retentionFactor: 0.95,
      kmPenalty: 3.0,
      depreciation: [
        { maxYears: 0, rate: 0.85 },
        { maxYears: 3, rate: 0.70 },
        { maxYears: 5, rate: 0.55 },
        { maxYears: 7, rate: 0.42 },
        { maxYears: 99, rate: 0.30 }
      ]
    },
    GERMAN_LUXURY: {
      brands: ['MERCEDES-BENZ', 'MERCEDES', 'BMW', 'AUDI'],
      retentionFactor: 0.85,
      kmPenalty: 6.0,
      depreciation: [
        { maxYears: 0, rate: 0.88 },
        { maxYears: 3, rate: 0.78 },
        { maxYears: 5, rate: 0.68 },
        { maxYears: 7, rate: 0.62 },
        { maxYears: 99, rate: 0.55 }
      ]
    },
    PORSCHE: {
      brands: ['PORSCHE'],
      retentionFactor: 1.05,
      kmPenalty: 4.0,
      depreciation: [
        { maxYears: 0, rate: 0.92 },
        { maxYears: 3, rate: 0.82 },
        { maxYears: 5, rate: 0.72 },
        { maxYears: 7, rate: 0.65 },
        { maxYears: 99, rate: 0.55 }
      ]
    },
    EV_VINFAST: {
      brands: ['VINFAST'],
      retentionFactor: 0.95,
      kmPenalty: 3.5,
      depreciation: [
        { maxYears: 0, rate: 0.95 },
        { maxYears: 3, rate: 0.85 },
        { maxYears: 5, rate: 0.75 },
        { maxYears: 7, rate: 0.60 },
        { maxYears: 99, rate: 0.45 }
      ]
    },
    SUV_PICKUP: {
      brands: ['FORD', 'CHEVROLET', 'MITSUBISHI'],
      retentionFactor: 0.95,
      kmPenalty: 3.5,
      depreciation: [
        { maxYears: 0, rate: 0.85 },
        { maxYears: 3, rate: 0.70 },
        { maxYears: 5, rate: 0.55 },
        { maxYears: 7, rate: 0.42 },
        { maxYears: 99, rate: 0.30 }
      ]
    },
    NICHE: {
      brands: ['NISSAN', 'PEUGEOT', 'SUBARU', 'VOLKSWAGEN', 'MAZDA'],
      retentionFactor: 0.88,
      kmPenalty: 4.0,
      depreciation: [
        { maxYears: 0, rate: 0.85 },
        { maxYears: 3, rate: 0.70 },
        { maxYears: 5, rate: 0.55 },
        { maxYears: 7, rate: 0.42 },
        { maxYears: 99, rate: 0.30 }
      ]
    },
    SMALL_CARS: {
      brands: ['SUZUKI'],
      retentionFactor: 0.97,
      kmPenalty: 2.8,
      depreciation: [
        { maxYears: 0, rate: 0.85 },
        { maxYears: 3, rate: 0.70 },
        { maxYears: 5, rate: 0.55 },
        { maxYears: 7, rate: 0.42 },
        { maxYears: 99, rate: 0.30 }
      ]
    }
  },
  defaultProfile: {
    retentionFactor: 0.90,
    kmPenalty: 3.0,
    depreciation: [
      { maxYears: 0, rate: 0.85 },
      { maxYears: 3, rate: 0.70 },
      { maxYears: 5, rate: 0.55 },
      { maxYears: 7, rate: 0.42 },
      { maxYears: 99, rate: 0.30 }
    ]
  }
};

// -------------------------------------------------------------
// PRICING PROFILES ENDPOINTS
// -------------------------------------------------------------

router.get('/pricing-profiles', protect, authorize('admin'), (req, res) => {
  try {
    if (fs.existsSync(profilesPath)) {
      const data = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
      return res.json(data);
    }
    // Return defaults if file doesn't exist
    res.json(defaultPricingProfiles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/pricing-profiles', protect, authorize('admin'), (req, res) => {
  try {
    const { groups, defaultProfile } = req.body;
    if (!groups || !defaultProfile) {
      return res.status(400).json({ message: 'Thiếu cấu hình nhóm xe hoặc cấu hình mặc định' });
    }

    const payload = { groups, defaultProfile };
    fs.writeFileSync(profilesPath, JSON.stringify(payload, null, 2), 'utf8');
    res.json({ message: 'Đã lưu cấu hình bảng giá tham chiếu mới', data: payload });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -------------------------------------------------------------
// SYSTEM CONFIG ENDPOINTS
// -------------------------------------------------------------

router.get('/config', protect, authorize('admin'), (req, res) => {
  try {
    if (fs.existsSync(systemConfigPath)) {
      const data = JSON.parse(fs.readFileSync(systemConfigPath, 'utf8'));
      return res.json(data);
    }
    res.json(defaultSystemConfig);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/config', protect, authorize('admin'), (req, res) => {
  try {
    const newConfig = { ...defaultSystemConfig, ...req.body };
    fs.writeFileSync(systemConfigPath, JSON.stringify(newConfig, null, 2), 'utf8');
    res.json({ message: 'Đã cập nhật cấu hình hệ thống thành công', data: newConfig });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -------------------------------------------------------------
// BACKUP & RESTORE ENDPOINTS
// -------------------------------------------------------------

// Lấy danh sách các bản sao lưu
router.get('/backups', protect, authorize('admin'), (req, res) => {
  try {
    const files = fs.readdirSync(backupsDir)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const filePath = path.join(backupsDir, file);
        const stats = fs.statSync(filePath);
        return {
          filename: file,
          createdAt: stats.mtime,
          sizeBytes: stats.size
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);

    res.json(files);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tạo bản sao lưu mới (Export database Collections)
router.post('/backups', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({});
    const carListings = await CarListing.find({});
    const carPriceList = await CarPriceList.find({});

    const backupData = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      collections: {
        users,
        carListings,
        carPriceList
      }
    };

    const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup_carval_${dateStr}.json`;
    const filePath = path.join(backupsDir, filename);

    fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2), 'utf8');

    res.status(201).json({
      message: 'Tạo bản sao lưu hệ thống thành công',
      filename,
      sizeBytes: fs.statSync(filePath).size
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Khôi phục hệ thống từ bản sao lưu
router.post('/backups/restore', protect, authorize('admin'), async (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename) {
      return res.status(400).json({ message: 'Vui lòng cung cấp tên tệp sao lưu' });
    }

    const filePath = path.join(backupsDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Không tìm thấy tệp sao lưu này' });
    }

    const backupData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const { collections } = backupData;

    if (!collections) {
      return res.status(400).json({ message: 'Tệp sao lưu không đúng định dạng' });
    }

    // Khôi phục bộ sưu tập Users
    if (collections.users && collections.users.length > 0) {
      await User.deleteMany({});
      await User.insertMany(collections.users);
    }

    // Khôi phục bộ sưu tập CarListings
    if (collections.carListings && collections.carListings.length > 0) {
      await CarListing.deleteMany({});
      await CarListing.insertMany(collections.carListings);
    }

    // Khôi phục bộ sưu tập CarPriceList
    if (collections.carPriceList && collections.carPriceList.length > 0) {
      await CarPriceList.deleteMany({});
      await CarPriceList.insertMany(collections.carPriceList);
    }

    res.json({ message: 'Khôi phục hệ thống thành công. Toàn bộ cơ sở dữ liệu đã được cập nhật.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tải xuống file sao lưu
router.get('/backups/download/:filename', protect, authorize('admin'), (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(backupsDir, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'Không tìm thấy tệp sao lưu' });
  }
  res.download(filePath);
});

// -------------------------------------------------------------
// NOTIFICATIONS ENDPOINT
// -------------------------------------------------------------

router.get('/notifications', protect, async (req, res) => {
  try {
    const role = req.user.role;
    const notifications = [];

    if (role === 'admin' || role === 'manager') {
      const pendingCount = await CarListing.countDocuments({ status: 'pending' });
      if (pendingCount > 0) {
        notifications.push({
          id: 'admin_pending',
          title: 'Yêu cầu bán xe mới',
          message: `Có ${pendingCount} yêu cầu bán xe đang chờ xử lý.`,
          time: new Date(),
          type: 'warning',
          link: '/internal/buy-requests'
        });
      }
      const pricingCount = await CarListing.countDocuments({ status: 'pricing' });
      if (pricingCount > 0) {
        notifications.push({
          id: 'admin_pricing',
          title: 'Chờ duyệt giá',
          message: `Có ${pricingCount} xe đã kiểm định, đang chờ duyệt giá.`,
          time: new Date(),
          type: 'info',
          link: '/internal/manage-cars'
        });
      }
    } else if (role === 'purchasing_staff') {
      const pendingCount = await CarListing.countDocuments({ status: 'pending' });
      if (pendingCount > 0) {
        notifications.push({
          id: 'staff_pending',
          title: 'Yêu cầu bán xe mới',
          message: `Có ${pendingCount} yêu cầu bán xe đang chờ bạn liên hệ.`,
          time: new Date(),
          type: 'warning',
          link: '/internal/buy-requests'
        });
      }
      const inspectedCount = await CarListing.countDocuments({ status: 'inspected' });
      if (inspectedCount > 0) {
        notifications.push({
          id: 'staff_inspected',
          title: 'Xe đã kiểm định',
          message: `Có ${inspectedCount} xe đã được kiểm định xong, hãy tiến hành định giá.`,
          time: new Date(),
          type: 'success',
          link: '/internal/manage-cars'
        });
      }
    } else if (role === 'technician') {
      const inspectCount = await CarListing.countDocuments({ status: { $in: ['contacted', 'inspecting'] } });
      if (inspectCount > 0) {
        notifications.push({
          id: 'tech_inspect',
          title: 'Chờ kiểm định',
          message: `Có ${inspectCount} xe đang chờ bạn kiểm định thực tế.`,
          time: new Date(),
          type: 'warning',
          link: '/internal/manage-cars'
        });
      }
    } else if (role === 'customer') {
      const userListings = await CarListing.find({ customer: req.user.id }).sort({ updatedAt: -1 }).limit(5);
      userListings.forEach(car => {
        let title = '';
        let message = '';
        let type = 'info';

        switch (car.status) {
          case 'pending':
            title = 'Yêu cầu đang xử lý';
            message = `Yêu cầu bán xe ${car.brand} ${car.model} của bạn đã được tiếp nhận.`;
            break;
          case 'contacted':
            title = 'Nhân viên đã liên hệ';
            message = `Nhân viên đang tiến hành xếp lịch kiểm định cho xe ${car.brand} ${car.model}.`;
            break;
          case 'inspected':
            title = 'Đã kiểm định xong';
            message = `Xe ${car.brand} ${car.model} của bạn đã được kiểm định xong. Đang chờ báo giá.`;
            type = 'success';
            break;
          case 'pricing':
            title = 'Đang xét duyệt giá';
            message = `Hệ thống đang xét duyệt giá thu mua cho xe ${car.brand} ${car.model}.`;
            break;
          case 'approved':
            title = 'Giá đã được phê duyệt';
            message = `Xe ${car.brand} ${car.model} đã có giá thu mua chính thức. Vui lòng kiểm tra!`;
            type = 'success';
            break;
          case 'published':
          case 'sold':
            title = 'Hoàn tất thu mua';
            message = `Giao dịch xe ${car.brand} ${car.model} đã hoàn tất.`;
            type = 'success';
            break;
          case 'rejected':
            title = 'Từ chối thu mua';
            message = `Yêu cầu bán xe ${car.brand} ${car.model} đã bị từ chối.`;
            type = 'error';
            break;
        }

        if (title) {
          notifications.push({
            id: `cust_${car._id}_${car.status}`,
            title,
            message,
            time: car.updatedAt,
            type,
            link: `/customer/listing/${car._id}`
          });
        }
      });
    }

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
