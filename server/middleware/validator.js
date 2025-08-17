const Joi = require('joi');

/**
 * Validation Schema for Notes
 * 
 * Defines the structure and constraints for note objects.
 * Ensures data integrity and prevents malicious input.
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
 * Validates incoming note data against the defined schema.
 * Returns detailed error messages for validation failures.
 * 
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
const validateNote = (req, res, next) => {
  const { error } = noteSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: error.details.map(detail => detail.message)
      }
    });
  }
  
  next();
};

module.exports = { validateNote };
