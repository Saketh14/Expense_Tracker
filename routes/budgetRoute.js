const express = require('express');
const Budget = require('../models/Budget');
const router = express.Router();

// Add or update budget
router.post('/set-budget', async (req, res) => {
  try {
    const { userid, category, amount, period } = req.body;
    
    // Using upsert to either create new or update existing budget
    await Budget.findOneAndUpdate(
      { userid, category },
      { 
        userid,
        category,
        amount,
        period,
        startDate: new Date()
      },
      { upsert: true, new: true }
    );
    
    res.send('Budget updated successfully');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all budgets for a user
router.get('/get-budgets', async (req, res) => {
  try {
    const { userid } = req.query;
    const budgets = await Budget.find({ userid });
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;