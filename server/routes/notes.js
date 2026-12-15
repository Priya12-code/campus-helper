const express = require('express');
const Note = require('../models/Note');
const auth = require('../middleware/auth');

const router = express.Router();

// Every route in this file needs a valid token
router.use(auth);

// Makes user text safe to use inside a search
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET all notes (optional filters: ?subject=DBMS  and  ?search=unit)
router.get('/', async (req, res) => {
  try {
    const filter = {};

    if (req.query.subject) {
      filter.subject = new RegExp('^' + escapeRegex(req.query.subject) + '$', 'i');
    }
    if (req.query.search) {
      filter.title = new RegExp(escapeRegex(req.query.search), 'i');
    }

    const notes = await Note.find(filter)
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET the list of subjects (for the filter dropdown later)
router.get('/subjects', async (req, res) => {
  try {
    const subjects = await Note.distinct('subject');
    res.json(subjects.sort());
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ADD a note
router.post('/', async (req, res) => {
  try {
    const { title, subject, description, link } = req.body;

    if (!title || !subject || !link) {
      return res.status(400).json({ message: 'Title, subject and link are required' });
    }
    if (!/^https?:\/\//i.test(link)) {
      return res.status(400).json({ message: 'Link must start with http:// or https://' });
    }

    const note = await Note.create({
      title,
      subject,
      description,
      link,
      uploadedBy: req.user.id,
    });

    await note.populate('uploadedBy', 'name');
    res.status(201).json(note);
  } catch (error) {
    res.status(400).json({ message: 'Could not add note', error: error.message });
  }
});

// DELETE a note (only the owner or an admin)
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const isOwner = note.uploadedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You can only delete your own notes' });
    }

    await note.deleteOne();
    res.json({ message: 'Note deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Could not delete note', error: error.message });
  }
});

module.exports = router;