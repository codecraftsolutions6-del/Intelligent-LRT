const express = require('express');
const router = express.Router();
const Notice = require('../models/Notice');
const Train = require('../models/Train');

// GET all notices
router.get('/', async (req, res) => {
  try {
    // Populate related train info and creator info
    const notices = await Notice.find().populate('relatedTrain', 'trainName trainNumber').populate('createdBy', 'name');
    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new notice
router.post('/', async (req, res) => {
  const { title, content, type, relatedTrainId, createdBy } = req.body;

  // If it's a delay or cancellation, update the train status as well
  if (type === 'Delay' || type === 'Cancellation') {
    if (!relatedTrainId) {
      return res.status(400).json({ message: 'Train ID is required for this notice type.' });
    }
    try {
      const newStatus = type === 'Delay' ? 'Delayed' : 'Cancelled';
      await Train.findByIdAndUpdate(relatedTrainId, { status: newStatus });
    } catch (err) {
      return res.status(404).json({ message: 'Train not found or failed to update.' });
    }
  }

  const notice = new Notice({
    title,
    content,
    type,
    relatedTrain: relatedTrainId,
    createdBy
  });

  try {
    const newNotice = await notice.save();
    res.status(201).json(newNotice);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a notice
router.delete('/:id', async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Cannot find notice' });
    }
    res.json({ message: 'Deleted Notice' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
