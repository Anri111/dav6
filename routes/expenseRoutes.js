import express from "express";
import Expense from "../models/Expense.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = express.Router();



router.post("/", async (req, res) => {
  try {
    const { title, amount, category } = req.body;

    if (!title || !amount || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (title.length < 3) {
      return res.status(400).json({ message: "Title too short" });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: "Amount must be positive" });
    }

    const expense = new Expense({ title, amount, category });
    await expense.save();

    res.status(201).json(expense);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;

    const skip = (page - 1) * limit;

    const expenses = await Expense.find()
      .skip(skip)
      .limit(limit);

    const total = await Expense.countDocuments();

    res.json({
      page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      data: expenses
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



router.get("/:id", validateObjectId, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.put("/:id", validateObjectId, async (req, res) => {
  try {
    const { title, amount, category } = req.body;

    const updated = await Expense.findByIdAndUpdate(
      req.params.id,
      { title, amount, category },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(updated);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



router.delete("/:id", validateObjectId, async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;