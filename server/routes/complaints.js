const express = require('express');
const Complaint = require('../models/Complaint');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Every route in this file needs a valid token
router.use(auth);

const STATUSES = ['pending', 'in-progress', 'solved'];

// GET my complaints
router.get('/mine', async (req, res) => {
  try {
    const complaints = await Complaint.find({ raisedBy: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET all complaints (admin only, optional filter: ?status=pending)
router.get('/all', admin, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const complaints = await Complaint.find(filter)
      .populate('raisedBy', 'name email branch year')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// RAISE a complaint
router.post('/', async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // status is never taken from the request, it always starts as pending
    const complaint = await Complaint.create({
      title,
      description,
      category,
      raisedBy: req.user.id,
    });

    res.status(201).json(complaint);
  } catch (error) {
    res.status(400).json({ message: 'Could not raise complaint', error: error.message });
  }
});

// CHANGE the status (admin only)
router.put('/:id/status', admin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ message: 'Status must be pending, in-progress or solved' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json(complaint);
  } catch (error) {
    res.status(400).json({ message: 'Could not update status', error: error.message });
  }
});

module.exports = router;