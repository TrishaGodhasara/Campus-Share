const Joi = require('joi');

const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map((d) => d.message)
    });
  }
  req[source] = value;
  next();
};

const schemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^[0-9+\-\s]{7,15}$/).required(),
    password: Joi.string().min(6).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  createEquipment: Joi.object({
    name: Joi.string().trim().min(2).max(150).required(),
    category: Joi.string().valid('electronics', 'sports', 'tools', 'books', 'musical', 'camera', 'other').required(),
    description: Joi.string().min(5).max(2000).required(),
    photos: Joi.array().items(Joi.string()).default([]),
    specifications: Joi.object().pattern(Joi.string(), Joi.string()),
    borrowingRules: Joi.object({
      maxDays: Joi.number().min(1).max(90),
      depositRequired: Joi.number().min(0)
    }),
    location: Joi.string().allow('')
  }),

  updateEquipment: Joi.object({
    name: Joi.string().trim().min(2).max(150),
    category: Joi.string().valid('electronics', 'sports', 'tools', 'books', 'musical', 'camera', 'other'),
    description: Joi.string().min(5).max(2000),
    photos: Joi.array().items(Joi.string()),
    currentStatus: Joi.string().valid('available', 'in-use', 'maintenance'),
    borrowingRules: Joi.object({
      maxDays: Joi.number().min(1).max(90),
      depositRequired: Joi.number().min(0)
    }),
    location: Joi.string().allow('')
  }),

  createBooking: Joi.object({
    equipment: Joi.string().required(),
    borrowStartDate: Joi.date().required(),
    borrowEndDate: Joi.date().greater(Joi.ref('borrowStartDate')).required(),
    notes: Joi.string().allow('').max(500)
  }),

  submitRating: Joi.object({
    booking: Joi.string().required(),
    ratee: Joi.string().required(),
    category: Joi.string().valid('borrower', 'owner').required(),
    score: Joi.number().min(1).max(5).required(),
    comment: Joi.string().allow('').max(500)
  }),

  damageReport: Joi.object({
    booking: Joi.string().required(),
    equipment: Joi.string().required(),
    description: Joi.string().min(5).max(2000).required(),
    photos: Joi.array().items(Joi.string()).default([]),
    estimatedCost: Joi.number().min(0).default(0)
  }),

  updateProfile: Joi.object({
    name: Joi.string().trim().min(2).max(100),
    phone: Joi.string().pattern(/^[0-9+\-\s]{7,15}$/),
    bankDetails: Joi.object({
      accountHolderName: Joi.string().allow(''),
      accountNumber: Joi.string().allow(''),
      ifscCode: Joi.string().allow(''),
      upiId: Joi.string().allow('')
    })
  })
};

module.exports = { validate, schemas };
