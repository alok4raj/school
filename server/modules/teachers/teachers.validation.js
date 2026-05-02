const Joi = require('joi');

const createTeacherSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  school: Joi.string().required().messages({ 'any.required': 'School ID is required' }),
  employeeId: Joi.string().trim().allow(''),
  designation: Joi.string().valid('Principal','Vice Principal','PGT','TGT','PRT','Lecturer','Assistant Teacher','Guest Teacher').default('Assistant Teacher'),
  subject: Joi.string().trim().allow(''),
  qualification: Joi.string().valid('PhD','M.Ed','B.Ed','D.El.Ed','M.A','B.A','M.Sc','B.Sc','Other').default('B.Ed'),
  dateOfJoining: Joi.date().allow(null),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  contactNumber: Joi.string().trim().allow(''),
  email: Joi.string().email().allow(''),
  isActive: Joi.boolean().default(true)
});

const updateTeacherSchema = createTeacherSchema.fork(
  ['name', 'school', 'gender'],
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
  validateCreateTeacher: validate(createTeacherSchema),
  validateUpdateTeacher: validate(updateTeacherSchema)
};
