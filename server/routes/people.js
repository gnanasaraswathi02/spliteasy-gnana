const express = require("express");
const Person = require("../models/Person");
const Expense = require("../models/Expense");

const router = express.Router();

// GET /api/people - List all people
router.get("/", async (req, res) => {
  try {
    const people = await Person.find().sort({ name: 1 });

    res.status(200).json(people);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch people",
    });
  }
});

// POST /api/people - Add a person
router.post("/", async (req, res) => {
  try {
    const { name } = req.body || {};

    // Validate name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Person name is required",
      });
    }

    // Check for duplicate person
    const existingPerson = await Person.findOne({
      name: name.trim(),
    });

    if (existingPerson) {
      return res.status(400).json({
        success: false,
        message: "Person already exists",
      });
    }

    // Save person to MongoDB
    const person = await Person.create({
      name: name.trim(),
    });

    res.status(201).json(person);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Person already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to add person",
    });
  }
});
// DELETE /api/people/:id - Delete a person
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate person ID
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid person ID",
      });
    }

    // Check whether person exists
    const person = await Person.findById(id);

    if (!person) {
      return res.status(404).json({
        success: false,
        message: "Person not found",
      });
    }

    // Delete associated expenses
    await Expense.deleteMany({
      paidBy: person.name,
    });

    // Delete person
    await Person.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Person and associated expenses deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete person",
    });
  }
});
module.exports = router;
