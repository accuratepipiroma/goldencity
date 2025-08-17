const mongoose = require('mongoose');

/**
 * MongoDB Note Schema (2025)
 * 
 * Defines the structure for notes stored in MongoDB Atlas.
 * Includes validation and automatic timestamps.
 */
const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxLength: [100, 'Title cannot exceed 100 characters'],
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    maxLength: [1000, 'Content cannot exceed 1000 characters'],
    trim: true
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt automatically
  toJSON: { 
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

/**
 * Note Model
 * 
 * MongoDB model for CRUD operations on notes.
 * Connected to goldencity-notes database in Atlas.
 */
module.exports = mongoose.model('Note', noteSchema);
