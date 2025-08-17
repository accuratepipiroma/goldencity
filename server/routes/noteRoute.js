const express = require('express');
const {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote
} = require('../controllers/noteController');
const { validateNote } = require('../middleware/validator');

const router = express.Router();

/**
 * Notes API Routes (2025)
 * 
 * RESTful endpoints for CRUD operations on notes.
 * Connected to MongoDB Atlas for persistent storage.
 */

// @route   POST /api/notes
// @desc    Create a new note
// @access  Public
router.post('/', validateNote, createNote);

// @route   GET /api/notes
// @desc    Get all notes
// @access  Public
router.get('/', getAllNotes);

// @route   GET /api/notes/test
// @desc    Test endpoint for frontend connectivity
// @access  Public
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Frontend-Backend connection working!',
    timestamp: new Date().toISOString(),
    cors: req.headers.origin || 'No origin header'
  });
});

// @route   POST /api/notes/test
// @desc    Test POST endpoint for frontend
// @access  Public
router.post('/test', (req, res) => {
  console.log('🧪 [TEST POST] Request received!');
  console.log('🧪 [TEST POST] Body:', req.body);
  console.log('🧪 [TEST POST] Headers:', req.headers);
  
  res.json({
    success: true,
    message: 'POST test successful!',
    receivedData: req.body,
    timestamp: new Date().toISOString()
  });
});

// @route   GET /api/notes/:id
// @desc    Get note by ID
// @access  Public
router.get('/:id', getNoteById);

// @route   PUT /api/notes/:id
// @desc    Update note by ID
// @access  Public
router.put('/:id', validateNote, updateNote);

// @route   DELETE /api/notes/:id
// @desc    Delete note by ID
// @access  Public
router.delete('/:id', deleteNote);

module.exports = router;