const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userid: { type: String, required: true },
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  period: { type: String, required: true, enum: ['monthly', 'yearly'] },
  startDate: { type: Date, required: true },
}, {
  timestamps: true
});

// Ensure one budget per category per user
budgetSchema.index({ userid: 1, category: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);

module.exports = Budget;