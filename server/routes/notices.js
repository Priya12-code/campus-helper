const express = require('express');
const Notice = require('../models/Notice');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Every route in this file needs a valid token
router.use(auth);

// GET notices (everyone logged in). Optional: ?limit=3 for the latest 3
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 0, 50);

    let query = Notice.find().populate('postedBy', 'name').sort({ createdAt: -1 });
    if (limit > 0) query = query.limit(limit);

    const notices = await query;
    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST a notice (admin only)
router.post('/', admin, async (req, res) => {
  try {
    const { title, body } = req.body;

    if (!title || !body) {
      return res.status(400).json({ message: 'Title and body are required' });
    }

    const notice = await Notice.create({ title, body, postedBy: req.user.id });
    await notice.populate('postedBy', 'name');

    res.status(201).json(notice);
  } catch (error) {
    res.status(400).json({ message: 'Could not post notice', error: error.message });
  }
});

// DELETE a notice (admin only)
router.delete('/:id', admin, async (req, res) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    res.json({ message: 'Notice deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Could not delete notice', error: error.message });
  }
});

module.exports = router;