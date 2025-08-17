const Joi = require('joi');

/**
 * Validation Schema for Notes (2025)
 * 
 * Defines validation rules for note creation and updates.
 * Uses Joi for robust input validation.
 */
const noteSchema = Joi.object({
  title: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Title cannot be empty',
      'string.max': 'Title must be less than 100 characters',
      'any.required': 'Title is required'
    }),
  content: Joi.string()
    .min(1)
    .max(1000)
    .required()
    .messages({
      'string.empty': 'Content cannot be empty',
      'string.max': 'Content must be less than 1000 characters',
      'any.required': 'Content is required'
    })
});

/**
 * Note Validation Middleware
 * 
 * Validates incoming note data against the schema.
 * Returns detailed error messages for validation failures.
 */
const validateNote = (req, res, next) => {
  const { error } = noteSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: error.details[0].message,
        field: error.details[0].path[0]
      }
    });
  }
  
  next();
};

module.exports = { validateNote };