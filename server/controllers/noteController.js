const Note = require('../models/Note');

let notes = [];
let nextId = 1;

const generateId = () => nextId++;
const findNoteById = (id) => notes.find(note => note.id === parseInt(id));
const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const note = new Note(generateId(), title, content);
    
    notes.push(note);
    
    res.status(201).json({
      success: true,
      data: note.toJSON(),
      message: 'Note created successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getAllNotes = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: notes.map(note => note.toJSON()),
      count: notes.length
    });
  } catch (error) {
    next(error);
  }
};

const getNoteById = async (req, res, next) => {
  try {
    const note = findNoteById(req.params.id);
    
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
      data: note.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const note = findNoteById(req.params.id);
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    
    const { title, content } = req.body;
    const updatedNote = note.update(title, content);
    
    res.json({
      success: true,
      data: updatedNote.toJSON(),
      message: 'Note updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    const noteIndex = notes.findIndex(note => note.id === parseInt(req.params.id));
    
    if (noteIndex === -1) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Note not found'
        }
      });
    }
    
    const deletedNote = notes.splice(noteIndex, 1)[0];
    
    res.json({
      success: true,
      data: deletedNote.toJSON(),
      message: 'Note deleted successfully'
    });
  } catch (error) {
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
