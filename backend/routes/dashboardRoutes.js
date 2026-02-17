const express = require("express");
const router = express.Router();

const Group = require("../models/Group");
const Expense = require("../models/Expense");
const protect = require("../middleware/authMiddleware");

/* dashboard summary */
router.get("/summary", protect, async (req, res) => {
  try {
    // Groups user belongs to
    const groups = await Group.find({
      members: req.user._id
    });

    const groupIds = groups.map(g => g._id);

    // All expenses in those groups
    const expenses = await Expense.find({
      group: { $in: groupIds }
    });

    let totalSpent = 0;
    let userBalance = 0;

    expenses.forEach(exp => {
      totalSpent += exp.amount;

      if (exp.paidBy.toString() === req.user._id.toString()) {
        userBalance += exp.amount;
      }

      exp.participants.forEach(p => {
        if (p.user.toString() === req.user._id.toString()) {
          userBalance -= p.share;
        }
      });
    });

    res.json({
      totalGroups: groups.length,
      totalExpenses: expenses.length,
      totalSpent,
      netBalance: userBalance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;