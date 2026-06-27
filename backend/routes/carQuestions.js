const express = require('express');
const router = express.Router();
const CarQuestion = require('../models/CarQuestion');
const { protect } = require('../middlewares/auth');

// Optional auth middleware
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    protect(req, res, next);
  } else {
    next();
  }
};

// @route   GET /api/car-questions/car/:carId
// @desc    Get questions and replies for a specific car
// @access  Public
router.get('/car/:carId', async (req, res) => {
  try {
    const questions = await CarQuestion.find({ carId: req.params.carId })
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy bình luận' });
  }
});

// @route   POST /api/car-questions
// @desc    Submit a new question
// @access  Public / Optional Auth
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { carId, text } = req.body;
    let authorName = `Khách hàng ${Math.floor(1000 + Math.random() * 9000)}`;
    let customerId = null;

    if (req.user) {
      authorName = req.user.name || authorName;
      customerId = req.user.id;
    }

    const newQuestion = new CarQuestion({
      carId,
      customerId,
      authorName,
      text
    });

    const savedQuestion = await newQuestion.save();
    res.status(201).json(savedQuestion);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi gửi câu hỏi' });
  }
});

// @route   GET /api/car-questions/pending-count
// @desc    Get count of unanswered questions
// @access  Private (Staff)
router.get('/pending-count', protect, async (req, res) => {
  try {
    const allowedRoles = ['admin', 'manager', 'purchasing_staff', 'technician'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Không có quyền' });
    }
    
    const count = await CarQuestion.countDocuments({ status: 'unanswered' });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   GET /api/car-questions/internal
// @desc    Get all questions for management dashboard
// @access  Private (Staff)
router.get('/internal', protect, async (req, res) => {
  try {
    const allowedRoles = ['admin', 'manager', 'purchasing_staff', 'technician'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Không có quyền' });
    }
    
    const questions = await CarQuestion.find()
      .populate('carId', 'brand model year price images image')
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// @route   POST /api/car-questions/:id/reply
// @desc    Reply to a question
// @access  Private (Staff)
router.post('/:id/reply', protect, async (req, res) => {
  try {
    const allowedRoles = ['admin', 'manager', 'purchasing_staff', 'technician'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Không có quyền' });
    }

    const question = await CarQuestion.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    }

    const { text } = req.body;
    
    const reply = {
      staffId: req.user.id,
      authorName: 'STORE CAR',
      isAdmin: true,
      text
    };

    question.replies.push(reply);
    question.status = 'answered';
    await question.save();

    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi trả lời' });
  }
});

module.exports = router;
