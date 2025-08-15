const express = require("express");
const Transaction = require("../models/Transaction");
const router = express.Router();
const moment = require("moment");

// Add transaction route (POST)
router.post("/add-transaction", async function (req, res) {
  try {
    const newtransaction = new Transaction(req.body);
    await newtransaction.save();
    res.send("Transaction Added Successfully");
  } catch (error) {
    res.status(500).json(error);
  }
});

// Edit transaction route (POST)
router.post("/edit-transaction", async function (req, res) {
  try {
    await Transaction.findOneAndUpdate({_id : req.body.transactionId} , req.body.payload)
    res.send("Transaction Updated Successfully");
  } catch (error) {
    res.status(500).json(error);
  }
});

// Delete transaction route (POST)
router.post("/delete-transaction", async function (req, res) {
  try {
    await Transaction.findOneAndDelete({_id : req.body.transactionId})
    res.send("Transaction Deleted Successfully"); // Fixed success message
  } catch (error) {
    res.status(500).json(error);
  }
});

// Get all transactions route (GET)
router.get("/get-all-transactions", async (req, res) => {
  try {
    const { type, userid } = req.query;
    console.log('Query parameters:', { type, userid });

    // Build query
    const query = { userid };
    
    // Add type filter if not 'all'
    if (type && type !== 'all') {
      query.type = type;
    }

    console.log('MongoDB query:', query);

    // Get all transactions for the user
    const transactions = await Transaction.find(query).sort({ date: -1 });
    console.log('Found transactions:', transactions.length);

    res.json(transactions);
  } catch (error) {
    console.error('Error in get-all-transactions:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;