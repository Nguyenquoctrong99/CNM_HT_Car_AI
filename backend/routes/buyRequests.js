const express = require('express');
const router = express.Router();
const BuyRequest = require('../models/BuyRequest');
const { protect, authorize } = require('../middlewares/auth');

// @route   POST /api/buy-requests
// @desc    Submit a buy request
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { carId, carTitle, carPrice, customerId, customerName, customerPhone, message } = req.body;
    
    const newRequest = new BuyRequest({
      carId,
      carTitle,
      carPrice,
      customerId,
      customerName,
      customerPhone,
      message,
      status: 'pending'
    });

    const savedRequest = await newRequest.save();
    res.status(201).json(savedRequest);
  } catch (error) {
    console.error('Error creating buy request:', error);
    res.status(500).json({ message: 'Lỗi server khi tạo yêu cầu mua xe' });
  }
});

// @route   GET /api/buy-requests
// @desc    Get all buy requests (sorted by newest)
// @access  Private (staff, manager, admin)
router.get('/', protect, authorize('purchasing_staff', 'manager', 'admin'), async (req, res) => {
  try {
    const requests = await BuyRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Error fetching buy requests:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách yêu cầu' });
  }
});

// @route   GET /api/buy-requests/pending-count
// @desc    Get count of pending requests
// @access  Private (staff, manager, admin)
router.get('/pending-count', protect, authorize('purchasing_staff', 'manager', 'admin'), async (req, res) => {
  try {
    const count = await BuyRequest.countDocuments({ status: 'pending' });
    res.json({ count });
  } catch (error) {
    console.error('Error counting pending requests:', error);
    res.status(500).json({ message: 'Lỗi server khi đếm yêu cầu mới' });
  }
});

// @route   PUT /api/buy-requests/:id/status
// @desc    Update buy request status
// @access  Private (staff, manager, admin)
router.put('/:id/status', protect, authorize('purchasing_staff', 'manager', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    }

    const request = await BuyRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Không tìm thấy yêu cầu' });
    }

    request.status = status;
    const updatedRequest = await request.save();
    
    res.json(updatedRequest);
  } catch (error) {
    console.error('Error updating buy request:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật yêu cầu' });
  }
});

module.exports = router;
