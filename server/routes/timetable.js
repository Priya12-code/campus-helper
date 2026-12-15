const express = require('express');
const Timetable = require('../models/Timetable');
const auth = require('../middleware/auth');

const router = express.Router();

// Every route in this file needs a valid token
router.use(auth);

// GET all my classes
router.get('/', async (req, res) => {
  try {
    const classes = await Timetable.find({ user: req.user.id }).sort({ startTime: 1 });
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ADD a class
router.post('/', async (req, res) => {
  try {
    const { day, subject, startTime, endTime, room, teacher } = req.body;

    if (!day || !subject || !startTime || !endTime) {
      return res
        .status(400)
        .json({ message: 'Day, subject, start time and end time are required' });
    }

    const newClass = await Timetable.create({
      user: req.user.id,
      day,
      subject,
      startTime,
      endTime,
      room,
      teacher,
    });

    res.status(201).json(newClass);
  } catch (error) {
    res.status(400).json({ message: 'Could not add class', error: error.message });
  }
});

// EDIT a class
router.put('/:id', async (req, res) => {
  try {
    const { day, subject, startTime, endTime, room, teacher } = req.body;

    const updated = await Timetable.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { day, subject, startTime, endTime, room, teacher },
      { new: true, runValidators: true, omitUndefined: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: 'Could not update class', error: error.message });
  }
});

// DELETE a class
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Timetable.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json({ message: 'Class deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Could not delete class', error: error.message });
  }
});

module.exports = router;