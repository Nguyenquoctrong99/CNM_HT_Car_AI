// backend/seedAITrainingData.js
// Script tạo dữ liệu mẫu cho AITrainingData
// Chạy: node seedAITrainingData.js

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const AITrainingData = require('./models/AITrainingData');
const CarListing = require('./models/CarListing');

const sampleRecords = [
  // === NHÓM TOYOTA (JAPAN_PREMIUM) ===
  { brand: 'TOYOTA', model: 'Camry', version: '2.5Q', year: 2020, mileage: 45000, km: 45000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 18, marketPrice: 980000000, finalSoldPrice: 950000000, actualPrice: 950000000, isTrained: true },
  { brand: 'TOYOTA', model: 'Fortuner', version: '2.7AT 4x2', year: 2019, mileage: 72000, km: 72000, condition: 'good', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'fair', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 22, marketPrice: 870000000, finalSoldPrice: 850000000, actualPrice: 850000000, isTrained: true },
  { brand: 'TOYOTA', model: 'Vios', version: '1.5E CVT', year: 2021, mileage: 28000, km: 28000, condition: 'excellent', location: 'Đà Nẵng', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 10, marketPrice: 480000000, finalSoldPrice: 465000000, actualPrice: 465000000, isTrained: true },
  { brand: 'TOYOTA', model: 'Corolla Cross', version: '1.8HV', year: 2022, mileage: 15000, km: 15000, condition: 'excellent', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 5, marketPrice: 820000000, finalSoldPrice: 805000000, actualPrice: 805000000, isTrained: false },
  { brand: 'TOYOTA', model: 'Innova', version: '2.0E MT', year: 2018, mileage: 98000, km: 98000, condition: 'fair', location: 'Cần Thơ', engineCondition: 'fair', chassisCondition: 'fair', interiorCondition: 'fair', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 35, marketPrice: 560000000, finalSoldPrice: 530000000, actualPrice: 530000000, isTrained: true },
  { brand: 'TOYOTA', model: 'Hilux', version: '2.8AT 4x4', year: 2020, mileage: 55000, km: 55000, condition: 'good', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 20, marketPrice: 750000000, actualPrice: 735000000, isTrained: false },

  // === NHÓM HONDA (JAPAN_PREMIUM) ===
  { brand: 'HONDA', model: 'CR-V', version: '1.5L Turbo', year: 2019, mileage: 62000, km: 62000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 25, marketPrice: 820000000, finalSoldPrice: 800000000, actualPrice: 800000000, isTrained: true },
  { brand: 'HONDA', model: 'Civic', version: 'RS 1.5L', year: 2022, mileage: 18000, km: 18000, condition: 'excellent', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 7, marketPrice: 750000000, actualPrice: 730000000, isTrained: false },
  { brand: 'HONDA', model: 'City', version: 'TOP 1.5L', year: 2021, mileage: 32000, km: 32000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 14, marketPrice: 470000000, finalSoldPrice: 458000000, actualPrice: 458000000, isTrained: true },
  { brand: 'HONDA', model: 'HR-V', version: 'L 1.8L', year: 2018, mileage: 85000, km: 85000, condition: 'fair', location: 'Đà Nẵng', engineCondition: 'fair', chassisCondition: 'good', interiorCondition: 'fair', exteriorCondition: 'fair', accidentFlood: 'Có', wearPercentage: 38, marketPrice: 480000000, finalSoldPrice: 440000000, actualPrice: 440000000, isTrained: true },

  // === NHÓM HYUNDAI (KOREA_CHINA) ===
  { brand: 'HYUNDAI', model: 'Tucson', version: '2.0AT 2WD', year: 2020, mileage: 48000, km: 48000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 19, marketPrice: 720000000, finalSoldPrice: 700000000, actualPrice: 700000000, isTrained: true },
  { brand: 'HYUNDAI', model: 'Accent', version: '1.4AT', year: 2021, mileage: 25000, km: 25000, condition: 'excellent', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 9, marketPrice: 450000000, actualPrice: 438000000, isTrained: false },
  { brand: 'HYUNDAI', model: 'Santa Fe', version: '2.2D Premium', year: 2019, mileage: 68000, km: 68000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'fair', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 28, marketPrice: 850000000, finalSoldPrice: 820000000, actualPrice: 820000000, isTrained: true },

  // === NHÓM KIA (KOREA_CHINA) ===
  { brand: 'KIA', model: 'Seltos', version: '1.4T Premium', year: 2021, mileage: 30000, km: 30000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 12, marketPrice: 620000000, actualPrice: 605000000, isTrained: false },
  { brand: 'KIA', model: 'Cerato', version: '2.0AT Luxury', year: 2020, mileage: 42000, km: 42000, condition: 'good', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 17, marketPrice: 540000000, finalSoldPrice: 525000000, actualPrice: 525000000, isTrained: true },
  { brand: 'KIA', model: 'Sportage', version: '2.0AT 2WD', year: 2018, mileage: 90000, km: 90000, condition: 'fair', location: 'Đà Nẵng', engineCondition: 'fair', chassisCondition: 'fair', interiorCondition: 'fair', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 40, marketPrice: 490000000, finalSoldPrice: 460000000, actualPrice: 460000000, isTrained: true },

  // === NHÓM MERCEDES-BENZ (GERMAN_LUXURY) ===
  { brand: 'MERCEDES-BENZ', model: 'C200', version: 'Avantgarde', year: 2020, mileage: 38000, km: 38000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 15, marketPrice: 1350000000, finalSoldPrice: 1320000000, actualPrice: 1320000000, isTrained: true },
  { brand: 'MERCEDES-BENZ', model: 'GLC 200', version: 'AMG', year: 2021, mileage: 22000, km: 22000, condition: 'excellent', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 8, marketPrice: 1980000000, actualPrice: 1950000000, isTrained: false },
  { brand: 'MERCEDES-BENZ', model: 'E300', version: 'AMG', year: 2019, mileage: 58000, km: 58000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 24, marketPrice: 1750000000, finalSoldPrice: 1700000000, actualPrice: 1700000000, isTrained: true },

  // === NHÓM BMW (GERMAN_LUXURY) ===
  { brand: 'BMW', model: '320i', version: 'Sport Line', year: 2021, mileage: 26000, km: 26000, condition: 'excellent', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 10, marketPrice: 1450000000, actualPrice: 1420000000, isTrained: false },
  { brand: 'BMW', model: 'X5', version: 'xDrive40i', year: 2019, mileage: 65000, km: 65000, condition: 'good', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 26, marketPrice: 2800000000, finalSoldPrice: 2720000000, actualPrice: 2720000000, isTrained: true },

  // === NHÓM VINFAST (EV) ===
  { brand: 'VINFAST', model: 'VF8', version: 'Plus', year: 2023, mileage: 12000, km: 12000, condition: 'excellent', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 3, marketPrice: 960000000, actualPrice: 940000000, isTrained: false },
  { brand: 'VINFAST', model: 'VF6', version: 'Plus', year: 2023, mileage: 8000, km: 8000, condition: 'excellent', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 2, marketPrice: 650000000, actualPrice: 638000000, isTrained: false },
  { brand: 'VINFAST', model: 'VF e34', version: '', year: 2022, mileage: 35000, km: 35000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 15, marketPrice: 520000000, finalSoldPrice: 505000000, actualPrice: 505000000, isTrained: true },

  // === NHÓM MAZDA (NICHE) ===
  { brand: 'MAZDA', model: 'CX-5', version: '2.0AT Luxury', year: 2020, mileage: 50000, km: 50000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 20, marketPrice: 720000000, finalSoldPrice: 700000000, actualPrice: 700000000, isTrained: true },
  { brand: 'MAZDA', model: 'Mazda3', version: '1.5L Luxury', year: 2021, mileage: 28000, km: 28000, condition: 'good', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 11, marketPrice: 560000000, actualPrice: 548000000, isTrained: false },
  { brand: 'MAZDA', model: 'CX-8', version: '2.5AT AWD', year: 2019, mileage: 75000, km: 75000, condition: 'fair', location: 'Đà Nẵng', engineCondition: 'fair', chassisCondition: 'good', interiorCondition: 'fair', exteriorCondition: 'fair', accidentFlood: 'Không', wearPercentage: 32, marketPrice: 780000000, finalSoldPrice: 745000000, actualPrice: 745000000, isTrained: true },

  // === NHÓM FORD (SUV_PICKUP) ===
  { brand: 'FORD', model: 'Ranger', version: 'Wildtrak 2.0L 4x4', year: 2020, mileage: 60000, km: 60000, condition: 'good', location: 'HCM', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 24, marketPrice: 680000000, finalSoldPrice: 660000000, actualPrice: 660000000, isTrained: true },
  { brand: 'FORD', model: 'Everest', version: 'Titanium 2.0L 4x2', year: 2021, mileage: 35000, km: 35000, condition: 'good', location: 'Hà Nội', engineCondition: 'good', chassisCondition: 'good', interiorCondition: 'good', exteriorCondition: 'good', accidentFlood: 'Không', wearPercentage: 13, marketPrice: 980000000, actualPrice: 960000000, isTrained: false },

  // === DỮ LIỆU NHIỄU / KÉM CHẤT LƯỢNG (cần xem xét xóa) ===
  { brand: 'TOYOTA', model: 'Camry', version: '2.0E', year: 2015, mileage: 180000, km: 180000, condition: 'poor', location: 'HCM', engineCondition: 'poor', chassisCondition: 'poor', interiorCondition: 'poor', exteriorCondition: 'poor', accidentFlood: 'Có', wearPercentage: 75, marketPrice: 320000000, actualPrice: 280000000, isTrained: false },
  { brand: 'HONDA', model: 'City', version: '1.5MT', year: 2014, mileage: 145000, km: 145000, condition: 'poor', location: 'Bình Dương', engineCondition: 'poor', chassisCondition: 'fair', interiorCondition: 'poor', exteriorCondition: 'poor', accidentFlood: 'Có', wearPercentage: 68, actualPrice: 195000000, isTrained: false },
];

async function seedAITrainingData() {
  try {
    await connectDB();
    console.log('✅ MongoDB connected');

    // Đếm số bản ghi hiện có
    const existingCount = await AITrainingData.countDocuments();
    console.log(`📊 Hiện có ${existingCount} bản ghi trong AITrainingData`);

    if (existingCount >= sampleRecords.length) {
      console.log('⚠️  Đã có đủ dữ liệu mẫu. Xóa và tạo lại? (Ctrl+C để hủy)');
    }

    // Thêm dữ liệu mẫu (upsert theo brand+model+year để tránh trùng lặp)
    let inserted = 0;
    for (const record of sampleRecords) {
      const existing = await AITrainingData.findOne({
        brand: record.brand,
        model: record.model,
        year: record.year,
        mileage: record.mileage,
      });
      if (!existing) {
        await AITrainingData.create(record);
        inserted++;
        console.log(`  ➕ Thêm: ${record.brand} ${record.model} ${record.year} - ${record.actualPrice?.toLocaleString()} đ`);
      } else {
        console.log(`  ⏭️  Bỏ qua (đã có): ${record.brand} ${record.model} ${record.year}`);
      }
    }

    // Đồng bộ từ CarListings đã hoàn thành (nếu có)
    const completedListings = await CarListing.find({
      status: { $in: ['approved', 'published', 'sold'] },
      'technical.inspectedBy': { $exists: true, $ne: null },
    });
    console.log(`\n🔄 Tìm thấy ${completedListings.length} CarListing đã hoàn thành để đồng bộ...`);
    for (const listing of completedListings) {
      const alreadyLinked = await AITrainingData.findOne({ sourceListing: listing._id });
      if (!alreadyLinked) {
        await AITrainingData.create({
          brand: listing.brand,
          model: listing.model,
          version: listing.version || '',
          year: listing.year,
          mileage: listing.mileage,
          km: listing.mileage,
          condition: listing.condition || 'good',
          location: listing.location || 'HCM',
          marketPrice: listing.suggestedPrice || listing.desiredPrice,
          finalSoldPrice: listing.status === 'sold' ? listing.price : undefined,
          engineCondition: listing.technical?.engineCondition || 'good',
          chassisCondition: listing.technical?.chassisCondition || 'good',
          interiorCondition: listing.technical?.interiorCondition || 'good',
          exteriorCondition: listing.technical?.exteriorCondition || 'good',
          accidentFlood: (listing.technical?.hasAccident || listing.technical?.hasFlooded) ? 'Có' : 'Không',
          wearPercentage: listing.technical?.wearAndTearPercent || 0,
          actualPrice: listing.price || listing.suggestedPrice || listing.desiredPrice,
          sourceListing: listing._id,
          isTrained: false,
        });
        inserted++;
        console.log(`  ➕ Đồng bộ từ CarListing: ${listing.brand} ${listing.model} ${listing.year}`);
      }
    }

    const finalCount = await AITrainingData.countDocuments();
    console.log(`\n✅ Hoàn tất! Tổng bản ghi trong AITrainingData: ${finalCount} (thêm mới: ${inserted})`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Lỗi khi seed dữ liệu:', err);
    process.exit(1);
  }
}

seedAITrainingData();
