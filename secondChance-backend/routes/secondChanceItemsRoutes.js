const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const {connectToDatabase} = require('../models/db');
const logger = require('../logger');

// Define the upload directory path
const directoryPath = 'public/images';

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, directoryPath); // Specify the upload directory
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname); // Use the original file name
  },
});

const upload = multer({ storage: storage });


// Get all secondChanceItems
router.get('/', async (req, res, next) => {
    logger.info('/ called');
    try {
        // Task 1: Retrieve the database connection from db.js
        const db = await connectToDatabase();

        // Task 2: Retrieve the secondChanceItems collection
        const collection = db.collection("secondChanceItems");

        // Task 3: Fetch all secondChanceItems as a JSON array
        const secondChanceItems = await collection.find({}).toArray();

        // Task 4: Return the secondChanceItems array
        res.json(secondChanceItems);
    } catch (e) {
        logger.error('oops something went wrong', e);
        next(e);
    }
});

// Add a new item
router.post('/', upload.single('file'), async (req, res, next) => {
    try {
        // Task 1: Retrieve the database connection from db.js
        const db = await connectToDatabase();

        // Task 2: Retrieve the secondChanceItems collection
        const collection = db.collection("secondChanceItems");

        // Task 3: Create a new secondChanceItem from the request body
        let secondChanceItem = req.body;

        // Task 4: Get the last id, increment it by 1, and set it to the new secondChanceItem
        const lastItemQuery = await collection.find().sort({ 'id': -1 }).limit(1);
        await lastItemQuery.forEach(item => {
            secondChanceItem.id = (parseInt(item.id, 10) + 1).toString();
        });
        if (!secondChanceItem.id) {
            secondChanceItem.id = '1';
        }

        // Task 5: Set the current date in the new item
        const date_added = Math.floor(new Date().getTime() / 1000);
        secondChanceItem.date_added = date_added;

        // Task 7: Attach uploaded filename from multer (saved to public/images)
        if (req.file) {
            secondChanceItem.image = `/images/${req.file.filename}`;
        }

        // Task 6: Add the secondChanceItem to the database
        const insertResult = await collection.insertOne(secondChanceItem);

        res.status(201).json({
            _id: insertResult.insertedId,
            ...secondChanceItem
        });
    } catch (e) {
        next(e);
    }
});

// Get a single secondChanceItem by ID
router.get('/:id', async (req, res, next) => {
    try {
        // Task 1: Retrieve the database connection from db.js
        const db = await connectToDatabase();

        // Task 2: Retrieve the secondChanceItems collection
        const collection = db.collection("secondChanceItems");

        // Task 3: Find a specific secondChanceItem by ID
        const id = req.params.id;
        const secondChanceItem = await collection.findOne({ id: id });

        // Task 4: Return JSON or a 404 message if not found
        if (!secondChanceItem) {
            return res.status(404).send("secondChanceItem not found");
        }

        res.json(secondChanceItem);
    } catch (e) {
        next(e);
    }
});

// Update and existing item
router.put('/:id', async (req, res, next) => {
    try {
        // Task 1: Retrieve the database connection from db.js
        const db = await connectToDatabase();

        // Task 2: Retrieve the secondChanceItems collection
        const collection = db.collection("secondChanceItems");

        // Task 3: Check if the secondChanceItem exists
        const id = req.params.id;
        const secondChanceItem = await collection.findOne({ id });

        if (!secondChanceItem) {
            logger.error('secondChanceItem not found');
            return res.status(404).json({ error: "secondChanceItem not found" });
        }

        // Task 4: Update attributes and derived fields
        secondChanceItem.category = req.body.category;
        secondChanceItem.condition = req.body.condition;
        secondChanceItem.age_days = Number(req.body.age_days);
        secondChanceItem.description = req.body.description;
        secondChanceItem.age_years = Number((secondChanceItem.age_days / 365).toFixed(1));
        secondChanceItem.updatedAt = new Date();

        const updatepreloveItem = await collection.findOneAndUpdate(
            { id },
            { $set: secondChanceItem },
            { returnDocument: 'after' }
        );

        // Task 5: Send confirmation
        if (updatepreloveItem) {
            res.json({ "uploaded": "success" });
        } else {
            res.json({ "uploaded": "failed" });
        }
    } catch (e) {
        next(e);
    }
});

// Delete an existing item
router.delete('/:id', async (req, res, next) => {
    try {
        // Task 1: Retrieve the database connection from db.js
        const db = await connectToDatabase();

        // Task 2: Retrieve the secondChanceItems collection
        const collection = db.collection("secondChanceItems");

        // Task 3: Check if the secondChanceItem exists
        const id = req.params.id;
        const secondChanceItem = await collection.findOne({ id });

        if (!secondChanceItem) {
            logger.error('secondChanceItem not found');
            return res.status(404).json({ error: "secondChanceItem not found" });
        }

        // Task 4: Delete the document and return confirmation
        await collection.deleteOne({ id });
        res.json({ "deleted": "success" });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
