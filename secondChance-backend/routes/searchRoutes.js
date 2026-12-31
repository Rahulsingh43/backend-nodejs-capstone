const express = require('express');
const router = express.Router();
const {connectToDatabase} = require('../models/db');

// Search for gifts
router.get('/', async (req, res, next) => {
  try {
    // Task 1: Connect to MongoDB
    const db = await connectToDatabase();
    const collection = db.collection('secondChanceItems');

    const query = {};

    // Task 2: Check if name exists and is not empty (case-insensitive substring match)
    if (req.query.name && req.query.name.trim() !== '') {
      query.name = { $regex: req.query.name.trim(), $options: 'i' };
    }

    // Task 3: Add remaining filters only when provided
    if (req.query.category && req.query.category.trim() !== '') {
      query.category = req.query.category.trim();
    }

    if (req.query.condition && req.query.condition.trim() !== '') {
      query.condition = req.query.condition.trim();
    }

    if (req.query.age_years !== undefined && req.query.age_years !== '') {
      const maxAge = parseInt(req.query.age_years, 10);
      if (!Number.isNaN(maxAge)) {
        query.age_years = { $lte: maxAge };
      }
    }

    // Task 4: Fetch filtered items
    const items = await collection.find(query).toArray();
    res.json(items);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
