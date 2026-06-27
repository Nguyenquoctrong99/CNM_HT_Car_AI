// backend/routes/carPriceList.js
// API endpoint để tra cứu giá niêm yết xe mới (Master Data)

const express = require('express');
const router = express.Router();
const CarPriceList = require('../models/CarPriceList');
const { protect, authorize } = require('../middlewares/auth');

// GET /api/price-list?brand=Toyota&model=Vios&version=1.5G CVT
// Tra cứu giá niêm yết theo brand, model, version hoặc tìm kiếm chung
router.get('/', async (req, res) => {
  try {
    const { brand, model, version, q } = req.query;
    const filter = {};

    if (q) {
      // Tìm kiếm chung trên brand, model, version
      filter.$or = [
        { brand: { $regex: q, $options: 'i' } },
        { model: { $regex: q, $options: 'i' } },
        { version: { $regex: q, $options: 'i' } }
      ];
    } else {
      if (brand) filter.brand = { $regex: new RegExp(`^${brand}$`, 'i') };
      if (model) filter.model = { $regex: new RegExp(`^${model}$`, 'i') };
      if (version) filter.version = { $regex: new RegExp(version, 'i') };
    }

    const results = await CarPriceList.find(filter)
      .sort({ brand: 1, model: 1, version: 1 });

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/price-list/lookup
// Tra cứu chính xác 1 dòng xe → trả về priceNew
// Query: ?brand=Toyota&model=Vios&version=1.5G CVT
router.get('/lookup', async (req, res) => {
  try {
    const { brand, model, version } = req.query;

    if (!brand || !model) {
      return res.status(400).json({ message: 'Cần ít nhất brand và model' });
    }

    // Ưu tiên tìm chính xác brand + model + version
    let record = null;
    if (version) {
      record = await CarPriceList.findOne({
        brand: { $regex: new RegExp(`^${brand}$`, 'i') },
        model: { $regex: new RegExp(`^${model}$`, 'i') },
        version: { $regex: new RegExp(`^${version}$`, 'i') },
      });
    }

    // Nếu không tìm thấy chính xác version, lấy giá trung bình của tất cả version cùng model
    if (!record) {
      const allVersions = await CarPriceList.find({
        brand: { $regex: new RegExp(`^${brand}$`, 'i') },
        model: { $regex: new RegExp(`^${model}$`, 'i') },
      });

      if (allVersions.length === 0) {
        return res.json({ found: false, priceNew: null, message: 'Không tìm thấy dữ liệu giá niêm yết cho dòng xe này' });
      }

      const avgPrice = Math.round(allVersions.reduce((sum, v) => sum + v.priceNew, 0) / allVersions.length);
      return res.json({
        found: true,
        exact: false,
        priceNew: avgPrice,
        versionsAvailable: allVersions.map(v => ({ version: v.version, priceNew: v.priceNew })),
        message: `Không tìm thấy version chính xác. Giá trung bình của ${allVersions.length} phiên bản: ${avgPrice.toLocaleString()} VNĐ`
      });
    }

    return res.json({
      found: true,
      exact: true,
      priceNew: record.priceNew,
      brand: record.brand,
      model: record.model,
      version: record.version,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/price-list/brands
// Lấy danh sách tất cả brand có trong bảng giá
router.get('/brands', async (req, res) => {
  try {
    const brands = await CarPriceList.distinct('brand');
    res.json(brands);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/price-list
// Thêm bản ghi giá xe mới (Chỉ Admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { brand, model, version, priceNew, yearApplicable, source, note } = req.body;
    if (!brand || !model || !priceNew) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ Hãng xe, Dòng xe và Giá niêm yết' });
    }

    const newRecord = await CarPriceList.create({
      brand,
      model,
      version: version || '',
      priceNew,
      yearApplicable: yearApplicable || new Date().getFullYear(),
      source: source || 'manual',
      note: note || ''
    });

    res.status(201).json(newRecord);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/price-list/:id
// Cập nhật bản ghi giá xe (Chỉ Admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { brand, model, version, priceNew, yearApplicable, source, note } = req.body;
    const record = await CarPriceList.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy dòng xe này trong danh mục' });
    }

    if (brand) record.brand = brand;
    if (model) record.model = model;
    if (version !== undefined) record.version = version;
    if (priceNew !== undefined) record.priceNew = priceNew;
    if (yearApplicable) record.yearApplicable = yearApplicable;
    if (source) record.source = source;
    if (note !== undefined) record.note = note;

    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/price-list/:id
// Xóa bản ghi giá xe (Chỉ Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const record = await CarPriceList.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy dòng xe này' });
    }

    await CarPriceList.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa dòng xe khỏi danh mục thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
