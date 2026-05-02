const Joi = require('joi');

const createStudentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  school: Joi.string().required().messages({ 'any.required': 'School ID is required' }),
  class: Joi.string().valid('1','2','3','4','5','6','7','8','9','10','11','12').required(),
  section: Joi.string().trim().max(5).default('A'),
  rollNumber: Joi.string().trim().allow(''),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  dateOfBirth: Joi.date().allow(null),
  guardianName: Joi.string().trim().allow(''),
  contactNumber: Joi.string().trim().allow(''),
  address: Joi.string().trim().allow(''),
  category: Joi.string().valid('General', 'OBC', 'SC', 'ST', 'EWS').default('General'),
  admissionYear: Joi.number().integer().min(2000).max(new Date().getFullYear()),
  isActive: Joi.boolean().default(true)
});

const updateStudentSchema = createStudentSchema.fork(
  ['name', 'school', 'class', 'gender'],
  (s) => s.optional()
);

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    return res.status(400).json({ success: false, message: error.details.map(d => d.message).join(', ') });
  }
  next();
};

module.exports = {
  validateCreateStudent: validate(createStudentSchema),
  validateUpdateStudent: validate(updateStudentSchema)
};
