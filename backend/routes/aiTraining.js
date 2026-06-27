// backend/routes/aiTraining.js
const express = require('express');
const router = express.Router();
const AITrainingData = require('../models/AITrainingData');
const { protect, authorize } = require('../middlewares/auth');

// Middleware: chỉ Admin mới có quyền truy cập toàn bộ module này
router.use(protect, authorize('admin'));

// GET /api/ai-training
// Lấy danh sách dữ liệu huấn luyện với bộ lọc
router.get('/', async (req, res) => {
  try {
    const { brand, year, isTrained, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (year) filter.year = Number(year);
    if (isTrained !== undefined && isTrained !== '') {
      filter.isTrained = isTrained === 'true';
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await AITrainingData.countDocuments(filter);
    const records = await AITrainingData.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    // Thống kê tổng quan
    const totalAll = await AITrainingData.countDocuments({});
    const totalTrained = await AITrainingData.countDocuments({ isTrained: true });
    const totalUntrained = await AITrainingData.countDocuments({ isTrained: false });

    res.json({
      records,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
      stats: { totalAll, totalTrained, totalUntrained },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ai-training/stats
// Lấy thống kê nhanh theo hãng xe
router.get('/stats', async (req, res) => {
  try {
    const byBrand = await AITrainingData.aggregate([
      { $group: { _id: '$brand', count: { $sum: 1 }, trained: { $sum: { $cond: ['$isTrained', 1, 0] } } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
    res.json({ byBrand });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/ai-training/:id/mark-trained
// Đánh dấu bản ghi là đã huấn luyện (isTrained = true)
router.patch('/:id/mark-trained', async (req, res) => {
  try {
    const record = await AITrainingData.findByIdAndUpdate(
      req.params.id,
      { isTrained: true },
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Không tìm thấy bản ghi' });
    res.json({ message: 'Đã gắn nhãn huấn luyện thành công', record });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/ai-training/:id/unmark-trained
// Bỏ đánh dấu huấn luyện (isTrained = false)
router.patch('/:id/unmark-trained', async (req, res) => {
  try {
    const record = await AITrainingData.findByIdAndUpdate(
      req.params.id,
      { isTrained: false },
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Không tìm thấy bản ghi' });
    res.json({ message: 'Đã bỏ nhãn huấn luyện', record });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/ai-training/:id
// Xóa một bản ghi dữ liệu huấn luyện
router.delete('/:id', async (req, res) => {
  try {
    const record = await AITrainingData.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Không tìm thấy bản ghi' });
    res.json({ message: 'Đã xóa bản ghi dữ liệu huấn luyện thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/ai-training/bulk-delete
// Xóa nhiều bản ghi cùng lúc
router.delete('/bulk', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Vui lòng cung cấp danh sách ID cần xóa' });
    }
    const result = await AITrainingData.deleteMany({ _id: { $in: ids } });
    res.json({ message: `Đã xóa ${result.deletedCount} bản ghi thành công` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
