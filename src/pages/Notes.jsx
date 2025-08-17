import React, { useState, useEffect } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Notes Management Page
 * 
 * Complete CRUD interface for managing notes with MongoDB Atlas backend.
 * Features real-time updates, error handling, and professional UI.
 */
const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, noteId: null, noteTitle: '' });

  const API_BASE = 'http://localhost:3099/api/notes';

  // Fetch all notes
  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(API_BASE);
      
      // Check if response is ok
      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned invalid response format. Expected JSON.');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setNotes(data.data || []);
      } else {
        throw new Error(data.error?.message || 'Failed to fetch notes from server');
      }
    } catch (err) {
      console.error('Error fetching notes:', err);
      
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        setError('Unable to connect to server. Please check if the backend is running on port 3099.');
      } else if (err.message.includes('JSON')) {
        setError('Server returned invalid response. Please check backend configuration.');
      } else {
        setError(err.message || 'An unexpected error occurred while fetching notes.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Create new note
  const createNote = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;

    try {
      setSubmitting(true);
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNotes(prev => [data.data, ...prev]);
        setFormData({ title: '', content: '' });
        setIsCreating(false);
      } else {
        throw new Error(data.error?.message || 'Failed to create note');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Update note
  const updateNote = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim() || !editingNote) return;

    try {
      setSubmitting(true);
      const response = await fetch(`${API_BASE}/${editingNote.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNotes(prev => prev.map(note => 
          note.id === editingNote.id ? data.data : note
        ));
        setFormData({ title: '', content: '' });
        setEditingNote(null);
      } else {
        throw new Error(data.error?.message || 'Failed to update note');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Show delete confirmation modal
  const confirmDelete = (note) => {
    setDeleteModal({ 
      show: true, 
      noteId: note.id, 
      noteTitle: note.title 
    });
  };

  // Delete note
  const deleteNote = async () => {
    const { noteId } = deleteModal;

    try {
      const response = await fetch(`${API_BASE}/${noteId}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNotes(prev => prev.filter(note => note.id !== noteId));
        setDeleteModal({ show: false, noteId: null, noteTitle: '' });
      } else {
        throw new Error(data.error?.message || 'Failed to delete note');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setDeleteModal({ show: false, noteId: null, noteTitle: '' });
  };

  // Start editing
  const startEdit = (note) => {
    setEditingNote(note);
    setFormData({ title: note.title, content: note.content });
    setIsCreating(false);
  };

  // Cancel form
  const cancelForm = () => {
    setIsCreating(false);
    setEditingNote(null);
    setFormData({ title: '', content: '' });
    setError(null);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center mb-6"
          >
            <DocumentTextIcon className="h-12 w-12 text-primary-600 mr-4" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Notes Management
            </h1>
          </motion.div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Complete note management system connected to MongoDB Atlas. 
            Demonstrates full CRUD operations with professional backend.
          </p>
        </div>

        {/* Create/Edit Form */}
        <AnimatePresence>
          {(isCreating || editingNote) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-lg p-6 mb-8"
            >
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                {editingNote ? 'Edit Note' : 'New Note'}
              </h2>
              
              <form onSubmit={editingNote ? updateNote : createNote}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Note title..."
                    maxLength="100"
                    required
                  />
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Note content..."
                    rows="4"
                    maxLength="1000"
                    required
                  />
                </div>
                
                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                  >
                    {submitting ? 'Saving...' : editingNote ? 'Update' : 'Create'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={cancelForm}
                    className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create Button */}
        {!isCreating && !editingNote && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setIsCreating(true)}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 mb-8 mx-auto"
          >
            <PlusIcon className="h-5 w-5" />
            New Note
          </motion.button>
        )}

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg"
          >
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-red-800">
                  Connection Error
                </h3>
                <div className="mt-1 text-sm text-red-700">
                  {error}
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => {
                      setError(null);
                      fetchNotes();
                    }}
                    className="text-sm bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200 transition-colors mr-3"
                  >
                    Retry
                  </button>
                  <button
                    onClick={() => setError(null)}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Notes List */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="text-center py-12">
              <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600">No notes yet</p>
              <p className="text-gray-500">Create your first note to get started</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {notes.map((note, index) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow h-72 flex flex-col"
                >
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2 min-h-[3.5rem]">
                    {note.title}
                  </h3>
                  
                  <p className="text-gray-600 mb-4 line-clamp-4 flex-grow">
                    {note.content}
                  </p>
                  
                  <div className="text-sm text-gray-500 mb-4">
                    {new Date(note.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                  
                  <div className="flex gap-2 mt-auto">
                    <button
                      onClick={() => startEdit(note)}
                      className="flex-1 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <PencilIcon className="h-4 w-4" />
                      Edit
                    </button>
                    
                    <button
                      onClick={() => confirmDelete(note)}
                      className="flex-1 bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <TrashIcon className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        {notes.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 text-center"
          >
            <div className="bg-white rounded-xl shadow-lg p-6 inline-block">
              <p className="text-2xl font-bold text-primary-600">{notes.length}</p>
              <p className="text-gray-600">
                {notes.length === 1 ? 'note stored' : 'notes stored'} in MongoDB Atlas
              </p>
            </div>
          </motion.div>
        )}
        
        {/* Professional Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteModal.show && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
              onClick={cancelDelete}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
                  <TrashIcon className="w-6 h-6 text-red-600" />
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
                  Delete Note
                </h3>
                
                <p className="text-gray-600 text-center mb-6">
                  Are you sure you want to delete <span className="font-semibold">"{deleteModal.noteTitle}"</span>? 
                  This action cannot be undone.
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={cancelDelete}
                    className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={deleteNote}
                    className="flex-1 px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Notes;
