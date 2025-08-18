const Note = require('../models/NoteModel');
const mongoose = require('mongoose');
const { recordNotesOperation, updateNotesCount, setDatabaseStatus } = require('../config/metrics');

/**
 * Create a new note in MongoDB Atlas
 * 
 * @route POST /api/notes
 * @access Public
 */
const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    
    const note = await Note.create({
      title,
      content
    });
    
    // Record metrics
    recordNotesOperation('create', true);
    
    // Update total count
    const totalNotes = await Note.countDocuments();
    updateNotesCount(totalNotes);
    
    res.status(201).json({
      success: true,
      data: note,
      message: 'Note created successfully'
    });
  } catch (error) {
    // Record failed operation
    recordNotesOperation('create', false);
    
    // Handle MongoDB validation errors
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map(val => val.message).join(', ');
      error.message = message;
      error.status = 400;
    }
    next(error);
  }
};

/**
 * Get all notes from MongoDB Atlas
 * 
 * @route GET /api/notes
 * @access Public
 */
const getAllNotes = async (req, res, next) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 }); // Most recent first
    
    res.json({
      success: true,
      data: notes,
      count: notes.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single note by ID from MongoDB Atlas
 * 
 * @route GET /api/notes/:id
 * @access Public
 */
const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: note
    });
  } catch (error) {
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    next(error);
  }
};

/**
 * Update a note in MongoDB Atlas
 * 
 * @route PUT /api/notes/:id
 * @access Public
 */
const updateNote = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        error: {
          message: 'Database connection unavailable. Please ensure MongoDB Atlas is configured and running.',
          code: 'DATABASE_UNAVAILABLE'
        }
      });
    }
    
    const { title, content } = req.body;
    
    let note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    
    note = await Note.findByIdAndUpdate(req.params.id, { title, content }, {
      new: true,
      runValidators: true
    });
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: note,
      message: 'Note updated successfully'
    });
  } catch (error) {
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map(val => val.message).join(', ');
      error.message = message;
      error.status = 400;
    }
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    next(error);
  }
};

/**
 * Delete a note from MongoDB Atlas
 * 
 * @route DELETE /api/notes/:id
 * @access Public
 */
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: note,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    next(error);
  }
};

module.exports = {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote
};