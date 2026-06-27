const mongoose = require('mongoose');

const ReplySchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  authorName: { type: String, required: true },
  text: { type: String, required: true },
  isAdmin: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const CarQuestionSchema = new mongoose.Schema(
  {
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CarListing',
      required: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User' // Có thể null nếu khách chưa đăng nhập
    },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
    status: {
      type: String,
      enum: ['unanswered', 'answered'],
      default: 'unanswered'
    },
    replies: [ReplySchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('CarQuestion', CarQuestionSchema);
