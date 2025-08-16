const Joi = require('joi');

const noteSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  content: Joi.string().min(1).max(1000).required()
});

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
