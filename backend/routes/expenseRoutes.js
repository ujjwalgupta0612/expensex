const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const Group = require("../models/Group");
const protect = require("../middleware/authMiddleware");

/* create expense report equal or custom split  */
router.post("/", protect, async (req, res) => {
  try {
    const { groupId, description, amount, paidBy, participants } = req.body;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const isMember = group.members.some(
      member => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: "Not authorized for this group" });
    }

    let finalParticipants = [];

    if (Array.isArray(participants) && participants.length > 0) {
      const totalShare = participants.reduce(
        (sum, p) => sum + Number(p.share),
        0
      );

      if (Number(totalShare) !== Number(amount)) {
        return res.status(400).json({
          message: "Total shares must equal expense amount"
        });
      }

      finalParticipants = participants;

    } else {
      const membersCount = group.members.length;
      const shareAmount = amount / membersCount;

      finalParticipants = group.members.map((memberId) => ({
        user: memberId,
        share: shareAmount
      }));
    }

    const expense = await Expense.create({
      group: groupId,
      description,
      amount,
      paidBy: paidBy || req.user._id,
      participants: finalParticipants
    });

    res.status(201).json(expense);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

/* expense details by group */
router.get("/", protect, async (req, res) => {
  try {
    const { group } = req.query;

    const expenses = await Expense.find({ group })
      .populate("paidBy", "name")
      .populate("participants.user", "name");

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;