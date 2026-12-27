const express = require("express");
const Expense = require("../models/Expense");
const Person = require("../models/Person");

const router = express.Router();

// GET /api/expenses - List all expenses
router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({
      date: -1,
      createdAt: -1,
    });

    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch expenses",
    });
  }
});

// POST /api/expenses - Add an expense
router.post("/", async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body || {};

    // Validate description
    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Description is required",
      });
    }

    // Validate amount
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than zero",
      });
    }

    // Validate paidBy
    if (typeof paidBy !== "string" || !paidBy.trim()) {
      return res.status(400).json({
        success: false,
        message: "Paid by is required",
      });
    }

    // Check whether person exists
    const person = await Person.findOne({
      name: paidBy.trim(),
    });

    if (!person) {
      return res.status(400).json({
        success: false,
        message: "Person does not exist",
      });
    }

    // Create expense
    const expense = await Expense.create({
      description: description.trim(),
      amount,
      paidBy: person.name,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add expense",
    });
  }
});
// PUT /api/expenses/:id - Update an expense
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { description, amount, paidBy } = req.body || {};

    // Validate expense ID
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    // Check whether expense exists
    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    // Validate description
    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Description is required",
      });
    }

    // Validate amount
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than zero",
      });
    }

    // Validate payer
    if (typeof paidBy !== "string" || !paidBy.trim()) {
      return res.status(400).json({
        success: false,
        message: "Paid by is required",
      });
    }

    // Check whether person exists
    const person = await Person.findOne({
      name: paidBy.trim(),
    });

    if (!person) {
      return res.status(400).json({
        success: false,
        message: "Person does not exist",
      });
    }

    // Update expense
    expense.description = description.trim();
    expense.amount = amount;
    expense.paidBy = person.name;

    await expense.save();

    res.status(200).json(expense);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update expense",
    });
  }
});
// DELETE /api/expenses/:id - Delete an expense
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate expense ID
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    // Find and delete expense
    const expense = await Expense.findByIdAndDelete(id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete expense",
    });
  }
});
module.exports = router;