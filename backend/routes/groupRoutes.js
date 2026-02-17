const express = require("express");
const Group = require("../models/Group");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// create group 
router.post("/", protect, async (req, res) => {
  try {
    const { name } = req.body;

    const group = await Group.create({
      name,
      createdBy: req.user._id,
      members: [req.user._id]
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// get a list of users from group
router.get("/", protect, async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user._id
    }).populate("members", "name email");

    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// get single group
router.get("/:groupId", protect, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate("members", "name email");

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// add member by email-id
router.put("/:groupId/add-member", protect, async (req, res) => {
  try {
    const { email } = req.body;

    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // only group creators can add members
    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only Group creator can add members" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (group.members.includes(user._id)) {
      return res.status(400).json({ message: "User already in group" });
    }

    group.members.push(user._id);
    await group.save();

    res.json(group);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// group balance & settlements
router.get("/:groupId/balance", protect, async (req, res) => {
  try {
    const Expense = require("../models/Expense");

    const group = await Group.findById(req.params.groupId)
      .populate("members");

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const expenses = await Expense.find({
      group: req.params.groupId
    });

    const balances = {};

    // initialize
    group.members.forEach(member => {
      balances[member._id.toString()] = 0;
    });

    // calculate
    expenses.forEach(expense => {
      balances[expense.paidBy.toString()] += expense.amount;

      expense.participants.forEach(participant => {
        if (participant.user) {
          balances[participant.user.toString()] -= participant.share;
        }
      });
    });

    const creditors = [];
    const debtors = [];

    for (const userId in balances) {
      if (balances[userId] > 0) {
        creditors.push({ userId, amount: balances[userId] });
      } else if (balances[userId] < 0) {
        debtors.push({ userId, amount: Math.abs(balances[userId]) });
      }
    }

    const settlements = [];

    debtors.forEach(debtor => {
      creditors.forEach(creditor => {
        if (debtor.amount > 0 && creditor.amount > 0) {
          const settleAmount = Math.min(debtor.amount, creditor.amount);

          settlements.push({
            from: debtor.userId,
            to: creditor.userId,
            amount: settleAmount
          });

          debtor.amount -= settleAmount;
          creditor.amount -= settleAmount;
        }
      });
    });

    for (let settlement of settlements) {
      const fromUser = await User.findById(settlement.from);
      const toUser = await User.findById(settlement.to);

      settlement.from = fromUser.name;
      settlement.to = toUser.name;
    }

    res.json({
      balances,
      settlements
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;